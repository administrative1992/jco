import React, { useState } from 'react'

const HistorySection = ({ history }) => {
  const [filter, setFilter] = useState('all')
  const [sortBy, setSortBy] = useState('date')

  const filteredHistory = history.filter(item => {
    if (filter === 'all') return true
    if (filter === 'cleaning') return item.type === 'cleaning'
    if (filter === 'food') return item.type === 'food'
    if (filter === 'absence') return item.type === 'absence'
    return true
  })

  const sortedHistory = [...filteredHistory].sort((a, b) => {
    if (sortBy === 'date') {
      return new Date(b.timestamp) - new Date(a.timestamp)
    }
    if (sortBy === 'member') {
      return a.memberName.localeCompare(b.memberName)
    }
    if (sortBy === 'type') {
      return a.type.localeCompare(b.type)
    }
    return 0
  })

  const getStatusBadge = (status) => {
    const statusClasses = {
      'done': 'status-done',
      'pending': 'status-pending',
      'skipped': 'status-skipped',
      'completed': 'status-done'
    }
    
    return (
      <span className={`status-badge ${statusClasses[status] || 'status-pending'}`}>
        {status}
      </span>
    )
  }

  const getTypeIcon = (type) => {
    const icons = {
      'cleaning': '🧹',
      'food': '🍛',
      'absence': '🚫',
      'repay': '🔄'
    }
    return icons[type] || '📝'
  }

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp)
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString()
    }
  }

  return (
    <div>
      <div style={{ 
        display: 'flex', 
        gap: '16px', 
        marginBottom: '20px', 
        flexWrap: 'wrap',
        alignItems: 'center'
      }}>
        <div>
          <label style={{ marginRight: '8px', fontSize: '14px', fontWeight: '500' }}>Filter:</label>
          <select 
            value={filter} 
            onChange={(e) => setFilter(e.target.value)}
            style={{
              padding: '8px 12px',
              border: '2px solid #e5e7eb',
              borderRadius: '6px',
              fontSize: '14px'
            }}
          >
            <option value="all">All Activities</option>
            <option value="cleaning">Cleaning</option>
            <option value="food">Food</option>
            <option value="absence">Absence</option>
          </select>
        </div>
        
        <div>
          <label style={{ marginRight: '8px', fontSize: '14px', fontWeight: '500' }}>Sort by:</label>
          <select 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)}
            style={{
              padding: '8px 12px',
              border: '2px solid #e5e7eb',
              borderRadius: '6px',
              fontSize: '14px'
            }}
          >
            <option value="date">Date</option>
            <option value="member">Member</option>
            <option value="type">Type</option>
          </select>
        </div>
        
        <div style={{ marginLeft: 'auto', fontSize: '14px', color: '#6b7280' }}>
          {sortedHistory.length} activities found
        </div>
      </div>

      {sortedHistory.length === 0 ? (
        <div style={{ 
          textAlign: 'center', 
          padding: '40px', 
          color: '#9ca3af',
          background: '#f9fafb',
          borderRadius: '8px'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>📝</div>
          <div>No activities found</div>
        </div>
      ) : (
        <div className="history-section">
          {sortedHistory.map((item, index) => {
            const { date, time } = formatTimestamp(item.timestamp)
            
            return (
              <div key={index} className="history-item">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <div>
                    <span style={{ fontSize: '18px', marginRight: '8px' }}>
                      {getTypeIcon(item.type)}
                    </span>
                    <span className="history-date">
                      {item.memberName} - {item.description}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    {getStatusBadge(item.status)}
                  </div>
                </div>
                
                <div className="history-details">
                  <div style={{ marginBottom: '4px' }}>
                    <strong>Date:</strong> {date} at {time}
                  </div>
                  
                  {item.type && (
                    <div style={{ marginBottom: '4px' }}>
                      <strong>Type:</strong> {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
                    </div>
                  )}
                  
                  {item.notes && (
                    <div style={{ marginBottom: '4px' }}>
                      <strong>Notes:</strong> {item.notes}
                    </div>
                  )}
                  
                  {item.repayDue && (
                    <div style={{ 
                      marginTop: '8px', 
                      padding: '8px', 
                      background: '#fef3c7', 
                      borderRadius: '4px',
                      fontSize: '12px',
                      color: '#92400e'
                    }}>
                      <strong>Repay Due:</strong> {item.repayDue}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default HistorySection