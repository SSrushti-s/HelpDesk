import { useState } from 'react';
import { api } from '../api.js';

export default function Login({ onLogin }) {
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');

    try {
      const body = Object.fromEntries(new FormData(e.target));
      onLogin(
        await api(`/auth/${isNew ? 'register' : 'login'}`, {
          method: 'POST',
          body
        })
      );
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="brand-badge">H</div>
          <h1>{isNew ? 'Create account' : 'Sign in to Help Desk'}</h1>
          <p>Manage and track support tickets in one workspace.</p>
        </div>

        <form onSubmit={submit} className="stack-form">
          {isNew && (
            <label>
              Name
              <input name="name" placeholder="Your full name" required />
            </label>
          )}

          <label>
            Email
            <input name="email" type="email" placeholder="you@company.com" required />
          </label>

          <label>
            Password
            <input
              name="password"
              type="password"
              placeholder="Minimum 8 characters"
              minLength={8}
              required
            />
          </label>

          <button type="submit" className="btn-primary btn-block" disabled={busy}>
            {busy ? 'Please wait…' : 'Continue'}
          </button>
        </form>

        {error && <p className="error-banner">{error}</p>}

        <button className="auth-switch" onClick={() => setIsNew(!isNew)}>
          {isNew ? 'I already have an account' : 'Create an account'}
        </button>
      </div>
    </div>
  );
}