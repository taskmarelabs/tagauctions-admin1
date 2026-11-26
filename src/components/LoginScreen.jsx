import { useState } from 'react';
import { Gavel } from 'lucide-react';
import { apiRequest, setStoredTokens } from '../api';

export default function LoginScreen({ onSuccess }) {
  const [email, setEmail] = useState('admin@tagauctions.com');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiRequest('/admin/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      setStoredTokens(data.token, data.refresh_token);
      onSuccess(data.admin);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: 20,
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="card"
        style={{ width: '100%', maxWidth: 400, padding: 28 }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
          <div className="brand-badge">
            <Gavel size={18} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 18 }}>TAG Auctions</div>
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>Admin Console</div>
          </div>
        </div>

        {error && <div className="alert-err">{error}</div>}

        <div className="field" style={{ marginBottom: 14 }}>
          <label>Admin Email</label>
          <input
            className="input"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@tagauctions.com"
          />
        </div>

        <div className="field" style={{ marginBottom: 18 }}>
          <label>Password</label>
          <input
            className="input"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter admin password"
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading}
          style={{ width: '100%', justifyContent: 'center', padding: '10px 14px' }}
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>
    </div>
  );
}
