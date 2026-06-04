import { useState, useEffect, createContext, useContext } from 'react'
import { Sidebar } from './components/Sidebar'
import { Timetable } from './components/Timetable'
import { Assignments } from './components/Assignments'
import { Exams } from './components/Exams'
import { Attendance } from './components/Attendance'
import { Settings } from './components/Settings'
import { Toast } from './components/Toast'
import { Calendar, BookOpen, GraduationCap, Users, ChevronRight } from 'lucide-react'

// Create Toast Context
const ToastContext = createContext()

export const useToast = () => useContext(ToastContext)

function ToastProvider({ children }) {
  const [toast, setToast] = useState(null)

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
  }

  const hideToast = () => {
    setToast(null)
  }

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={hideToast}
        />
      )}
    </ToastContext.Provider>
  )
}

function App() {
  const [activePage, setActivePage] = useState('dashboard')
  const [studentName, setStudentName] = useState('')
  const [showNamePrompt, setShowNamePrompt] = useState(false)

  useEffect(() => {
    const savedName = localStorage.getItem('studentName')
    if (savedName) {
      setStudentName(savedName)
    } else {
      setShowNamePrompt(true)
    }
  }, [])

  const handleNameSubmit = (name) => {
    setStudentName(name)
    localStorage.setItem('studentName', name)
    setShowNamePrompt(false)
  }

  const renderContent = () => {
    switch (activePage) {
      case 'timetable':
        return <Timetable />
      case 'assignments':
        return <Assignments />
      case 'exams':
        return <Exams />
      case 'attendance':
        return <Attendance />
      case 'settings':
        return <Settings studentName={studentName} setStudentName={setStudentName} />
      case 'dashboard':
      default:
        return <Dashboard studentName={studentName} setActivePage={setActivePage} />
    }
  }

  if (showNamePrompt) {
    return <NamePrompt onSubmit={handleNameSubmit} />
  }

  return (
    <ToastProvider>
      <div className="app-container">
        <Sidebar activePage={activePage} setActivePage={setActivePage} />
        
        <main className="main-content" style={{ marginRight: '288px' }}>
          <div className="content-wrapper">
            {renderContent()}
          </div>
        </main>
      </div>
    </ToastProvider>
  )
}

function NamePrompt({ onSubmit }) {
  const [name, setName] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (name.trim()) {
      onSubmit(name.trim())
    }
  }

  return (
    <div className="name-prompt">
      <div className="name-prompt-card">
        <h1 className="name-prompt-title">Welcome to STIME</h1>
        <p className="name-prompt-text">Please enter your name to get started</p>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="form-input"
            style={{ marginBottom: '16px' }}
            autoFocus
          />
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            Continue
          </button>
        </form>
      </div>
    </div>
  )
}

function Dashboard({ studentName, setActivePage }) {
  const getDataCount = (key) => {
    const data = localStorage.getItem(key)
    if (!data) return 0
    try {
      return JSON.parse(data).length
    } catch {
      return 0
    }
  }

  const assignmentsCount = getDataCount('assignments')
  const examsCount = getDataCount('exams')
  const schedulesCount = getDataCount('schedules')
  const attendanceCount = getDataCount('attendance')

  const stats = [
    { label: 'Assignments', value: assignmentsCount, icon: BookOpen },
    { label: 'Exams', value: examsCount, icon: GraduationCap },
    { label: 'Attendance', value: `${attendanceCount}`, icon: Users },
    { label: 'Classes', value: schedulesCount, icon: Calendar },
  ]

  const features = [
    { icon: Calendar, title: "Timetable", description: "Weekly schedule at a glance", page: "timetable", stats: `${schedulesCount} classes` },
    { icon: BookOpen, title: "Assignments", description: "Track your tasks and deadlines", page: "assignments", stats: `${assignmentsCount} pending` },
    { icon: GraduationCap, title: "Exams", description: "Prepare with countdowns", page: "exams", stats: `${examsCount} upcoming` },
  ]

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Hello, {studentName}</h1>
      </div>

      <div className="stats-grid">
        {stats.map((stat, i) => {
          const Icon = stat.icon
          return (
            <div key={i} className="stat-card">
              <div className="stat-icon">
                <Icon size={16} />
              </div>
              <p className="stat-value">{stat.value}</p>
              <p className="stat-label">{stat.label}</p>
            </div>
          )
        })}
      </div>

      <div className="features-grid">
        {features.map((feature, idx) => {
          const Icon = feature.icon
          return (
            <div
              key={idx}
              onClick={() => setActivePage(feature.page)}
              className="feature-card"
            >
              <div className="feature-card-inner">
                <div className="feature-left">
                  <div className="feature-icon-wrapper">
                    <Icon size={18} />
                  </div>
                  <div>
                    <h3 className="feature-title">{feature.title}</h3>
                    <p className="feature-description">{feature.description}</p>
                    <p className="feature-stats">{feature.stats}</p>
                  </div>
                </div>
                <ChevronRight size={16} />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default App