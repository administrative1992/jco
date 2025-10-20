import React, { useState, useEffect } from 'react'

const DailyTaskManager = ({ onTasksCreated }) => {
  const [isCreating, setIsCreating] = useState(false)
  const [lastCreated, setLastCreated] = useState(null)

  const createDailyTasks = async () => {
    setIsCreating(true)
    try {
      const response = await fetch('/api/tasks/create-daily', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        const data = await response.json()
        setLastCreated(new Date())
        onTasksCreated()
      } else {
        console.error('Failed to create daily tasks')
      }
    } catch (error) {
      console.error('Error creating daily tasks:', error)
    } finally {
      setIsCreating(false)
    }
  }

  const checkTodayTasks = async () => {
    try {
      const response = await fetch('/api/tasks')
      if (response.ok) {
        const data = await response.json()
        const hasTasks = data.cleaning.length > 0 || data.food.length > 0
        if (!hasTasks) {
          await createDailyTasks()
        }
      }
    } catch (error) {
      console.error('Error checking today tasks:', error)
    }
  }

  useEffect(() => {
    checkTodayTasks()
  }, [])

  return (
    <div style={{ 
      padding: '16px', 
      background: '#f0f9ff', 
      borderRadius: '8px', 
      border: '2px solid #0ea5e9',
      marginBottom: '20px'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h4 style={{ margin: '0 0 4px 0', color: '#0c4a6e' }}>📅 Daily Task Manager</h4>
          <p style={{ margin: '0', fontSize: '14px', color: '#0369a1' }}>
            {lastCreated 
              ? `Tasks created at ${lastCreated.toLocaleTimeString()}`
              : 'Ready to create today\'s tasks'
            }
          </p>
        </div>
        <button
          onClick={createDailyTasks}
          disabled={isCreating}
          className="btn btn-primary"
          style={{ fontSize: '12px', padding: '8px 16px' }}
        >
          {isCreating ? '⏳ Creating...' : '🔄 Create Today\'s Tasks'}
        </button>
      </div>
    </div>
  )
}

export default DailyTaskManager