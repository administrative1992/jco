const express = require('express')
const sqlite3 = require('sqlite3').verbose()
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const cors = require('cors')
const path = require('path')

const app = express()
const PORT = process.env.PORT || 3001
const JWT_SECRET = process.env.JWT_SECRET || 'mess-hunt-secret-key-2024'

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.static(path.join(__dirname, 'dist')))

// Initialize SQLite database
const db = new sqlite3.Database('./mess_hunt.db')

// Create tables
db.serialize(() => {
  // Users table
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`)

  // Members table
  db.run(`CREATE TABLE IF NOT EXISTS members (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    is_absent BOOLEAN DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`)

  // Tasks table
  db.run(`CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id TEXT NOT NULL,
    type TEXT NOT NULL,
    description TEXT NOT NULL,
    scheduled_time TEXT NOT NULL,
    date TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    notes TEXT,
    is_absent BOOLEAN DEFAULT 0,
    completed_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (member_id) REFERENCES members (id)
  )`)

  // History table
  db.run(`CREATE TABLE IF NOT EXISTS history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id TEXT NOT NULL,
    member_name TEXT NOT NULL,
    type TEXT NOT NULL,
    description TEXT NOT NULL,
    status TEXT NOT NULL,
    notes TEXT,
    repay_due TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (member_id) REFERENCES members (id)
  )`)

  // Rotation schedule table
  db.run(`CREATE TABLE IF NOT EXISTS rotation_schedule (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT UNIQUE NOT NULL,
    cleaning_member TEXT NOT NULL,
    food_member TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`)

  // Insert default user
  const hashedPassword = bcrypt.hashSync('papudey99', 10)
  db.run(`INSERT OR IGNORE INTO users (username, password) VALUES (?, ?)`, ['jitxcode', hashedPassword])

  // Insert members
  db.run(`INSERT OR IGNORE INTO members (id, name) VALUES (?, ?)`, ['jit', 'JIT'])
  db.run(`INSERT OR IGNORE INTO members (id, name) VALUES (?, ?)`, ['sagar', 'SAGAR'])
  db.run(`INSERT OR IGNORE INTO members (id, name) VALUES (?, ?)`, ['arghya', 'ARGHYA'])

  // Initialize rotation schedule for next 30 days
  initializeRotationSchedule()
})

// Initialize rotation schedule
function initializeRotationSchedule() {
  const members = ['jit', 'sagar', 'arghya']
  const today = new Date()
  
  for (let i = 0; i < 30; i++) {
    const date = new Date(today)
    date.setDate(date.getDate() + i)
    const dateStr = date.toISOString().split('T')[0]
    
    const memberIndex = i % members.length
    const member = members[memberIndex]
    
    db.run(`INSERT OR IGNORE INTO rotation_schedule (date, cleaning_member, food_member) VALUES (?, ?, ?)`, 
      [dateStr, member, member])
  }
}

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization']
  const token = authHeader && authHeader.split(' ')[1]

  if (!token) {
    return res.status(401).json({ message: 'Access token required' })
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' })
    }
    req.user = user
    next()
  })
}

// Routes

// Authentication
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body

  db.get('SELECT * FROM users WHERE username = ?', [username], (err, user) => {
    if (err) {
      return res.status(500).json({ message: 'Database error' })
    }

    if (!user || !bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ message: 'Invalid credentials' })
    }

    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '24h' })
    
    res.json({
      token,
      user: { id: user.id, username: user.username }
    })
  })
})

// Get current tasks
app.get('/api/tasks', authenticateToken, (req, res) => {
  const today = new Date().toISOString().split('T')[0]
  
  db.all(`SELECT * FROM tasks WHERE date = ? ORDER BY type, member_id`, [today], (err, tasks) => {
    if (err) {
      return res.status(500).json({ message: 'Database error' })
    }

    // Group tasks by type
    const groupedTasks = {
      cleaning: tasks.filter(task => task.type === 'cleaning'),
      food: tasks.filter(task => task.type === 'food')
    }

    res.json(groupedTasks)
  })
})

// Complete a task
app.post('/api/tasks/complete', authenticateToken, (req, res) => {
  const { taskType, memberId, taskId } = req.body
  const now = new Date().toISOString()

  db.run(`UPDATE tasks SET status = 'done', completed_at = ? WHERE id = ?`, [now, taskId], function(err) {
    if (err) {
      return res.status(500).json({ message: 'Database error' })
    }

    // Log to history
    db.get('SELECT * FROM tasks WHERE id = ?', [taskId], (err, task) => {
      if (task) {
        db.run(`INSERT INTO history (member_id, member_name, type, description, status, notes) 
                VALUES (?, ?, ?, ?, ?, ?)`,
          [memberId, task.member_id === 'jit' ? 'JIT' : task.member_id === 'sagar' ? 'SAGAR' : 'ARGHYA',
           taskType, task.description, 'completed', task.notes])
      }
    })

    res.json({ success: true })
  })
})

// Toggle member absence
app.post('/api/members/absence', authenticateToken, (req, res) => {
  const { memberId, isAbsent } = req.body

  db.run(`UPDATE members SET is_absent = ? WHERE id = ?`, [isAbsent ? 1 : 0, memberId], function(err) {
    if (err) {
      return res.status(500).json({ message: 'Database error' })
    }

    // Update today's tasks for this member
    const today = new Date().toISOString().split('T')[0]
    db.run(`UPDATE tasks SET is_absent = ? WHERE member_id = ? AND date = ?`, 
      [isAbsent ? 1 : 0, memberId, today])

    // Log to history
    const memberName = memberId === 'jit' ? 'JIT' : memberId === 'sagar' ? 'SAGAR' : 'ARGHYA'
    db.run(`INSERT INTO history (member_id, member_name, type, description, status) 
            VALUES (?, ?, ?, ?, ?)`,
      [memberId, memberName, 'absence', 
       isAbsent ? 'Marked as absent' : 'Marked as present', 
       isAbsent ? 'absent' : 'present'])

    res.json({ success: true })
  })
})

// Get rotation schedule
app.get('/api/rotation', authenticateToken, (req, res) => {
  const startDate = new Date()
  const endDate = new Date()
  endDate.setDate(endDate.getDate() + 7)
  
  const startDateStr = startDate.toISOString().split('T')[0]
  const endDateStr = endDate.toISOString().split('T')[0]

  db.all(`SELECT * FROM rotation_schedule WHERE date BETWEEN ? AND ? ORDER BY date`, 
    [startDateStr, endDateStr], (err, rows) => {
    if (err) {
      return res.status(500).json({ message: 'Database error' })
    }

    const schedule = {}
    rows.forEach(row => {
      schedule[row.date] = {
        cleaning: row.cleaning_member,
        food: row.food_member
      }
    })

    res.json({ schedule })
  })
})

// Get activity history
app.get('/api/history', authenticateToken, (req, res) => {
  const limit = req.query.limit || 50
  
  db.all(`SELECT * FROM history ORDER BY timestamp DESC LIMIT ?`, [limit], (err, rows) => {
    if (err) {
      return res.status(500).json({ message: 'Database error' })
    }

    res.json(rows)
  })
})

// Create daily tasks
app.post('/api/tasks/create-daily', authenticateToken, (req, res) => {
  const today = new Date().toISOString().split('T')[0]
  
  // Get today's rotation
  db.get(`SELECT * FROM rotation_schedule WHERE date = ?`, [today], (err, rotation) => {
    if (err) {
      return res.status(500).json({ message: 'Database error' })
    }

    if (!rotation) {
      return res.status(404).json({ message: 'No rotation found for today' })
    }

    // Create cleaning task
    db.run(`INSERT OR IGNORE INTO tasks (member_id, type, description, scheduled_time, date, status) 
            VALUES (?, ?, ?, ?, ?, ?)`,
      [rotation.cleaning_member, 'cleaning', 'Daily cleaning duty', '13:00', today, 'pending'])

    // Create food task
    db.run(`INSERT OR IGNORE INTO tasks (member_id, type, description, scheduled_time, date, status) 
            VALUES (?, ?, ?, ?, ?, ?)`,
      [rotation.food_member, 'food', 'Daily food supplying duty', '21:00', today, 'pending'])

    res.json({ success: true })
  })
})

// Serve test page
app.get('/test', (req, res) => {
  res.sendFile(path.join(__dirname, 'test.html'))
})

// Serve static files
app.use(express.static('public'))

// Serve React app
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'))
})

// Start server
app.listen(PORT, () => {
  console.log(`🧹🍛 MESS HUNT server running on port ${PORT}`)
  console.log(`Frontend: http://localhost:3000`)
  console.log(`Backend API: http://localhost:${PORT}`)
})

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down server...')
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err.message)
    } else {
      console.log('Database connection closed.')
    }
    process.exit(0)
  })
})