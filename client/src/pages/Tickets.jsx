import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { getInitials } from '../App.jsx';

const CATEGORIES = ['Hardware', 'Software', 'Network', 'Access', 'Other'];
const STATUSES = ['Open', 'In Progress', 'Resolved'];
const PRIORITIES = ['High', 'Medium', 'Low'];

const PRIORITY_META = {
  High: { icon: '↑', className: 'prio-high' },
  Medium: { icon: '—', className: 'prio-medium' },
  Low: { icon: '↓', className: 'prio-low' }
};

export default function Tickets({ user }) {
  const [filters, setFilters] = useState({
    q: '',
    status: '',
    priority: '',
    category: '',
    page: 1
  });

  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [showNewModal, setShowNewModal] = useState(false);
  const [busyCreate, setBusyCreate] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let ignore = false;

    const params = new URLSearchParams({
      status: filters.status,
      priority: filters.priority,
      page: filters.page
    });

    api('/tickets?' + params)
      .then((d) => {
        if (!ignore) {
          setData(d);
          setError('');
        }
      })
      .catch((e) => {
        if (!ignore) setError(e.message);
      });

    return () => {
      ignore = true;
    };
  }, [filters.status, filters.priority, filters.page]);

  const setFilter = (key, value) =>
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));

  const change = (key) => (e) => setFilter(key, e.target.value);

  async function create(e) {
    e.preventDefault();
    setBusyCreate(true);
    setError('');

    try {
      const body = Object.fromEntries(new FormData(e.target));
      const ticket = await api('/tickets', { method: 'POST', body });
      setShowNewModal(false);
      navigate(`/tickets/${ticket._id}`);
    } catch (err) {
      setError(err.message);
      setBusyCreate(false);
    }
  }

  const allItems = data?.items ?? [];

  const items = allItems.filter((t) => {
    if (filters.category && t.category !== filters.category) {
      return false;
    }

    const term = filters.q.trim().toLowerCase();
    if (term) {
      const matchesTitle = (t.title || '').toLowerCase().includes(term);
      const matchesDesc = (t.description || '').toLowerCase().includes(term);
      const matchesCat = (t.category || '').toLowerCase().includes(term);
      const matchesId = String(t._id || '').toLowerCase().includes(term);
      if (!matchesTitle && !matchesDesc && !matchesCat && !matchesId) {
        return false;
      }
    }

    return true;
  });

  const counts = {
    total: data?.total ?? items.length,
    Open: items.filter((t) => t.status === 'Open').length,
    'In Progress': items.filter((t) => t.status === 'In Progress').length,
    Resolved: items.filter((t) => t.status === 'Resolved').length
  };

  const isFiltering = Boolean(
    filters.q.trim() || filters.status || filters.priority || filters.category
  );

  return (
    <div className="tickets-layout">
      {/* Secondary Left Navigation Sidebar */}
      <aside className="sub-sidebar">
        <div className="sidebar-group">
          <div className="sidebar-label">VIEWS</div>
          <button
            className={`sidebar-item ${!filters.status && !filters.priority && !filters.category ? 'active' : ''
              }`}
            onClick={() =>
              setFilters({ q: '', status: '', priority: '', category: '', page: 1 })
            }
          >
            <span>All Tickets</span>
            <span className="count-pill">{counts.total}</span>
          </button>
          <button
            className={`sidebar-item ${filters.status === 'Open' ? 'active' : ''}`}
            onClick={() => setFilter('status', 'Open')}
          >
            <span>Open</span>
            <span className="count-pill">{counts.Open}</span>
          </button>
          <button
            className={`sidebar-item ${filters.status === 'In Progress' ? 'active' : ''}`}
            onClick={() => setFilter('status', 'In Progress')}
          >
            <span>In Progress</span>
            <span className="count-pill">{counts['In Progress']}</span>
          </button>
          <button
            className={`sidebar-item ${filters.status === 'Resolved' ? 'active' : ''}`}
            onClick={() => setFilter('status', 'Resolved')}
          >
            <span>Resolved</span>
            <span className="count-pill">{counts.Resolved}</span>
          </button>
        </div>

        <div className="sidebar-group">
          <div className="sidebar-label">CATEGORIES</div>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={`sidebar-item ${filters.category === cat ? 'active' : ''}`}
              onClick={() =>
                setFilter('category', filters.category === cat ? '' : cat)
              }
            >
              <span>{cat}</span>
            </button>
          ))}
        </div>

        <div className="sidebar-group">
          <div className="sidebar-label">PRIORITY</div>
          {PRIORITIES.map((p) => (
            <button
              key={p}
              className={`sidebar-item ${filters.priority === p ? 'active' : ''}`}
              onClick={() => setFilter('priority', filters.priority === p ? '' : p)}
            >
              <span className={PRIORITY_META[p].className}>
                {PRIORITY_META[p].icon} {p}
              </span>
            </button>
          ))}
        </div>
      </aside>

      {/* Main Board Content */}
      <main className="board-content">
        <div className="board-header">
          <h1 className="page-title">Tickets</h1>
          <div className="header-actions">
            {user.role === 'requester' && (
              <button
                className="btn-primary"
                onClick={() => setShowNewModal(true)}
              >
                + New Ticket
              </button>
            )}
          </div>
        </div>

        {/* 4 KPI Summary Cards */}
        <section className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-label">TOTAL TICKETS</div>
            <div className="kpi-value">{counts.total}</div>
            <div className="kpi-sub">Current workspace view</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">OPEN</div>
            <div className="kpi-value">{counts.Open}</div>
            <div className="kpi-sub kpi-open">Awaiting action</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">IN PROGRESS</div>
            <div className="kpi-value">{counts['In Progress']}</div>
            <div className="kpi-sub kpi-progress">Actively worked</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">RESOLVED</div>
            <div className="kpi-value">{counts.Resolved}</div>
            <div className="kpi-sub kpi-resolved">Completed</div>
          </div>
        </section>

        {/* Search & Filter Toolbar */}
        <div className="toolbar">
          <input
            className="search-input"
            placeholder="Search tickets by title..."
            value={filters.q}
            onChange={change('q')}
          />

          <div className="toolbar-filters">
            <select className="filter-select" value={filters.status} onChange={change('status')}>
              <option value="">All Statuses</option>
              {STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>

            <select className="filter-select" value={filters.priority} onChange={change('priority')}>
              <option value="">All Priorities</option>
              {PRIORITIES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </div>
        </div>

        {error && <p className="error-banner">{error}</p>}
        {!data && !error && <p className="empty-state">Loading tickets…</p>}

        {/* Kanban Board (default) OR Filtered Grid (when searching/filtering) */}
        {data && (
          isFiltering ? (
            <div className="filtered-results">
              {items.length === 0 ? (
                <div className="empty-col">No tickets match your search or filter.</div>
              ) : (
                <div className="filtered-grid">
                  {items.map((t) => {
                    const prio = PRIORITY_META[t.priority] || PRIORITY_META.Medium;
                    const shortId = `#-${String(t._id || '').slice(-4).toUpperCase()}`;
                    return (
                      <Link
                        to={`/tickets/${t._id}`}
                        key={t._id}
                        className="ticket-card"
                      >
                        <div className="card-top">
                          <span className={`prio-badge ${prio.className}`}>
                            {prio.icon} {t.priority}
                          </span>
                          <span className="ticket-id">{shortId}</span>
                        </div>

                        <h3 className="card-title">{t.title}</h3>

                        <div className="card-footer">
                          <div className="card-author">
                            <span className="avatar-xs">
                              {getInitials(t.createdBy?.name)}
                            </span>
                            <span>{t.createdBy?.name || 'Unknown'}</span>
                          </div>
                          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                            <span className={`status-pill status-${t.status.toLowerCase().replace(' ', '-')}`}>
                              {t.status}
                            </span>
                            <span className="cat-pill">{t.category}</span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="kanban-board cols-3">
              {STATUSES.map((status) => {
                const colTickets = items.filter((t) => t.status === status);
                return (
                  <div className="kanban-col" key={status}>
                    <div className="kanban-col-header">
                      <span className="col-title">
                        <span className={`status-dot dot-${status.toLowerCase().replace(' ', '-')}`} />
                        {status}
                      </span>
                      <span className="col-count">{colTickets.length}</span>
                    </div>

                    <div className="kanban-cards">
                      {colTickets.length === 0 ? (
                        <div className="empty-col">No tickets</div>
                      ) : (
                        colTickets.map((t) => {
                          const prio = PRIORITY_META[t.priority] || PRIORITY_META.Medium;
                          const shortId = `#-${String(t._id || '').slice(-4).toUpperCase()}`;
                          return (
                            <Link
                              to={`/tickets/${t._id}`}
                              key={t._id}
                              className="ticket-card"
                            >
                              <div className="card-top">
                                <span className={`prio-badge ${prio.className}`}>
                                  {prio.icon} {t.priority}
                                </span>
                                <span className="ticket-id">{shortId}</span>
                              </div>

                              <h3 className="card-title">{t.title}</h3>

                              <div className="card-footer">
                                <div className="card-author">
                                  <span className="avatar-xs">
                                    {getInitials(t.createdBy?.name)}
                                  </span>
                                  <span>{t.createdBy?.name || 'Unknown'}</span>
                                </div>
                                <span className="cat-pill">{t.category}</span>
                              </div>
                            </Link>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )
        )}

        {/* Pagination */}
        {data && data.pages > 1 && (
          <div className="pagination">
            <button
              className="btn-secondary btn-sm"
              disabled={filters.page <= 1}
              onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
            >
              Previous
            </button>
            <span className="page-info">
              Page {data.page} of {data.pages}
            </span>
            <button
              className="btn-secondary btn-sm"
              disabled={filters.page >= data.pages}
              onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
            >
              Next
            </button>
          </div>
        )}
      </main>

      {/* Create Ticket Modal */}
      {showNewModal && (
        <div className="modal-backdrop" onClick={() => setShowNewModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>New Ticket</h2>
              <button className="icon-close" onClick={() => setShowNewModal(false)}>
                ×
              </button>
            </div>
            <form onSubmit={create} className="stack-form">
              <label>
                Title
                <input name="title" placeholder="Brief summary of the issue" maxLength={120} required />
              </label>

              <label>
                Description
                <textarea name="description" placeholder="What happened?" rows={4} maxLength={2000} required />
              </label>

              <div className="form-row">
                <label>
                  Category
                  <select name="category">
                    {CATEGORIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Priority
                  <select name="priority" defaultValue="Medium">
                    {PRIORITIES.map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowNewModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={busyCreate}>
                  {busyCreate ? 'Creating…' : 'Create Ticket'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}