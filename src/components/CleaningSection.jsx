import React from 'react'

const CleaningSection = ({ tasks, onTaskComplete, onAbsenceToggle }) => {
  const members = [
    { id: 'jit', name: 'JIT', color: '#667eea' },
    { id: 'sagar', name: 'SAGAR', color: '#10b981' },
    { id: 'arghya', name: 'ARGHYA', color: '#f59e0b' }
  ]

  const getMemberTask = (memberId) => {
    return tasks.find(task => task.memberId === memberId && task.type === 'cleaning')
  }

  const getStatusBadge = (status) => {
    const statusClasses = {
      'done': 'status-done',
      'pending': 'status-pending',
      'skipped': 'status-skipped'
    }
    
    return (
      <span className={`status-badge ${statusClasses[status] || 'status-pending'}`}>
        {status}
      </span>
    )
  }

  return (
    <div className="member-list">
      {members.map(member => {
        const task = getMemberTask(member.id)
        const isCompleted = task?.status === 'done'
        const isAbsent = task?.isAbsent || false
        
        return (
          <div 
            key={member.id} 
            className={`member-card ${isCompleted ? 'completed' : isAbsent ? 'skipped' : 'pending'}`}
          >
            <div className="member-info">
              <div className="member-name" style={{ color: member.color }}>
                {member.name}
                {isAbsent && <span style={{ marginLeft: '8px', fontSize: '12px' }}>🚫 ABSENT</span>}
              </div>
              
              <div className="member-task">
                {task ? (
                  <>
                    <div>Task: {task.description}</div>
                    <div>Time: {task.scheduledTime}</div>
                    <div>Date: {new Date(task.date).toLocaleDateString()}</div>
                    {task.notes && <div>Notes: {task.notes}</div>}
                  </>
                ) : (
                  <div>No cleaning task assigned</div>
                )}
              </div>
              
              {task && (
                <div style={{ marginTop: '8px' }}>
                  {getStatusBadge(task.status)}
                </div>
              )}
            </div>
            
            <div className="task-actions">
              {task && !isCompleted && !isAbsent && (
                <button
                  className="btn btn-success"
                  onClick={() => onTaskComplete('cleaning', member.id, task.id)}
                  style={{ fontSize: '12px', padding: '8px 16px' }}
                >
                  ✓ Mark Done
                </button>
              )}
              
              <button
                className={`btn ${isAbsent ? 'btn-secondary' : 'btn-danger'}`}
                onClick={() => onAbsenceToggle(member.id, !isAbsent)}
                style={{ fontSize: '12px', padding: '8px 16px' }}
              >
                {isAbsent ? '✓ Present' : '🚫 Absent'}
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default CleaningSection