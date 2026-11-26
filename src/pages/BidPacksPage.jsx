import { useEffect, useState } from 'react';
import { Plus, RefreshCw, Trash2 } from 'lucide-react';
import { apiRequest } from '../api';

const EMPTY = { pack_id: '', name: '', bids: '', price: '', original_price: '' };

export default function BidPacksPage() {
  const [packs, setPacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/admin/bid-packs');
      setPacks(Array.isArray(data) ? data : data.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY);
    setModalOpen(true);
  }

  function openEdit(p) {
    setEditing(p);
    setForm({
      pack_id: p.pack_id || '',
      name: p.name || '',
      bids: String(p.bids ?? ''),
      price: String(p.price ?? ''),
      original_price: String(p.original_price ?? ''),
    });
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    const payload = {
      pack_id: form.pack_id.trim(),
      name: form.name.trim(),
      bids: Number(form.bids),
      price: Number(form.price),
      original_price: Number(form.original_price || form.price),
    };
    try {
      if (editing) {
        await apiRequest(`/admin/bid-packs/${editing.id}`, { method: 'PUT', body: payload });
      } else {
        await apiRequest('/admin/bid-packs', { method: 'POST', body: payload });
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(id) {
    if (!confirm('Delete this bid pack?')) return;
    try {
      await apiRequest(`/admin/bid-packs/${id}`, { method: 'DELETE' });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-title">Bid Packs</h1>
          <p className="page-sub">Manage purchasable bid credit packs</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn" onClick={load}><RefreshCw size={14} /> Refresh</button>
          <button className="btn btn-primary" onClick={openCreate}><Plus size={14} /> New Pack</button>
        </div>
      </div>

      {error && <div className="alert-err">{error}</div>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Pack ID</th>
              <th>Name</th>
              <th>Bids</th>
              <th>Price</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} style={{ color: 'var(--muted)' }}>Loading...</td></tr>
            ) : packs.length === 0 ? (
              <tr><td colSpan={5} style={{ color: 'var(--muted)' }}>No bid packs.</td></tr>
            ) : (
              packs.map((p) => (
                <tr key={p.id}>
                  <td><code>{p.pack_id}</code></td>
                  <td><strong>{p.name}</strong></td>
                  <td>{p.bids} bids</td>
                  <td>₹{p.price} <span style={{ color: 'var(--muted)', textDecoration: 'line-through' }}>₹{p.original_price}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-sm" onClick={() => openEdit(p)}>Edit</button>
                      <button className="btn btn-sm btn-danger" onClick={() => remove(p.id)}>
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
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSave}>
            <h2 style={{ marginTop: 0 }}>{editing ? 'Edit Bid Pack' : 'Create Bid Pack'}</h2>
            <div className="form-grid" style={{ marginBottom: 16 }}>
              <div className="field">
                <label>Pack ID</label>
                <input className="input" required value={form.pack_id} onChange={(e) => setForm({ ...form, pack_id: e.target.value })} />
              </div>
              <div className="field">
                <label>Name</label>
                <input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="field">
                <label>Bids</label>
                <input className="input" type="number" required value={form.bids} onChange={(e) => setForm({ ...form, bids: e.target.value })} />
              </div>
              <div className="field">
                <label>Price (₹)</label>
                <input className="input" type="number" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
              </div>
              <div className="field">
                <label>Original Price (₹)</label>
                <input className="input" type="number" value={form.original_price} onChange={(e) => setForm({ ...form, original_price: e.target.value })} />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn" onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">{editing ? 'Save' : 'Create'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
