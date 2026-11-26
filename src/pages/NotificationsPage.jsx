import { useEffect, useState } from 'react';
import { RefreshCw, Send } from 'lucide-react';
import { apiRequest } from '../api';

export default function NotificationsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({
    title: '',
    message: '',
    type: 'promo',
    target_route: '/',
    audience_type: 'everyone',
    target_identifier: '',
  });

  async function load() {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/admin/notifications');
      setItems(data.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSend(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    const payload = {
      title: form.title.trim(),
      message: form.message.trim(),
      type: form.type,
      target_route: form.target_route.trim() || '/',
      audience_type: form.audience_type,
    };

    if (form.audience_type === 'single_user') {
      const idVal = form.target_identifier.trim();
      if (idVal.includes('@')) {
        payload.segment_config = { email: idVal };
      } else if (/^\+?\d{7,15}$/.test(idVal)) {
        payload.segment_config = { phone: idVal };
      } else {
        payload.segment_config = { user_id: idVal };
      }
    }

    try {
      await apiRequest('/admin/notifications/send', { method: 'POST', body: payload });
      setSuccess('Notification sent successfully.');
      setForm({ ...form, title: '', message: '', target_identifier: '' });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="page-sub">Broadcast or target single users by user_id, email, or phone</p>
        </div>
        <button className="btn" onClick={load}><RefreshCw size={14} /> Refresh</button>
      </div>

      {error && <div className="alert-err">{error}</div>}
      {success && (
        <div className="card" style={{ borderColor: 'rgba(34,197,94,0.4)', color: '#86efac', marginBottom: 14 }}>
          {success}
        </div>
      )}

      <form className="card" style={{ marginBottom: 20 }} onSubmit={handleSend}>
        <strong style={{ display: 'block', marginBottom: 12 }}>Send Notification</strong>
        <div className="form-grid" style={{ marginBottom: 12 }}>
          <div className="field">
            <label>Title</label>
            <input className="input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="field">
            <label>Type</label>
            <select className="select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="promo">promo</option>
              <option value="auction">auction</option>
              <option value="outbid">outbid</option>
              <option value="winner">winner</option>
              <option value="wallet">wallet</option>
              <option value="order">order</option>
            </select>
          </div>
          <div className="field">
            <label>Audience</label>
            <select className="select" value={form.audience_type} onChange={(e) => setForm({ ...form, audience_type: e.target.value })}>
              <option value="everyone">Everyone</option>
              <option value="single_user">Single User (user_id / email / phone)</option>
            </select>
          </div>
          {form.audience_type === 'single_user' && (
            <div className="field">
              <label>User ID / Email / Phone</label>
              <input
                className="input"
                required
                placeholder="user@example.com or 9876543210 or userId"
                value={form.target_identifier}
                onChange={(e) => setForm({ ...form, target_identifier: e.target.value })}
              />
            </div>
          )}
          <div className="field">
            <label>Target Route</label>
            <input className="input" value={form.target_route} onChange={(e) => setForm({ ...form, target_route: e.target.value })} />
          </div>
        </div>
        <div className="field" style={{ marginBottom: 12 }}>
          <label>Message</label>
          <textarea className="textarea" rows={2} required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
        </div>
        <button type="submit" className="btn btn-primary">
          <Send size={14} /> Send Notification
        </button>
      </form>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Message</th>
              <th>Type</th>
              <th>Status</th>
              <th>Sent At</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} style={{ color: 'var(--muted)' }}>Loading...</td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan={5} style={{ color: 'var(--muted)' }}>No notifications.</td></tr>
            ) : (
              items.map((n) => (
                <tr key={n.id}>
                  <td><strong>{n.title}</strong></td>
                  <td style={{ maxWidth: 320 }}>{n.message}</td>
                  <td><span className="badge">{n.type}</span></td>
                  <td><span className="badge success">{n.status || 'sent'}</span></td>
                  <td>{n.sent_at ? new Date(n.sent_at).toLocaleString() : '—'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
