import { useState } from 'react';
import { Trash2, Edit2, Plus, Clock, CheckCircle, Circle } from 'lucide-react';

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
    if (window.confirm('Delete this assignment?')) {
      const updatedAssignments = assignments.filter(a => a.id !== id);
      setAssignments(updatedAssignments);
      localStorage.setItem('assignments', JSON.stringify(updatedAssignments));
    }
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

  const getPriorityClass = (priority) => {
    const classes = {
      high: 'badge-high',
      medium: 'badge-medium',
      low: 'badge-low',
    };
    return classes[priority] || 'badge-low';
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
        <p className="page-subtitle">Manage your tasks and deadlines</p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '24px' }}>
        <button className="btn btn-primary" onClick={() => { clearForm(); setShowAssignmentForm(true); }}>
          <Plus size={14} /> Add Assignment
        </button>
      </div>

      {showAssignmentForm && (
        <div className="form-container">
          <form onSubmit={saveAssignment}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '20px' }}>{editingAssignmentId ? 'Edit Assignment' : 'New Assignment'}</h2>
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

            return (
              <div key={assignment.id} className="assignment-item">
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button onClick={() => toggleComplete(assignment)} style={{ marginTop: '2px', background: 'none', border: 'none', cursor: 'pointer' }}>
                    {assignment.status === 'completed' ? 
                      <CheckCircle size={18} color="#8A9A8B" /> : 
                      <Circle size={18} color="#666" />
                    }
                  </button>
                  <div style={{ flex: 1 }}>
                    <div className="assignment-header">
                      <h3 className={`assignment-title ${assignment.status === 'completed' ? 'completed' : ''}`}>
                        {assignment.title}
                      </h3>
                      <div className="assignment-badges">
                        <span className={`badge ${getPriorityClass(assignment.priority)}`}>{assignment.priority}</span>
                        <span className={`badge ${getStatusClass(assignment.status)}`}>{assignment.status.replace('_', ' ')}</span>
                      </div>
                    </div>
                    {assignment.description && (
                      <p className="assignment-description">{assignment.description}</p>
                    )}
                    <div className="assignment-footer">
                      <div className="assignment-date">
                        <Clock size={12} />
                        <span className={isOverdue ? 'overdue' : ''}>
                          Due: {formatDate(assignment.dueDate)}
                        </span>
                        {!timeRemaining.expired && !isOverdue && (
                          <span style={{ color: '#666', opacity: 0.6 }}>({timeRemaining.days}d left)</span>
                        )}
                      </div>
                      <div className="assignment-actions">
                        <button onClick={() => handleEdit(assignment)} className="icon-btn">
                          <Edit2 size={14} color="#666" />
                        </button>
                        <button onClick={() => handleDelete(assignment.id)} className="icon-btn">
                          <Trash2 size={14} color="#666" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};