import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { getInitials } from '../utils.js';

const NEXT = {
  Open: ['In Progress'],
  'In Progress': ['Open', 'Resolved'],
  Resolved: ['In Progress']
};

export default function Ticket({ user }) {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  
  const load = useCallback(
    () =>
      api(`/tickets/${id}`)
        .then(setData)
        .catch((e) => setError(e.message)),
    [id]
  );

  useEffect(() => {
    load();
  }, [load]);

  async function send(path, method, body) {
    setError('');
    try {
      await api(`/tickets/${id}/${path}`, { method, body });
      await load();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    }
  }

  async function comment(e) {
    e.preventDefault();
    const form = e.target;
    if (await send('comments', 'POST', { body: form.body.value })) {
      form.reset();
    }
  }

  if (!data) {
    return (
      <div className="detail-wrapper">
        <p className={error ? 'error-banner' : 'empty-state'}>
          {error || 'Loading ticket…'}
        </p>
      </div>
    );
  }

  const { ticket, comments } = data;
  const shortId = `#-${String(ticket._id || '').slice(-4).toUpperCase()}`;

  return (
    <div className="detail-wrapper">
      <Link to="/" className="back-link">
        ← Back to Tickets
      </Link>

      <div className="detail-card">
        <div className="detail-header">
          <div>
            <div className="detail-badges">
              <span className="ticket-id">{shortId}</span>
              <span className={`status-pill status-${ticket.status.toLowerCase().replace(' ', '-')}`}>
                {ticket.status}
              </span>
              <span className="cat-pill">{ticket.category}</span>
              <span className={`prio-badge prio-${ticket.priority.toLowerCase()}`}>
                {ticket.priority}
              </span>
            </div>
            <h1 className="detail-title">{ticket.title}</h1>
          </div>

          <div className="assignee-box">
            <span className="assignee-label">Assigned to</span>
            <span className="assignee-value">
              {ticket.assignedTo?.name ?? 'Unassigned'}
            </span>
          </div>
        </div>

        <p className="detail-description">{ticket.description}</p>

        {user.role === 'agent' && (
          <div className="agent-actions">
            <button className="btn-secondary btn-sm" onClick={() => send('assign', 'PATCH')}>
              Assign to me
            </button>
            {NEXT[ticket.status]?.map((status) => (
              <button
                key={status}
                className="btn-primary btn-sm"
                onClick={() => send('status', 'PATCH', { status })}
              >
                Move to {status}
              </button>
            ))}
          </div>
        )}

        {error && <p className="error-banner">{error}</p>}
      </div>

      <section className="comments-section">
        <h2>Comments ({comments.length})</h2>

        <div className="comments-list">
          {comments.map((c) => (
            <article key={c._id} className="comment-card">
              <div className="comment-header">
                <span className="avatar-xs">{getInitials(c.author?.name)}</span>
                <strong>{c.author?.name}</strong>
              </div>
              <p>{c.body}</p>
            </article>
          ))}
        </div>

        <form onSubmit={comment} className="comment-form">
          <textarea
            name="body"
            placeholder="Write a reply or update…"
            rows={3}
            maxLength={1000}
            required
          />
          <div>
            <button type="submit" className="btn-primary">
              Add Comment
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}