import { useState, useEffect } from 'react';
import { Calendar, Clock, BookOpen, Trash2, Edit2, Plus, AlertCircle, X } from 'lucide-react';

export const Exams = () => {
  const [exams, setExams] = useState(() => {
    const saved = localStorage.getItem('exams')
    return saved ? JSON.parse(saved) : []
  });
  const [editingExamId, setEditingExamId] = useState(null);
  const [showExamForm, setShowExamForm] = useState(false);
  const [examCountdowns, setExamCountdowns] = useState({});
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, examId: null });
  const [formData, setFormData] = useState({ subject: '', date: '', time: '09:00', duration: '2', room: '', notes: '' });

  useEffect(() => {
    const interval = setInterval(() => {
      const newCountdowns = {};
      exams.forEach(exam => {
        const examDate = new Date(exam.date);
        examDate.setHours(parseInt(exam.time?.split(':')[0] || 9), parseInt(exam.time?.split(':')[1] || 0));
        const diff = examDate - new Date();
        if (diff <= 0) {
          newCountdowns[exam.id] = { expired: true, days: 0 };
        } else {
          const days = Math.floor(diff / (1000 * 60 * 60 * 24));
          newCountdowns[exam.id] = { expired: false, days };
        }
      });
      setExamCountdowns(newCountdowns);
    }, 1000);
    return () => clearInterval(interval);
  }, [exams]);

  const saveExam = async (e) => {
    e.preventDefault();
    let updatedExams;
    
    if (editingExamId) {
      updatedExams = exams.map(e => 
        e.id === editingExamId ? { ...formData, id: editingExamId, updatedAt: new Date().toISOString() } : e
      );
    } else {
      const newExam = { ...formData, id: Date.now(), userId: 'default-user', createdAt: new Date().toISOString() };
      updatedExams = [...exams, newExam];
    }
    
    setExams(updatedExams);
    localStorage.setItem('exams', JSON.stringify(updatedExams));
    clearForm();
    setShowExamForm(false);
  };

  const clearForm = () => { setFormData({ subject: '', date: '', time: '09:00', duration: '2', room: '', notes: '' }); setEditingExamId(null); };
  const handleEdit = (exam) => { setFormData(exam); setEditingExamId(exam.id); setShowExamForm(true); };
  
  const handleDelete = async (id) => {
    setConfirmDialog({ isOpen: true, examId: id });
  };

  const confirmDelete = async () => {
    const updatedExams = exams.filter(e => e.id !== confirmDialog.examId);
    setExams(updatedExams);
    localStorage.setItem('exams', JSON.stringify(updatedExams));
    setConfirmDialog({ isOpen: false, examId: null });
  };

  const cancelDelete = () => {
    setConfirmDialog({ isOpen: false, examId: null });
  };

  const formatDate = (date) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const examsByDate = [...exams].sort((a, b) => new Date(`${a.date}T${a.time || '09:00'}`) - new Date(`${b.date}T${b.time || '09:00'}`));
  const nextUpcomingExam = examsByDate.find(e => new Date(`${e.date}T${e.time || '09:00'}`) > new Date());

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Exams</h1>
        <hr></hr>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '24px' }}>
        <button className="btn btn-primary" onClick={() => { clearForm(); setShowExamForm(true); }}>
          <Plus size={14} /> Add Exam
        </button>
      </div>

      {nextUpcomingExam && examCountdowns[nextUpcomingExam.id] && !examCountdowns[nextUpcomingExam.id].expired && (
        <div className="form-container" style={{ marginBottom: '24px', backgroundColor: 'rgba(138, 154, 139, 0.1)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <span style={{ fontSize: '10px', fontWeight: 500, letterSpacing: '0.5px', color: '#8A9A8B', textTransform: 'uppercase' }}>Next Exam</span>
              <h3 style={{ fontSize: '20px', fontWeight: 700, marginTop: '4px' }}>{nextUpcomingExam.subject}</h3>
              <p style={{ fontSize: '14px', color: '#666', marginTop: '4px' }}>{formatDate(nextUpcomingExam.date)} at {nextUpcomingExam.time || '09:00'}</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ fontSize: '32px', fontWeight: 700, color: '#8A9A8B' }}>{examCountdowns[nextUpcomingExam.id].days}</p>
              <p style={{ fontSize: '12px', color: '#666' }}>days remaining</p>
            </div>
          </div>
        </div>
      )}

      {showExamForm && (
        <div className="form-container">
          <form onSubmit={saveExam}>
            <h2 className="page-title" style={{ marginBottom: '20px' }}>
              {editingExamId ? 'Edit Exam' : 'New Exam'}
            </h2>
            <div className="divider"></div>
            
            <div className="form-group">
              <label className="form-label">Subject</label>
              <input type="text" className="form-input" placeholder="Exam subject" value={formData.subject} onChange={(e) => setFormData({ ...formData, subject: e.target.value })} required />
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Date</label>
                <input type="date" className="form-input" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Time</label>
                <input type="time" className="form-input" value={formData.time} onChange={(e) => setFormData({ ...formData, time: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Duration (h)</label>
                <input type="number" className="form-input" min="1" max="6" value={formData.duration} onChange={(e) => setFormData({ ...formData, duration: e.target.value })} />
              </div>
            </div>
            
            <div className="form-group">
              <label className="form-label">Room</label>
              <input type="text" className="form-input" placeholder="Location" value={formData.room} onChange={(e) => setFormData({ ...formData, room: e.target.value })} />
            </div>
            
            <div className="form-group">
              <label className="form-label">Notes</label>
              <textarea className="form-textarea" placeholder="Preparation notes..." value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} rows={3} />
            </div>
            
            <div className="divider"></div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button type="submit" className="btn btn-primary">{editingExamId ? 'Update' : 'Create'}</button>
              <button type="button" className="btn btn-ghost" onClick={() => { setShowExamForm(false); clearForm(); }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div>
        {examsByDate.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '48px' }}>
            <BookOpen size={32} color="#666" style={{ marginBottom: '12px' }} />
            <p className="page-subtitle">No exams yet</p>
          </div>
        ) : (
          examsByDate.map(exam => {
            const countdown = examCountdowns[exam.id];
            const isUpcoming = new Date(`${exam.date}T${exam.time || '09:00'}`) > new Date();
            return (
              <div key={exam.id} className="card" style={{ marginBottom: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ fontWeight: 600, marginBottom: '8px' }}>{exam.subject}</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px', color: '#666' }}>
                      <p style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Calendar size={12} /> {formatDate(exam.date)} at {exam.time || '09:00'}</p>
                      <p style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Clock size={12} /> Duration: {exam.duration}h</p>
                      {exam.room && <p>Room: {exam.room}</p>}
                    </div>
                    {exam.notes && <p style={{ marginTop: '8px', fontSize: '14px', color: '#666', padding: '8px', backgroundColor: '#F5F5F0', borderRadius: '2px' }}>{exam.notes}</p>}
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={() => handleEdit(exam)} className="icon-btn"><Edit2 size={14} color="#666" /></button>
                    <button onClick={() => handleDelete(exam.id)} className="icon-btn"><Trash2 size={14} color="#666" /></button>
                  </div>
                </div>
                {isUpcoming && countdown && !countdown.expired && (
                  <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #E0E0E0' }}>
                    <p style={{ fontSize: '12px', color: '#8A9A8B' }}>{countdown.days}d remaining</p>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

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
              Delete Exam?
            </h3>
            
            <p style={{ 
              fontSize: '14px', 
              color: 'var(--t-2)',
              marginBottom: '24px',
              lineHeight: '1.5'
            }}>
              This action cannot be undone. Are you sure you want to delete this exam?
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