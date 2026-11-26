import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { apiRequest } from '../api';

export default function AuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/admin/audit-logs');
      setLogs(Array.isArray(data) ? data : data.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-title">Audit Logs</h1>
          <p className="page-sub">Recent admin actions</p>
        </div>
        <button className="btn" onClick={load}><RefreshCw size={14} /> Refresh</button>
      </div>

      {error && <div className="alert-err">{error}</div>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Time</th>
              <th>Admin</th>
              <th>Action</th>
              <th>Entity</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={4} style={{ color: 'var(--muted)' }}>Loading...</td></tr>
            ) : logs.length === 0 ? (
              <tr><td colSpan={4} style={{ color: 'var(--muted)' }}>No audit logs.</td></tr>
            ) : (
              logs.map((l) => (
                <tr key={l.id || l._id}>
                  <td>{l.createdAt ? new Date(l.createdAt).toLocaleString() : '—'}</td>
                  <td>{l.admin_email || l.admin_name || '—'}</td>
                  <td><span className="badge">{l.action}</span></td>
                  <td>{l.entity} {l.entity_id ? `(${l.entity_id})` : ''}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
