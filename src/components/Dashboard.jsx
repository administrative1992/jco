import React, { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import CleaningSection from './CleaningSection'
import FoodSection from './FoodSection'
import HistorySection from './HistorySection'
import TaskRotation from './TaskRotation'
import DailyTaskManager from './DailyTaskManager'

const Dashboard = () => {
  const { user, logout } = useAuth()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [tasks, setTasks] = useState({
    cleaning: [],
    food: []
  })
  const [history, setHistory] = useState([])

  useEffect(() => {
    fetchTasks()
    fetchHistory()
    
    // Update date every minute
    const interval = setInterval(() => {
      setCurrentDate(new Date())
    }, 60000)
    
    return () => clearInterval(interval)
  }, [])

  const fetchTasks = async () => {
    try {
      const response = await fetch('/api/tasks')
      if (response.ok) {
        const data = await response.json()
        setTasks(data)
      }
    } catch (error) {
      console.error('Error fetching tasks:', error)
    }
  }

  const fetchHistory = async () => {
    try {
      const response = await fetch('/api/history')
      if (response.ok) {
        const data = await response.json()
        setHistory(data)
      }
    } catch (error) {
      console.error('Error fetching history:', error)
    }
  }

  const handleTaskComplete = async (taskType, memberId, taskId) => {
    try {
      const response = await fetch('/api/tasks/complete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ taskType, memberId, taskId }),
      })

      if (response.ok) {
        await fetchTasks()
        await fetchHistory()
      }
    } catch (error) {
      console.error('Error completing task:', error)
    }
  }

  const handleAbsenceToggle = async (memberId, isAbsent) => {
    try {
      const response = await fetch('/api/members/absence', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ memberId, isAbsent }),
      })

      if (response.ok) {
        await fetchTasks()
        await fetchHistory()
      }
    } catch (error) {
      console.error('Error toggling absence:', error)
    }
  }

  const handleTasksCreated = () => {
    fetchTasks()
    fetchHistory()
  }

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="container">
      <div className="header">
        <h1>🧹🍛 MESS HUNT</h1>
        <p>Roommate Chore & Food Management System</p>
        <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', maxWidth: '600px', margin: '16px auto 0' }}>
          <div>
            <p style={{ fontSize: '16px', fontWeight: '500' }}>Welcome, {user?.username}!</p>
            <p style={{ fontSize: '14px', opacity: '0.8' }}>
              {formatDate(currentDate)} • {formatTime(currentDate)}
            </p>
          </div>
          <button onClick={logout} className="btn btn-secondary">
            Logout
          </button>
        </div>
      </div>

      <DailyTaskManager onTasksCreated={handleTasksCreated} />

      <div className="dashboard-grid">
        <div className="card">
          <h2 className="section-title">
            🧹 Cleaning Management
          </h2>
          <CleaningSection 
            tasks={tasks.cleaning}
            onTaskComplete={handleTaskComplete}
            onAbsenceToggle={handleAbsenceToggle}
          />
        </div>

        <div className="card">
          <h2 className="section-title">
            🍛 Food Supplying Management
          </h2>
          <FoodSection 
            tasks={tasks.food}
            onTaskComplete={handleTaskComplete}
            onAbsenceToggle={handleAbsenceToggle}
          />
        </div>
      </div>

      <div className="card">
        <h2 className="section-title">
          🔄 Task Rotation Schedule
        </h2>
        <TaskRotation />
      </div>

      <div className="card">
        <h2 className="section-title">
          📊 Activity History
        </h2>
        <HistorySection history={history} />
      </div>
    </div>
  )
}

export default Dashboard