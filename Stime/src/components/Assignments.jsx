import { useState } from 'react';
import { Trash2, Edit2, Plus, Clock, CheckCircle, Circle, X } from 'lucide-react';

const PRIORITY_OPTIONS = [
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
];

export const Assignments = () => {
  const [assignments, setAssignments] = useState(() => {
    const saved = localStorage.getItem('assignments')
    return saved ? JSON.parse(saved) : []
  })
  const [editingAssignmentId, setEditingAssignmentId] = useState(null);
  const [showAssignmentForm, setShowAssignmentForm] = useState(false);
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, assignmentId: null });
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    subject: '',
    dueDate: '',
    priority: 'medium',
    status: 'pending',
  });

  const saveAssignment = async (e) => {
    e.preventDefault();
    let updatedAssignments;
    
    if (editingAssignmentId) {
      updatedAssignments = assignments.map(a => 
        a.id === editingAssignmentId ? { ...formData, id: editingAssignmentId, updatedAt: new Date().toISOString() } : a
      );
    } else {
      const newAssignment = { 
        ...formData, 
        id: Date.now(), 
        userId: 'default-user', 
        createdAt: new Date().toISOString() 
      };
      updatedAssignments = [...assignments, newAssignment];
    }
    
    setAssignments(updatedAssignments);
    localStorage.setItem('assignments', JSON.stringify(updatedAssignments));
    clearForm();
    setShowAssignmentForm(false);
  };

  const clearForm = () => {
    setFormData({ title: '', description: '', subject: '', dueDate: '', priority: 'medium', status: 'pending' });
    setEditingAssignmentId(null);
  };

  const handleEdit = (assignment) => {
    setFormData(assignment);
    setEditingAssignmentId(assignment.id);
    setShowAssignmentForm(true);
  };

  const handleDelete = async (id) => {
    setConfirmDialog({ isOpen: true, assignmentId: id });
  };

  const confirmDelete = async () => {
    const updatedAssignments = assignments.filter(a => a.id !== confirmDialog.assignmentId);
    setAssignments(updatedAssignments);
    localStorage.setItem('assignments', JSON.stringify(updatedAssignments));
    setConfirmDialog({ isOpen: false, assignmentId: null });
  };

  const cancelDelete = () => {
    setConfirmDialog({ isOpen: false, assignmentId: null });
  };

  const toggleComplete = async (assignment) => {
    const updatedAssignments = assignments.map(a =>
      a.id === assignment.id ? { ...a, status: a.status === 'completed' ? 'pending' : 'completed' } : a
    );
    setAssignments(updatedAssignments);
    localStorage.setItem('assignments', JSON.stringify(updatedAssignments));
  };

  const getAssignmentsList = () => {
    let filtered = assignments;
    if (priorityFilter !== 'all') filtered = filtered.filter(a => a.priority === priorityFilter);
    if (statusFilter !== 'all') filtered = filtered.filter(a => a.status === statusFilter);
    return filtered.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  };

  const filteredAssignments = getAssignmentsList();

  const formatDate = (date) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getTimeRemaining = (targetDate) => {
    const now = new Date();
    const target = new Date(targetDate);
    const diff = target - now;
    if (diff <= 0) return { expired: true, days: 0 };
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    return { expired: false, days };
  };

  const getPriorityColor = (priority) => {
    const colors = {
      high: '#ff6b6b',
      medium: '#ffd93d',
      low: '#6bcf7f',
    };
    return colors[priority] || '#666';
  };

  const getStatusClass = (status) => {
    const classes = {
      completed: 'badge-completed',
      pending: 'badge-pending',
      in_progress: 'badge-progress',
    };
    return classes[status] || 'badge-pending';
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Assignments</h1>
        <hr></hr>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '24px' }}>
        <button className="btn btn-primary" onClick={() => { clearForm(); setShowAssignmentForm(true); }}>
          <Plus size={14} /> Add Assignment
        </button>
      </div>

      {showAssignmentForm && (
        <div className="form-container">
          <form onSubmit={saveAssignment}>
            <h2 className="page-title" style={{ marginBottom: '20px' }}>
              {editingAssignmentId ? 'Edit Assignment' : 'New Assignment'}
            </h2>
            <div className="divider"></div>
            
            <div className="form-group">
              <label className="form-label">Title</label>
              <input type="text" className="form-input" placeholder="Assignment title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required />
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Subject</label>
                <input type="text" className="form-input" placeholder="Subject" value={formData.subject} onChange={(e) => setFormData({ ...formData, subject: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Due Date</label>
                <input type="date" className="form-input" value={formData.dueDate} onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })} required />
              </div>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Priority</label>
                <select className="form-select" value={formData.priority} onChange={(e) => setFormData({ ...formData, priority: e.target.value })}>
                  {PRIORITY_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-select" value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                  {STATUS_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </select>
              </div>
            </div>
            
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-textarea" placeholder="Add details..." value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={3} />
            </div>
            
            <div className="divider"></div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button type="submit" className="btn btn-primary">{editingAssignmentId ? 'Update' : 'Create'}</button>
              <button type="button" className="btn btn-ghost" onClick={() => { setShowAssignmentForm(false); clearForm(); }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="filter-row">
        <select className="form-select filter-select" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
          <option value="all">All Priorities</option>
          {PRIORITY_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>
        <select className="form-select filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All Statuses</option>
          {STATUS_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>
      </div>

      <div>
        {filteredAssignments.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '48px' }}>
            <p className="page-subtitle">No assignments yet</p>
          </div>
        ) : (
          filteredAssignments.map(assignment => {
            const timeRemaining = getTimeRemaining(assignment.dueDate);
            const isOverdue = new Date(assignment.dueDate) < new Date() && assignment.status !== 'completed';
            const isCompleted = assignment.status === 'completed';

            return (
              <div key={assignment.id} className="assignment-item" style={{ padding: '10px 14px', transition: 'none' }}>
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '12px',
                  width: '100%'
                }}>
                  {/* Circle icon */}
                  <button 
                    onClick={() => toggleComplete(assignment)} 
                    style={{ 
                      background: 'none', 
                      border: 'none', 
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      padding: 0
                    }}
                  >
                    {isCompleted ? 
                      <CheckCircle size={18} color="#6bcf7f" /> : 
                      <Circle size={18} color="#666" />
                    }
                  </button>

                  {/* Assignment name */}
                  <span style={{
                    fontSize: '14px',
                    fontWeight: 700,
                    color: isCompleted ? 'var(--t-3)' : 'var(--t-0)',
                    textDecoration: isCompleted ? 'line-through' : 'none',
                    flex: '0 1 auto',
                    minWidth: '120px'
                  }}>
                    {assignment.title}
                  </span>

                  {/* Subject */}
                  {assignment.subject && (
                    <span style={{
                      fontSize: '11px',
                      fontWeight: 600,
                      color: 'var(--t-2)',
                      background: 'var(--bg-3)',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      flexShrink: 0
                    }}>
                      {assignment.subject}
                    </span>
                  )}

                  {/* Due date */}
                  <span style={{
                    fontSize: '12px',
                    fontWeight: 600,
                    color: isOverdue ? 'var(--t-1)' : 'var(--t-2)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    flexShrink: 0
                  }}>
                    <Clock size={12} />
                    {formatDate(assignment.dueDate)}
                    {!timeRemaining.expired && !isOverdue && (
                      <span style={{ color: 'var(--t-3)', fontSize: '10px' }}>
                        ({timeRemaining.days}d)
                      </span>
                    )}
                    {isOverdue && (
                      <span style={{ color: 'var(--t-1)', fontSize: '10px' }}>
                        (Overdue)
                      </span>
                    )}
                  </span>

                  {/* Spacer */}
                  <div style={{ flex: 1 }} />

                  {/* Status badge */}
                  <span className={`badge ${getStatusClass(assignment.status)}`} style={{ flexShrink: 0 }}>
                    {assignment.status.replace('_', ' ')}
                  </span>

                  {/* Action buttons */}
                  <div style={{ display: 'flex', gap: '2px', flexShrink: 0 }}>
                    <button onClick={() => handleEdit(assignment)} className="icon-btn">
                      <Edit2 size={14} color="#666" />
                    </button>
                    <button onClick={() => handleDelete(assignment.id)} className="icon-btn">
                      <Trash2 size={14} color="#666" />
                    </button>
                  </div>
                </div>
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
              Delete Assignment?
            </h3>
            
            <p style={{ 
              fontSize: '14px', 
              color: 'var(--t-2)',
              marginBottom: '24px',
              lineHeight: '1.5'
            }}>
              This action cannot be undone. Are you sure you want to delete this assignment?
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