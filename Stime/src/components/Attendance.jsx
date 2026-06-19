import { useState, useEffect, useMemo } from 'react';
import { Trash2, TrendingUp, BookOpen, Check, X, AlertCircle, Calendar, Plus } from 'lucide-react';

export const Attendance = () => {
  const [attendance, setAttendance] = useState(() => {
    const saved = localStorage.getItem('attendance')
    return saved ? JSON.parse(saved) : []
  });
  const [schedules, setSchedules] = useState(() => {
    const saved = localStorage.getItem('schedules')
    return saved ? JSON.parse(saved) : []
  });
  const [userSubjects, setUserSubjects] = useState(() => {
    const saved = localStorage.getItem('stime-subjects')
    return saved ? JSON.parse(saved) : []
  });
  const [trackedSubjects, setTrackedSubjects] = useState(() => {
    const saved = localStorage.getItem('stime-tracking-subjects')
    return saved ? JSON.parse(saved) : []
  });
  
  const [showDailyForm, setShowDailyForm] = useState(false);
  const [manageSubjects, setManageSubjects] = useState(false);
  const [needsSubjectSetup, setNeedsSubjectSetup] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date().toISOString().split('T')[0]);
  const [dayStatuses, setDayStatuses] = useState({});
  const [subjectInput, setSubjectInput] = useState('');
  const [confirmDialog, setConfirmDialog] = useState({ 
    isOpen: false, 
    type: '', // 'subject' or 'record'
    subjectName: null,
    recordId: null 
  });

  const classSubjects = useMemo(() => Array.from(new Set(schedules.map(s => s.subject))).filter(Boolean), [schedules]);
  const allSubjects = useMemo(() => Array.from(new Set([...classSubjects, ...userSubjects])).sort(), [classSubjects, userSubjects]);
  const subjectsToTrack = useMemo(() => trackedSubjects.length > 0 ? trackedSubjects : allSubjects, [trackedSubjects, allSubjects]);

  useEffect(() => {
    if (showDailyForm && allSubjects.length > 0 && trackedSubjects.length === 0) setNeedsSubjectSetup(true);
  }, [showDailyForm, allSubjects.length, trackedSubjects.length]);

  useEffect(() => {
    const dateRecords = attendance.filter(a => a.date === currentDate);
    const selections = {};
    subjectsToTrack.forEach(subject => {
      const record = dateRecords.find(r => r.subject === subject);
      selections[subject] = record ? (record.present ? 'present' : 'absent') : 'none';
    });
    setDayStatuses(selections);
  }, [currentDate, attendance, subjectsToTrack]);

  const saveToLocalStorage = (data, key) => {
    localStorage.setItem(key, JSON.stringify(data));
  };

  const handleAddCustomSubject = () => {
    const trimmed = subjectInput.trim();
    if (trimmed && !userSubjects.includes(trimmed)) {
      const newSubjects = [...userSubjects, trimmed];
      setUserSubjects(newSubjects);
      saveToLocalStorage(newSubjects, 'stime-subjects');
      setSubjectInput('');
    }
  };

  const handleRemoveCustomSubject = (sub) => {
    setConfirmDialog({ 
      isOpen: true, 
      type: 'subject',
      subjectName: sub,
      recordId: null 
    });
  };

  const confirmDeleteSubject = () => {
    const newSubjects = userSubjects.filter(s => s !== confirmDialog.subjectName);
    setUserSubjects(newSubjects);
    saveToLocalStorage(newSubjects, 'stime-subjects');
    setConfirmDialog({ isOpen: false, type: '', subjectName: null, recordId: null });
  };

  const handleDeleteRecord = (id) => {
    setConfirmDialog({ 
      isOpen: true, 
      type: 'record',
      subjectName: null,
      recordId: id 
    });
  };

  const confirmDeleteRecord = () => {
    const updatedAttendance = attendance.filter(a => a.id !== confirmDialog.recordId);
    setAttendance(updatedAttendance);
    saveToLocalStorage(updatedAttendance, 'attendance');
    setConfirmDialog({ isOpen: false, type: '', subjectName: null, recordId: null });
  };

  const cancelDelete = () => {
    setConfirmDialog({ isOpen: false, type: '', subjectName: null, recordId: null });
  };

  const handleSaveDailyAttendance = async (e) => {
    e.preventDefault();
    try {
      let updatedAttendance = [...attendance];
      const dateRecords = attendance.filter(a => a.date === currentDate);
      
      for (const subject of subjectsToTrack) {
        const status = dayStatuses[subject] || 'none';
        const existingIndex = attendance.findIndex(r => r.subject === subject && r.date === currentDate);
        
        if (status === 'present') {
          if (existingIndex >= 0) {
            updatedAttendance[existingIndex] = { ...updatedAttendance[existingIndex], present: true };
          } else {
            updatedAttendance.push({ id: Date.now() + Math.random(), subject, date: currentDate, present: true, userId: 'default-user', createdAt: new Date().toISOString() });
          }
        } else if (status === 'absent') {
          if (existingIndex >= 0) {
            updatedAttendance[existingIndex] = { ...updatedAttendance[existingIndex], present: false };
          } else {
            updatedAttendance.push({ id: Date.now() + Math.random(), subject, date: currentDate, present: false, userId: 'default-user', createdAt: new Date().toISOString() });
          }
        } else if (status === 'none' && existingIndex >= 0) {
          updatedAttendance = updatedAttendance.filter((_, idx) => idx !== existingIndex);
        }
      }
      
      setAttendance(updatedAttendance);
      saveToLocalStorage(updatedAttendance, 'attendance');
      setShowDailyForm(false);
    } catch (error) { console.error('Failed to save:', error); }
  };

  const getAttendanceBySubject = (subject) => attendance.filter(a => a.subject === subject);
  const calculateAttendance = (records) => {
    if (records.length === 0) return 0;
    const attended = records.filter(a => a.present).length;
    return Math.round((attended / records.length) * 100);
  };
  const formatDate = (date) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  if (allSubjects.length === 0 && !manageSubjects && !needsSubjectSetup && !showDailyForm) {
    return (
      <div>
        <div className="page-header">
          <h1 className="page-title">Attendance</h1>
          <hr></hr>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '48px' }}>
          <BookOpen size={32} color="#666" style={{ marginBottom: '12px' }} />
          <p className="page-subtitle" style={{ marginBottom: '16px' }}>No subjects configured</p>
          <button 
            className="btn btn-primary" 
            onClick={() => setManageSubjects(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <Plus size={14} /> Add Subjects
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 className="page-title">Attendance</h1>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button className="btn btn-ghost" onClick={() => setManageSubjects(!manageSubjects)}><BookOpen size={14} /> Subjects</button>
            <button className="btn btn-primary" onClick={() => setShowDailyForm(!showDailyForm)}><Calendar size={14} /> Daily Entry</button>
          </div>
        </div>
      </div>

      {manageSubjects && (
        <div className="form-container" style={{ marginBottom: '24px' }}>
          <h2 className="page-title" style={{ marginBottom: '16px' }}>Manage Subjects</h2>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
            <input type="text" className="form-input" placeholder="New subject" value={subjectInput} onChange={(e) => setSubjectInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleAddCustomSubject()} />
            <button className="btn btn-primary" onClick={handleAddCustomSubject}>Add</button>
          </div>
          {userSubjects.length > 0 && (
            <div>
              <label className="form-label">Custom Subjects</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
                {userSubjects.map(sub => (
                  <span key={sub} className="badge badge-high" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {sub}
                    <button onClick={() => handleRemoveCustomSubject(sub)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}>✕</button>
                  </span>
                ))}
              </div>
            </div>
          )}
          <div className="divider"></div>
          <button className="btn btn-ghost" onClick={() => setManageSubjects(false)} style={{ width: '100%' }}>Close</button>
        </div>
      )}

      {needsSubjectSetup && (
        <div className="form-container" style={{ marginBottom: '24px' }}>
          <h2 className="page-title" style={{ marginBottom: '8px' }}>Select Subjects</h2>
          <p className="page-subtitle" style={{ marginBottom: '16px' }}>Choose which subjects to track</p>
          <div style={{ maxHeight: '256px', overflowY: 'auto' }}>
            {allSubjects.map(subject => (
              <label key={subject} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px', cursor: 'pointer' }}>
                <input type="checkbox" checked={trackedSubjects.includes(subject)} onChange={(e) => e.target.checked ? setTrackedSubjects([...trackedSubjects, subject]) : setTrackedSubjects(trackedSubjects.filter(s => s !== subject))} />
                <span>{subject}</span>
              </label>
            ))}
          </div>
          <div className="divider"></div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button className="btn btn-primary" onClick={() => setNeedsSubjectSetup(false)} disabled={trackedSubjects.length === 0}>Start Tracking</button>
            <button className="btn btn-ghost" onClick={() => { setTrackedSubjects(allSubjects); setNeedsSubjectSetup(false); }}>Track All</button>
          </div>
        </div>
      )}

      {showDailyForm && subjectsToTrack.length > 0 && (
        <div className="form-container" style={{ marginBottom: '24px' }}>
          <form onSubmit={handleSaveDailyAttendance}>
            <h2 className="page-title" style={{ marginBottom: '20px' }}>Daily Entry</h2>
            <div className="divider"></div>
            <div className="form-group">
              <label className="form-label">Date</label>
              <input type="date" className="form-input" value={currentDate} onChange={(e) => setCurrentDate(e.target.value)} required style={{ maxWidth: '200px' }} />
            </div>
            <div style={{ maxHeight: '384px', overflowY: 'auto' }}>
              {subjectsToTrack.map(subject => {
                const selection = dayStatuses[subject] || 'none';
                return (
                  <div key={subject} className="attendance-day-item">
                    <span className="attendance-subject">{subject}</span>
                    <div className="attendance-buttons">
                      <button type="button" onClick={() => setDayStatuses(prev => ({ ...prev, [subject]: 'present' }))} className={`attendance-btn ${selection === 'present' ? 'attendance-btn-present' : 'attendance-btn-default'}`}>Present</button>
                      <button type="button" onClick={() => setDayStatuses(prev => ({ ...prev, [subject]: 'absent' }))} className={`attendance-btn ${selection === 'absent' ? 'attendance-btn-absent' : 'attendance-btn-default'}`}>Absent</button>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="divider"></div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button type="submit" className="btn btn-primary">Save</button>
              <button type="button" className="btn btn-ghost" onClick={() => setShowDailyForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {subjectsToTrack.length > 0 && !showDailyForm && !manageSubjects && !needsSubjectSetup && (
        <div>
          <h2 className="page-title" style={{ marginBottom: '16px' }}>Summary</h2>
          <div className="summary-grid">
            {subjectsToTrack.map(subject => {
              const records = getAttendanceBySubject(subject);
              const percentage = calculateAttendance(records);
              const present = records.filter(a => a.present).length;
              return (
                <div key={subject} className="summary-card">
                  <h3 className="summary-subject">{subject}</h3>
                  <p className={`summary-percentage ${percentage >= 75 ? '' : 'low'}`}>{percentage}%</p>
                  <p className="summary-count">{present}/{records.length} present</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Custom Confirmation Dialog */}
      {confirmDialog.isOpen && (
        <div className="overlay" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="card" style={{ 
            maxWidth: '400px', 
            width: '100%', 
            padding: '32px',
            background: 'var(--bg-2)',
            border: '1px solid rgba(255,255,255,0.1)',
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
              {confirmDialog.type === 'subject' ? 'Delete Subject?' : 'Delete Record?'}
            </h3>
            
            <p style={{ 
              fontSize: '14px', 
              color: 'var(--t-2)',
              marginBottom: '24px',
              lineHeight: '1.5'
            }}>
              {confirmDialog.type === 'subject' 
                ? `This action cannot be undone. Are you sure you want to delete "${confirmDialog.subjectName}"?`
                : 'This action cannot be undone. Are you sure you want to delete this attendance record?'
              }
            </p>
            
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button 
                onClick={cancelDelete}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button 
                onClick={confirmDialog.type === 'subject' ? confirmDeleteSubject : confirmDeleteRecord}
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