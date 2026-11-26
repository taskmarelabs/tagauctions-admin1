import { useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { apiRequest } from '../api';

export default function SettingsPage({ admin }) {
  const [settings, setSettings] = useState(null);
  const [error, setError] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const data = await apiRequest('/admin/settings');
        setSettings(data);
      } catch (err) {
        setError(err.message);
      }
    }
    load();
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    setSavedMsg('');
    try {
      const updated = await apiRequest('/admin/settings', {
        method: 'PUT',
        body: {
          app_name: settings.app_name,
          bid_window_seconds: Number(settings.bid_window_seconds),
          bid_credit_cost_per_bid: Number(settings.bid_credit_cost_per_bid),
          shipping_fee: Number(settings.shipping_fee),
          maintenance_mode: Boolean(settings.maintenance_mode),
          categories: settings.categories,
        },
      });
      setSettings(updated);
      setSavedMsg('Settings saved.');
    } catch (err) {
      setError(err.message);
    }
  }

  function updateCategory(idx, key, val) {
    const next = [...(settings.categories || [])];
    next[idx] = { ...next[idx], [key]: val };
    setSettings({ ...settings, categories: next });
  }

  function addCategory() {
    setSettings({
      ...settings,
      categories: [...(settings.categories || []), { name: '', label: '', icon: 'category' }],
    });
  }

  function removeCategory(idx) {
    const next = [...(settings.categories || [])];
    next.splice(idx, 1);
    setSettings({ ...settings, categories: next });
  }

  if (!settings) return <div className="card">Loading settings...</div>;

  const isSuperAdmin = admin?.role === 'super_admin';

  return (
    <form onSubmit={handleSave}>
      <div className="page-head">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-sub">App configuration and category objects ({'{ name, label, icon }'})</p>
        </div>
        {isSuperAdmin && (
          <button type="submit" className="btn btn-primary">
            <Save size={14} /> Save Settings
          </button>
        )}
      </div>

      {error && <div className="alert-err">{error}</div>}
      {savedMsg && (
        <div className="card" style={{ borderColor: 'rgba(34,197,94,0.4)', color: '#86efac', marginBottom: 14 }}>
          {savedMsg}
        </div>
      )}

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="form-grid">
          <div className="field">
            <label>App Name</label>
            <input
              className="input"
              value={settings.app_name || ''}
              onChange={(e) => setSettings({ ...settings, app_name: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Bid Window (seconds)</label>
            <input
              className="input"
              type="number"
              value={settings.bid_window_seconds ?? 10}
              onChange={(e) => setSettings({ ...settings, bid_window_seconds: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Credit Cost Per Bid</label>
            <input
              className="input"
              type="number"
              value={settings.bid_credit_cost_per_bid ?? 1}
              onChange={(e) => setSettings({ ...settings, bid_credit_cost_per_bid: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Shipping Fee (₹)</label>
            <input
              className="input"
              type="number"
              value={settings.shipping_fee ?? 0}
              onChange={(e) => setSettings({ ...settings, shipping_fee: e.target.value })}
            />
          </div>
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 14 }}>
          <input
            type="checkbox"
            checked={Boolean(settings.maintenance_mode)}
            onChange={(e) => setSettings({ ...settings, maintenance_mode: e.target.checked })}
          />
          <span>Maintenance Mode</span>
        </label>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
          <strong>Categories</strong>
          <button type="button" className="btn btn-sm" onClick={addCategory}>
            <Plus size={13} /> Add Category
          </button>
        </div>
        {(settings.categories || []).map((cat, idx) => (
          <div
            key={idx}
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr auto',
              gap: 8,
              marginBottom: 8,
            }}
          >
            <input
              className="input"
              placeholder="name (slug)"
              value={cat.name || ''}
              onChange={(e) => updateCategory(idx, 'name', e.target.value)}
            />
            <input
              className="input"
              placeholder="label"
              value={cat.label || ''}
              onChange={(e) => updateCategory(idx, 'label', e.target.value)}
            />
            <input
              className="input"
              placeholder="icon"
              value={cat.icon || ''}
              onChange={(e) => updateCategory(idx, 'icon', e.target.value)}
            />
            <button type="button" className="btn btn-sm btn-danger" onClick={() => removeCategory(idx)}>
              <Trash2 size={13} />
            </button>
          </div>
        ))}
      </div>
    </form>
  );
}
