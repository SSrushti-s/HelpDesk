import { useState } from 'react';
import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Tickets from './pages/Tickets.jsx';
import Ticket from './pages/Ticket.jsx';

export function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || '?';
}

export default function App() {
  const [user, setUser] = useState(() => {
  try {
    const storedUser = localStorage.getItem('user');

    if (!storedUser || storedUser === 'undefined') {
      return null;
    }

    return JSON.parse(storedUser);
  } catch {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    return null;
  }
});
  const location = useLocation();

  function login({ token, user }) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setUser(user);
  }

  function logout() {
    localStorage.clear();
    setUser(null);
  }

  if (!user) return <Login onLogin={login} />;

  const isTicketDetail = location.pathname.startsWith('/tickets/');

  return (
    <div className="app-shell">
      {/* Slim Far-Left Icon Rail */}
      <aside className="icon-rail">
        <Link to="/" className="brand-badge" title="Help Desk">
          H
        </Link>
        <nav className="rail-icons">
          <Link to="/" className="rail-btn active" title="Tickets">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <line x1="7" y1="9" x2="17" y2="9" />
              <line x1="7" y1="13" x2="13" y2="13" />
            </svg>
          </Link>
          <button className="rail-btn" onClick={logout} title="Log out" style={{ marginTop: 'auto' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </button>
        </nav>
      </aside>

      {/* Main Content Area */}
      <div className="app-main-area">
        <header className="topbar">
          <div className="breadcrumbs">
            <span className="breadcrumb-muted">Workspace</span>
            <span className="breadcrumb-sep">›</span>
            <Link to="/" className={isTicketDetail ? 'breadcrumb-muted' : 'breadcrumb-current'}>
              Tickets
            </Link>
            {isTicketDetail && (
              <>
                <span className="breadcrumb-sep">›</span>
                <span className="breadcrumb-current">Detail</span>
              </>
            )}
          </div>

          <div className="topbar-right">
            <div className="user-pill">
              <span className="avatar-circle">{getInitials(user.name)}</span>
              <span className="user-meta">
                <strong>{user.name}</strong>
                <small>{user.role}</small>
              </span>
            </div>
            <button className="btn-secondary btn-sm" onClick={logout}>
              Log out
            </button>
          </div>
        </header>

        <div className="page-body">
          <Routes>
            <Route path="/" element={<Tickets user={user} />} />
            <Route path="/tickets/:id" element={<Ticket user={user} />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}