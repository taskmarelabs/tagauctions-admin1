import { useEffect, useState } from 'react';
import { RefreshCw, Search } from 'lucide-react';
import { apiRequest } from '../api';

const STATUSES = ['claimed', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function OrdersPage() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load(search = q, status = statusFilter) {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('q', search.trim());
      if (status !== 'all') params.set('status', status);
      const data = await apiRequest(`/admin/orders?${params.toString()}`);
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

  async function updateStatus(orderId, status) {
    try {
      await apiRequest(`/admin/orders/${orderId}/status`, {
        method: 'PUT',
        body: { status },
      });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-title">Orders</h1>
          <p className="page-sub">Search by order ID, user name, email, phone, or tracking ID</p>
        </div>
        <button className="btn" onClick={() => load()}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {error && <div className="alert-err">{error}</div>}

      <div className="card" style={{ marginBottom: 16, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 220, display: 'flex', gap: 8 }}>
          <input
            className="input"
            placeholder="Search order ID, user name, email, phone..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && load(e.target.value, statusFilter)}
          />
          <button className="btn btn-primary" onClick={() => load(q, statusFilter)}>
            <Search size={14} /> Search
          </button>
        </div>
        <select
          className="select"
          style={{ width: 170 }}
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            load(q, e.target.value);
          }}
        >
          <option value="all">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Item</th>
              <th>Customer</th>
              <th>Total</th>
              <th>Status</th>
              <th>Update</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} style={{ color: 'var(--muted)' }}>Loading orders...</td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan={6} style={{ color: 'var(--muted)' }}>No orders found.</td></tr>
            ) : (
              items.map((o) => (
                <tr key={o.id || o.order_id}>
                  <td><strong>{o.order_id}</strong></td>
                  <td>{o.title}</td>
                  <td>
                    <div>{o.user_name || o.address?.name || '—'}</div>
                    <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                      {o.user_email || o.user_phone || ''}
                    </div>
                  </td>
                  <td>₹{o.total_payable ?? o.winning_bid ?? 0}</td>
                  <td><span className="badge">{o.status}</span></td>
                  <td>
                    <select
                      className="select"
                      style={{ width: 140 }}
                      value={o.status}
                      onChange={(e) => updateStatus(o.order_id || o.id, e.target.value)}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
