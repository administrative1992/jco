import React, { useState, useEffect } from 'react'

const TaskRotation = () => {
  const [rotationData, setRotationData] = useState(null)

  useEffect(() => {
    fetchRotationData()
  }, [])

  const fetchRotationData = async () => {
    try {
      const response = await fetch('/api/rotation')
      if (response.ok) {
        const data = await response.json()
        setRotationData(data)
      }
    } catch (error) {
      console.error('Error fetching rotation data:', error)
    }
  }

  const members = [
    { id: 'jit', name: 'JIT', color: '#667eea' },
    { id: 'sagar', name: 'SAGAR', color: '#10b981' },
    { id: 'arghya', name: 'ARGHYA', color: '#f59e0b' }
  ]

  const getNextDays = (days = 7) => {
    const daysArray = []
    for (let i = 0; i < days; i++) {
      const date = new Date()
      date.setDate(date.getDate() + i)
      daysArray.push(date)
    }
    return daysArray
  }

  const getRotationForDate = (date) => {
    if (!rotationData) return null
    
    const dateStr = date.toISOString().split('T')[0]
    return rotationData.schedule[dateStr] || null
  }

  const getMemberName = (memberId) => {
    const member = members.find(m => m.id === memberId)
    return member ? member.name : memberId
  }

  const getMemberColor = (memberId) => {
    const member = members.find(m => m.id === memberId)
    return member ? member.color : '#6b7280'
  }

  return (
    <div>
      <div style={{ marginBottom: '20px', padding: '16px', background: '#f3f4f6', borderRadius: '8px' }}>
        <h4 style={{ marginBottom: '8px', color: '#1f2937' }}>Rotation Rules:</h4>
        <ul style={{ margin: '0', paddingLeft: '20px', color: '#6b7280', fontSize: '14px' }}>
          <li>Daily rotation: JIT → SAGAR → ARGHYA → JIT...</li>
          <li>Same person cleans at 1 PM and takes food at 9 PM</li>
          <li>If someone is absent, others share the duties</li>
          <li>Missed tasks create "repay due" for future compensation</li>
        </ul>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '600px' }}>
          <thead>
            <tr style={{ background: '#f9fafb' }}>
              <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #e5e7eb' }}>Date</th>
              <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #e5e7eb' }}>Day</th>
              <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #e5e7eb' }}>Cleaning (1 PM)</th>
              <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #e5e7eb' }}>Food (9 PM)</th>
              <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #e5e7eb' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {getNextDays().map((date, index) => {
              const rotation = getRotationForDate(date)
              const isToday = index === 0
              const isPast = index < 0
              
              return (
                <tr 
                  key={date.toISOString()} 
                  style={{ 
                    background: isToday ? '#eff6ff' : isPast ? '#f9fafb' : 'white',
                    borderBottom: '1px solid #e5e7eb'
                  }}
                >
                  <td style={{ padding: '12px', fontWeight: isToday ? '600' : '400' }}>
                    {date.toLocaleDateString()}
                    {isToday && <span style={{ marginLeft: '8px', fontSize: '12px', color: '#3b82f6' }}>TODAY</span>}
                  </td>
                  <td style={{ padding: '12px', color: '#6b7280' }}>
                    {date.toLocaleDateString('en-US', { weekday: 'long' })}
                  </td>
                  <td style={{ padding: '12px' }}>
                    {rotation ? (
                      <span style={{ 
                        color: getMemberColor(rotation.cleaning), 
                        fontWeight: '500' 
                      }}>
                        {getMemberName(rotation.cleaning)}
                      </span>
                    ) : (
                      <span style={{ color: '#9ca3af' }}>Not assigned</span>
                    )}
                  </td>
                  <td style={{ padding: '12px' }}>
                    {rotation ? (
                      <span style={{ 
                        color: getMemberColor(rotation.food), 
                        fontWeight: '500' 
                      }}>
                        {getMemberName(rotation.food)}
                      </span>
                    ) : (
                      <span style={{ color: '#9ca3af' }}>Not assigned</span>
                    )}
                  </td>
                  <td style={{ padding: '12px' }}>
                    {rotation ? (
                      <span className={`status-badge ${isToday ? 'status-pending' : 'status-done'}`}>
                        {isToday ? 'pending' : 'scheduled'}
                      </span>
                    ) : (
                      <span style={{ color: '#9ca3af', fontSize: '12px' }}>-</span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default TaskRotation