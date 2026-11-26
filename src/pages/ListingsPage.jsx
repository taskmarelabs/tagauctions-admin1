import { useEffect, useState } from 'react';
import { Copy, Flame, Plus, RefreshCw, Trash2, Upload } from 'lucide-react';
import { apiRequest, uploadImageFile } from '../api';

const EMPTY_FORM = {
  title: '',
  category: 'mobiles',
  mrp: '',
  start_price: '10',
  is_hot: false,
  images: '',
};

export default function ListingsPage() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [data, settings] = await Promise.all([
        apiRequest('/admin/listings'),
        apiRequest('/admin/settings'),
      ]);
      setItems(Array.isArray(data) ? data : data.items || []);
      setCategories(settings?.categories || []);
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
    setForm({
      ...EMPTY_FORM,
      category: categories[0]?.name || 'mobiles',
    });
    setModalOpen(true);
  }

  function openEdit(item) {
    setEditing(item);
    setForm({
      title: item.title || '',
      category: item.category || 'mobiles',
      mrp: String(item.mrp ?? ''),
      start_price: String(item.start_price ?? 10),
      is_hot: Boolean(item.is_hot),
      images: (item.images || []).join(', '),
    });
    setModalOpen(true);
  }

  async function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadImageFile(file);
      const url = res.url;
      setForm((prev) => ({
        ...prev,
        images: prev.images ? `${prev.images}, ${url}` : url,
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    const payload = {
      title: form.title.trim(),
      category: form.category,
      mrp: Number(form.mrp),
      start_price: Number(form.start_price || 10),
      is_hot: form.is_hot,
      images: form.images
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    try {
      if (editing) {
        await apiRequest(`/admin/listings/${editing.id}`, {
          method: 'PUT',
          body: payload,
        });
      } else {
        await apiRequest('/admin/listings', {
          method: 'POST',
          body: payload,
        });
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function runAction(path, method = 'POST') {
    try {
      await apiRequest(path, { method });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-title">Listings</h1>
          <p className="page-sub">Manage live, waiting, and ended auctions (/api/admin/listings)</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn" onClick={load}>
            <RefreshCw size={14} /> Refresh
          </button>
          <button className="btn btn-primary" onClick={openCreate}>
            <Plus size={14} /> New Listing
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
              <th>MRP / Bid</th>
              <th>Bids</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} style={{ color: 'var(--muted)' }}>Loading listings...</td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ color: 'var(--muted)' }}>No listings found.</td>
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
                      <div>
                        <div style={{ fontWeight: 700 }}>{item.title}</div>
                        {item.winner_name && (
                          <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                            Winner: {item.winner_name}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>{item.category}</td>
                  <td>
                    <div>₹{item.mrp}</div>
                    <div style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 700 }}>
                      Bid: ₹{item.current_bid}
                    </div>
                  </td>
                  <td>{item.bid_count}</td>
                  <td>
                    {item.status === 'cancelled' ? (
                      <span className="badge danger">Cancelled</span>
                    ) : item.is_ended ? (
                      <span className="badge">Ended</span>
                    ) : (
                      <span className="badge success">Active</span>
                    )}
                    {item.is_hot && (
                      <span className="badge warn" style={{ marginLeft: 6 }}>HOT</span>
                    )}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button className="btn btn-sm" onClick={() => openEdit(item)}>
                        Edit
                      </button>
                      <button
                        className="btn btn-sm"
                        title="Toggle Hot"
                        onClick={() => runAction(`/admin/listings/${item.id}/toggle-hot`)}
                      >
                        <Flame size={13} />
                      </button>
                      <button
                        className="btn btn-sm"
                        title="Duplicate"
                        onClick={() => runAction(`/admin/listings/${item.id}/duplicate`)}
                      >
                        <Copy size={13} />
                      </button>
                      {!item.is_ended && (
                        <>
                          <button
                            className="btn btn-sm"
                            onClick={() => runAction(`/admin/listings/${item.id}/force-end`)}
                          >
                            End
                          </button>
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => runAction(`/admin/listings/${item.id}/cancel`)}
                          >
                            Cancel
                          </button>
                        </>
                      )}
                      <button
                        className="btn btn-sm btn-danger"
                        title="Delete"
                        onClick={() => {
                          if (confirm(`Delete "${item.title}"?`)) {
                            runAction(`/admin/listings/${item.id}`, 'DELETE');
                          }
                        }}
                      >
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
          <form
            className="modal"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSave}
          >
            <h2 style={{ marginTop: 0 }}>{editing ? 'Edit Listing' : 'Create Listing'}</h2>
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
                <select
                  className="select"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {categories.length === 0 ? (
                    <option value="mobiles">mobiles</option>
                  ) : (
                    categories.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.label} ({c.name})
                      </option>
                    ))
                  )}
                </select>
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
                <label>Start Price (₹)</label>
                <input
                  className="input"
                  type="number"
                  value={form.start_price}
                  onChange={(e) => setForm({ ...form, start_price: e.target.value })}
                />
              </div>
            </div>

            <div className="field" style={{ marginBottom: 12 }}>
              <label>Image URLs (comma-separated) or Upload</label>
              <input
                className="input"
                value={form.images}
                onChange={(e) => setForm({ ...form, images: e.target.value })}
                placeholder="https://..."
              />
              <label className="btn btn-sm" style={{ width: 'fit-content', marginTop: 4 }}>
                <Upload size={13} /> {uploading ? 'Uploading...' : 'Upload Image'}
                <input type="file" accept="image/*" hidden onChange={handleUpload} />
              </label>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <input
                type="checkbox"
                checked={form.is_hot}
                onChange={(e) => setForm({ ...form, is_hot: e.target.checked })}
              />
              <span>Mark as Hot Auction</span>
            </label>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editing ? 'Save Changes' : 'Create Listing'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
