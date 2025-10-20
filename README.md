# 🧹🍛 MESS HUNT - Roommate Chore & Food Manager

A modern web application designed to manage and automate daily cleaning and food-supplying schedules among roommates with smart task rotation, absence tracking, and transparent record-keeping.

## ✨ Features

- **🔐 Simple Authentication** - Default login with secure credentials
- **📅 Daily Task Rotation** - Automatic rotation among 3 members (JIT, SAGAR, ARGHYA)
- **🧠 Smart Task Management** - Handles missed tasks and absence scenarios
- **🔄 Repay Mechanism** - Automatic compensation for missed duties
- **📊 Activity History** - Complete tracking of all activities
- **📱 Responsive Design** - Works on desktop and mobile devices
- **⚡ Real-time Updates** - Live status updates and task management

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Clone and install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```

3. **Start the backend server (in a new terminal):**
   ```bash
   npm start
   ```

4. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

### Default Login Credentials
- **Username:** `jitxcode`
- **Password:** `papudey99`

## 🏗️ Tech Stack

- **Frontend:** React 18, Vite, CSS3
- **Backend:** Node.js, Express.js
- **Database:** SQLite3
- **Authentication:** JWT (JSON Web Tokens)
- **Styling:** Custom CSS with modern design

## 📋 How It Works

### Task Rotation Logic
1. **Daily Rotation:** Tasks rotate among JIT → SAGAR → ARGHYA → JIT...
2. **Same-Day Dependency:** The person who cleans at 1 PM also takes food at 9 PM
3. **Smart Handling:** If someone is absent, others automatically share duties
4. **Repay System:** Missed tasks create "repay due" for future compensation

### Key Features
- **Dashboard:** Clean interface showing cleaning and food management sections
- **Task Completion:** One-click task completion with timestamps
- **Absence Tracking:** Mark members as absent with automatic schedule adjustment
- **History View:** Complete activity log with filtering and sorting
- **Rotation Schedule:** 7-day view of upcoming task assignments

## 🗄️ Database Schema

The application uses SQLite with the following tables:
- `users` - User authentication data
- `members` - Roommate information and absence status
- `tasks` - Daily task assignments and completion status
- `history` - Activity log and task history
- `rotation_schedule` - Pre-generated rotation schedule

## 🔧 API Endpoints

- `POST /api/auth/login` - User authentication
- `GET /api/tasks` - Get current day's tasks
- `POST /api/tasks/complete` - Mark task as completed
- `POST /api/members/absence` - Toggle member absence status
- `GET /api/rotation` - Get rotation schedule
- `GET /api/history` - Get activity history
- `POST /api/tasks/create-daily` - Create daily tasks

## 🎨 UI Components

- **Login Page** - Clean authentication interface
- **Dashboard** - Main control panel with task sections
- **Task Sections** - Individual cleaning and food management
- **Rotation View** - 7-day schedule overview
- **History Panel** - Activity log with filtering

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Start Production Server
```bash
npm start
```

The application will be available at the configured port (default: 5000).

## 📱 Mobile Responsive

The application is fully responsive and works seamlessly on:
- Desktop computers
- Tablets
- Mobile phones

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- CORS protection
- Input validation and sanitization

## 🛠️ Development

### Project Structure
```
mess-hunt/
├── src/
│   ├── components/     # React components
│   ├── contexts/       # React contexts
│   └── main.jsx       # Entry point
├── server.js          # Express server
├── package.json       # Dependencies
└── README.md         # This file
```

### Adding New Features
1. Create React components in `src/components/`
2. Add API endpoints in `server.js`
3. Update database schema if needed
4. Test thoroughly before deployment

## 🤝 Contributing

This is a roommate management system. Feel free to customize for your specific needs!

## 📄 License

This project is for personal use. Modify as needed for your roommate situation.

---

**Built with ❤️ for better roommate coordination!**