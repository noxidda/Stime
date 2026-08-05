import { useState } from 'react';
import { Home, Calendar, BookOpen, GraduationCap, Users, Settings as SettingsIcon, Menu, X } from 'lucide-react';
import appLogo from '../assets/icon.png';

export const Sidebar = ({ activePage, setActivePage }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const pages = [
    { id: 'dashboard', label: 'Home', icon: Home },
    { id: 'timetable', label: 'Timetable', icon: Calendar },
    { id: 'assignments', label: 'Tasks', icon: BookOpen },
    { id: 'exams', label: 'Exams', icon: GraduationCap },
    { id: 'attendance', label: 'Attendance', icon: Users },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  const bottomNavPages = pages.filter(p => p.id !== 'settings');

  const currentPageLabel = pages.find(p => p.id === activePage)?.label || 'STIME';

  return (
    <>
      {/* Mobile Top Header */}
      <header className="mobile-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <img src={appLogo} alt="STIME" style={{ width: '28px', height: '28px', borderRadius: '8px', objectFit: 'contain' }} />
          <span className="mobile-header-title">{currentPageLabel}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={() => setActivePage('settings')}
            className={`mobile-header-action ${activePage === 'settings' ? 'active' : ''}`}
            aria-label="Settings"
          >
            <SettingsIcon size={18} />
          </button>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="mobile-header-action"
            aria-label="Menu"
          >
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {/* Desktop & Mobile Drawer Sidebar */}
      <div className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <img src={appLogo} alt="STIME Logo" style={{ width: '32px', height: '32px', borderRadius: '10px', objectFit: 'contain' }} />
            <div>
              <h1 className="sidebar-title">STIME</h1>
              <p style={{ fontSize: '11px', color: 'var(--t-3)', fontWeight: 600 }}>Student Workspace</p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="sidebar-close-btn"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {pages.map(page => {
            const Icon = page.icon;
            const isActive = activePage === page.id;
            return (
              <button
                key={page.id}
                onClick={() => {
                  setActivePage(page.id);
                  setSidebarOpen(false);
                }}
                className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{page.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Mobile Floating Bottom Navigation Bar */}
      <div className="bottom-nav-wrapper">
        <nav className="bottom-nav">
          {bottomNavPages.map(page => {
            const Icon = page.icon;
            const isActive = activePage === page.id;
            return (
              <button
                key={page.id}
                onClick={() => {
                  setActivePage(page.id);
                  setSidebarOpen(false);
                }}
                className={`bottom-nav-item ${isActive ? 'active' : ''}`}
              >
                <div className="bottom-nav-icon-wrapper">
                  <Icon size={20} />
                </div>
                <span>{page.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {sidebarOpen && (
        <div className="overlay" onClick={() => setSidebarOpen(false)} />
      )}
    </>
  );
};