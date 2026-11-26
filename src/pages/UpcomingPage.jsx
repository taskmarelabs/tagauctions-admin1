import { useEffect, useState } from 'react';
import { Play, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { apiRequest } from '../api';

export default function UpcomingPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    category: 'mobiles',
    mrp: '',
    start_price: '10',
    starts_at: '',
    images: '',
  });

  async function load() {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/admin/upcoming');
      setItems(Array.isArray(data) ? data : data.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    try {
      await apiRequest('/admin/upcoming', {
        method: 'POST',
        body: {
          title: form.title.trim(),
          category: form.category.trim(),
          mrp: Number(form.mrp),
          start_price: Number(form.start_price || 10),
          starts_at: new Date(form.starts_at).toISOString(),
          images: form.images
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        },
      });
      setModalOpen(false);
      setForm({ title: '', category: 'mobiles', mrp: '', start_price: '10', starts_at: '', images: '' });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function goLive(id) {
    try {
      await apiRequest(`/admin/upcoming/${id}/go-live`, { method: 'POST' });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(id) {
    if (!confirm('Delete this upcoming auction?')) return;
    try {
      await apiRequest(`/admin/upcoming/${id}`, { method: 'DELETE' });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-title">Upcoming Auctions</h1>
          <p className="page-sub">Schedule auctions and launch them live</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn" onClick={load}>
            <RefreshCw size={14} /> Refresh
          </button>
          <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
            <Plus size={14} /> Schedule Auction
          </button>
        </div>
      </div>

      {error && <div className="alert-err">{error}</div>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Category</th>
              <th>MRP</th>
              <th>Starts At</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} style={{ color: 'var(--muted)' }}>Loading...</td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ color: 'var(--muted)' }}>No upcoming auctions.</td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      {item.images?.[0] ? (
                        <img className="thumb" src={item.images[0]} alt="" />
                      ) : (
                        <div className="thumb" />
                      )}
                      <strong>{item.title}</strong>
                    </div>
                  </td>
                  <td>{item.category}</td>
                  <td>₹{item.mrp}</td>
                  <td>{item.starts_at ? new Date(item.starts_at).toLocaleString() : '—'}</td>
                  <td>
                    {item.is_converted ? (
                      <span className="badge success">Live</span>
                    ) : (
                      <span className="badge warn">Scheduled</span>
                    )}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {!item.is_converted && (
                        <button className="btn btn-sm btn-primary" onClick={() => goLive(item.id)}>
                          <Play size={12} /> Go Live
                        </button>
                      )}
                      <button className="btn btn-sm btn-danger" onClick={() => remove(item.id)}>
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={handleCreate}>
            <h2 style={{ marginTop: 0 }}>Schedule Upcoming Auction</h2>
            <div className="form-grid" style={{ marginBottom: 12 }}>
              <div className="field">
                <label>Title</label>
                <input
                  className="input"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Category</label>
                <input
                  className="input"
                  required
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                />
              </div>
              <div className="field">
                <label>MRP (₹)</label>
                <input
                  className="input"
                  type="number"
                  required
                  value={form.mrp}
                  onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Starts At</label>
                <input
                  className="input"
                  type="datetime-local"
                  required
                  value={form.starts_at}
                  onChange={(e) => setForm({ ...form, starts_at: e.target.value })}
                />
              </div>
            </div>
            <div className="field" style={{ marginBottom: 16 }}>
              <label>Image URLs (comma-separated)</label>
              <input
                className="input"
                value={form.images}
                onChange={(e) => setForm({ ...form, images: e.target.value })}
                placeholder="https://..."
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Schedule
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
