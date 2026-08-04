import { useState } from 'react';
import { Home, Calendar, BookOpen, GraduationCap, Users, Settings as SettingsIcon } from 'lucide-react';

export const Sidebar = ({ activePage, setActivePage }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const pages = [
    { id: 'dashboard', label: 'Home', icon: Home },
    { id: 'timetable', label: 'Timetable', icon: Calendar },
    { id: 'assignments', label: 'Assignments', icon: BookOpen },
    { id: 'exams', label: 'Exams', icon: GraduationCap },
    { id: 'attendance', label: 'Attendance', icon: Users },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <>
      {/* Mobile Top Header */}
      <header className="mobile-header">
        <h1 className="mobile-header-title">STIME</h1>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="mobile-menu-btn"
          aria-label="Toggle Navigation Menu"
        >
          {sidebarOpen ? '✕' : '☰'}
        </button>
      </header>

      {/* Desktop / Drawer Sidebar */}
      <div className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <h1 className="sidebar-title">STIME</h1>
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

      {/* Mobile Bottom Navigation Bar */}
      <nav className="bottom-nav">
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
              className={`bottom-nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={20} />
              <span>{page.label}</span>
            </button>
          );
        })}
      </nav>

      {sidebarOpen && (
        <div className="overlay" onClick={() => setSidebarOpen(false)} />
      )}
    </>
  );
};