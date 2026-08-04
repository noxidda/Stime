import { useState } from 'react';
import { Trash2, Edit2, Plus, X } from 'lucide-react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const Timetable = () => {
  const [schedules, setSchedules] = useState(() => {
    const saved = localStorage.getItem('schedules')
    return saved ? JSON.parse(saved) : []
  });
  const [editingScheduleId, setEditingScheduleId] = useState(null);
  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [draggedSchedule, setDraggedSchedule] = useState(null);
  const [activeDayTab, setActiveDayTab] = useState('all');
  const [formData, setFormData] = useState({ subject: '', day: 'Monday', startTime: '08:00', endTime: '09:00', room: '' });
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, scheduleId: null });

  const saveSchedule = async (e) => {
    e.preventDefault();
    let updatedSchedules;
    
    if (editingScheduleId) {
      updatedSchedules = schedules.map(s => 
        s.id === editingScheduleId ? { ...formData, id: editingScheduleId, updatedAt: new Date().toISOString() } : s
      );
    } else {
      const newSchedule = { ...formData, id: Date.now(), userId: 'default-user', createdAt: new Date().toISOString() };
      updatedSchedules = [...schedules, newSchedule];
    }
    
    setSchedules(updatedSchedules);
    localStorage.setItem('schedules', JSON.stringify(updatedSchedules));
    clearForm();
    setShowScheduleForm(false);
  };

  const clearForm = () => { setFormData({ subject: '', day: 'Monday', startTime: '08:00', endTime: '09:00', room: '' }); setEditingScheduleId(null); };
  const handleEdit = (schedule) => { setFormData(schedule); setEditingScheduleId(schedule.id); setShowScheduleForm(true); };
  
  const handleDelete = async (id) => {
    setConfirmDialog({ isOpen: true, scheduleId: id });
  };

  const confirmDelete = async () => {
    const updatedSchedules = schedules.filter(s => s.id !== confirmDialog.scheduleId);
    setSchedules(updatedSchedules);
    localStorage.setItem('schedules', JSON.stringify(updatedSchedules));
    setConfirmDialog({ isOpen: false, scheduleId: null });
  };

  const cancelDelete = () => {
    setConfirmDialog({ isOpen: false, scheduleId: null });
  };

  const getSchedulesForDay = (day) => schedules.filter(s => s.day === day).sort((a, b) => a.startTime.localeCompare(b.startTime));

  const handleDragStart = (e, schedule) => { setDraggedSchedule(schedule); e.dataTransfer.effectAllowed = 'move'; };
  const handleDragOver = (e) => e.preventDefault();
  const handleDrop = async (e, day) => { 
    e.preventDefault(); 
    if (draggedSchedule) { 
      const updatedSchedules = schedules.map(s => s.id === draggedSchedule.id ? { ...s, day } : s);
      setSchedules(updatedSchedules);
      localStorage.setItem('schedules', JSON.stringify(updatedSchedules));
      setDraggedSchedule(null); 
    } 
  };

  const visibleDays = activeDayTab === 'all' ? DAYS : DAYS.filter(d => d === activeDayTab);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Timetable</h1>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        {/* Mobile Day Tabs */}
        <div className="timetable-day-tabs">
          <button 
            className={`day-tab-btn ${activeDayTab === 'all' ? 'active' : ''}`}
            onClick={() => setActiveDayTab('all')}
          >
            All
          </button>
          {DAYS.map(day => (
            <button 
              key={day}
              className={`day-tab-btn ${activeDayTab === day ? 'active' : ''}`}
              onClick={() => setActiveDayTab(day)}
            >
              {day.substring(0, 3)}
            </button>
          ))}
        </div>

        <button className="btn btn-primary" onClick={() => { clearForm(); setShowScheduleForm(true); }}>
          <Plus size={14} /> Add Class
        </button>
      </div>

      {showScheduleForm && (
        <div className="form-container">
          <form onSubmit={saveSchedule}>
            <h2 className="page-title" style={{ marginBottom: '20px' }}>
              {editingScheduleId ? 'Edit Class' : 'New Class'}
            </h2>
            
            <div className="form-group">
              <label className="form-label">Subject</label>
              <input type="text" className="form-input" placeholder="Subject name" value={formData.subject} onChange={(e) => setFormData({ ...formData, subject: e.target.value })} required />
            </div>
            
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Day</label>
                <select className="form-select" value={formData.day} onChange={(e) => setFormData({ ...formData, day: e.target.value })}>
                  {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Room</label>
                <input type="text" className="form-input" placeholder="Room number" value={formData.room} onChange={(e) => setFormData({ ...formData, room: e.target.value })} />
              </div>
            </div>
            
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Start Time</label>
                <input type="time" className="form-input" value={formData.startTime} onChange={(e) => setFormData({ ...formData, startTime: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">End Time</label>
                <input type="time" className="form-input" value={formData.endTime} onChange={(e) => setFormData({ ...formData, endTime: e.target.value })} required />
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
              <button type="submit" className="btn btn-primary">{editingScheduleId ? 'Update' : 'Create'}</button>
              <button type="button" className="btn btn-ghost" onClick={() => { setShowScheduleForm(false); clearForm(); }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className={`timetable-grid ${activeDayTab !== 'all' ? 'single-day-view' : ''}`}>
        {visibleDays.map(day => (
          <div key={day} className="timetable-day" onDragOver={handleDragOver} onDrop={(e) => handleDrop(e, day)}>
            <h3 className="timetable-day-header">{day}</h3>
            <div>
              {getSchedulesForDay(day).length === 0 ? (
                <p className="timetable-empty">No classes</p>
              ) : (
                getSchedulesForDay(day).map(schedule => (
                  <div key={schedule.id} className="timetable-item" draggable onDragStart={(e) => handleDragStart(e, schedule)}>
                    <p className="timetable-subject">{schedule.subject}</p>
                    <p className="timetable-time">{schedule.startTime}–{schedule.endTime}</p>
                    {schedule.room && <p className="timetable-room">{schedule.room}</p>}
                    <div className="timetable-actions">
                      <button onClick={() => handleEdit(schedule)} className="icon-btn"><Edit2 size={10} color="rgba(255, 255, 255, 0.75)" /></button>
                      <button onClick={() => handleDelete(schedule.id)} className="icon-btn"><Trash2 size={10} color="rgba(255, 255, 255, 0.75)" /></button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Custom Confirmation Dialog */}
      {confirmDialog.isOpen && (
        <div className="overlay" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="card" style={{ 
            maxWidth: '400px', 
            width: '100%', 
            padding: '32px',
            background: 'var(--bg-2)',
            position: 'relative'
          }}>
            <button 
              onClick={cancelDelete}
              style={{
                position: 'absolute',
                top: '12px',
                right: '12px',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--t-2)'
              }}
            >
              <X size={20} />
            </button>
            
            <h3 style={{ 
              fontSize: '18px', 
              fontWeight: 900, 
              color: 'var(--t-0)',
              marginBottom: '8px'
            }}>
              Delete Schedule?
            </h3>
            
            <p style={{ 
              fontSize: '14px', 
              color: 'var(--t-2)',
              marginBottom: '24px',
              lineHeight: '1.5'
            }}>
              This action cannot be undone. Are you sure you want to delete this schedule?
            </p>
            
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button 
                onClick={cancelDelete}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button 
                onClick={confirmDelete}
                className="btn btn-danger"
                style={{ background: 'var(--bg-4)', color: 'var(--t-0)' }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};