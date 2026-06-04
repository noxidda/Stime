import { useState } from 'react';
import { User, Trash2, AlertCircle } from 'lucide-react';
import { useToast } from '../App';

export const Settings = ({ studentName, setStudentName }) => {
  const { showToast } = useToast()
  const [newName, setNewName] = useState('')
  const [showClearConfirm, setShowClearConfirm] = useState(false)

  const handleNameChange = (e) => {
    e.preventDefault()
    if (newName.trim()) {
      setStudentName(newName.trim())
      localStorage.setItem('studentName', newName.trim())
      setNewName('')
      showToast('Name updated successfully!', 'success')
    }
  }

  const clearAllData = () => {
    const keys = ['schedules', 'assignments', 'exams', 'attendance', 'stime-subjects', 'stime-tracking-subjects']
    keys.forEach(key => {
      localStorage.removeItem(key)
    })
    showToast('All data cleared successfully!', 'success')
    setTimeout(() => {
      window.location.reload()
    }, 500)
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Manage your preferences and data</p>
      </div>

      <div className="settings-section">
        <div className="settings-header">
          <User size={16} />
          <h2 className="settings-title">Name Settings</h2>
        </div>
        <form onSubmit={handleNameChange} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <label className="form-label">Name</label>
            <input 
              type="text" 
              placeholder="Enter your name" 
              value={newName} 
              onChange={(e) => setNewName(e.target.value)} 
              className="form-input"
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>
            Update Name
          </button>
        </form>
      </div>

      <div className="settings-section">
        <div className="settings-header">
          <Trash2 size={16} />
          <h2 className="settings-title">Data Management</h2>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <p className="page-subtitle">This will permanently delete all your data including assignments, exams, timetable, and attendance records.</p>
          {!showClearConfirm ? (
            <button className="btn btn-danger" onClick={() => setShowClearConfirm(true)}>
              Clear All Data
            </button>
          ) : (
            <div>
              <div className="warning-box">
                <AlertCircle size={14} />
                <p className="warning-text">Are you sure? This action cannot be undone.</p>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button className="btn btn-danger" onClick={clearAllData}>Yes, Delete Everything</button>
                <button className="btn btn-ghost" onClick={() => setShowClearConfirm(false)}>Cancel</button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="settings-section">
        <h2 className="settings-title" style={{ marginBottom: '12px' }}>About STIME</h2>
        <p className="page-subtitle">Version 1.0.0</p>
        <p className="page-subtitle" style={{ marginTop: '8px' }}>A student productivity app that works entirely offline.</p>
      </div>
    </div>
  )
}