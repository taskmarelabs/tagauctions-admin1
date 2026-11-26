import { useEffect, useState } from 'react';
import { apiRequest } from '../api';

export default function DashboardPage({ onNavigate }) {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const [listings, upcoming, orders, packs] = await Promise.all([
          apiRequest('/admin/listings'),
          apiRequest('/admin/upcoming'),
          apiRequest('/admin/orders?limit=10'),
          apiRequest('/admin/bid-packs'),
        ]);

        const listingItems = Array.isArray(listings) ? listings : listings.items || [];
        const upcomingItems = Array.isArray(upcoming) ? upcoming : upcoming.items || [];
        const orderItems = Array.isArray(orders) ? orders : orders.items || [];
        const orderTotal = orders.total ?? orderItems.length;
        const packItems = Array.isArray(packs) ? packs : packs.items || [];

        const liveCount = listingItems.filter(
          (l) => !l.is_ended && l.status !== 'ended' && l.status !== 'cancelled',
        ).length;

        setStats({
          listingsTotal: listingItems.length,
          liveCount,
          upcomingCount: upcomingItems.length,
          ordersTotal: orderTotal,
          packsCount: packItems.length,
          recentOrders: orderItems.slice(0, 5),
        });
      } catch (err) {
        setError(err.message);
      }
    }
    load();
  }, []);

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-sub">Overview of TAG Auctions live catalog and orders</p>
        </div>
      </div>

      {error && <div className="alert-err">{error}</div>}

      {!stats ? (
        <div className="card">Loading overview...</div>
      ) : (
        <>
          <div className="grid-cards">
            <div className="card" onClick={() => onNavigate('listings')} style={{ cursor: 'pointer' }}>
              <div className="stat-label">Total Listings</div>
              <div className="stat-value">{stats.listingsTotal}</div>
            </div>
            <div className="card" onClick={() => onNavigate('listings')} style={{ cursor: 'pointer' }}>
              <div className="stat-label">Live / Waiting Auctions</div>
              <div className="stat-value" style={{ color: 'var(--accent)' }}>
                {stats.liveCount}
              </div>
            </div>
            <div className="card" onClick={() => onNavigate('upcoming')} style={{ cursor: 'pointer' }}>
              <div className="stat-label">Upcoming Auctions</div>
              <div className="stat-value">{stats.upcomingCount}</div>
            </div>
            <div className="card" onClick={() => onNavigate('orders')} style={{ cursor: 'pointer' }}>
              <div className="stat-label">Total Orders</div>
              <div className="stat-value">{stats.ordersTotal}</div>
            </div>
            <div className="card" onClick={() => onNavigate('packs')} style={{ cursor: 'pointer' }}>
              <div className="stat-label">Bid Packs</div>
              <div className="stat-value">{stats.packsCount}</div>
            </div>
          </div>

          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <strong>Recent Orders</strong>
              <button className="btn btn-sm" onClick={() => onNavigate('orders')}>
                View all
              </button>
            </div>
            {stats.recentOrders.length === 0 ? (
              <div style={{ color: 'var(--muted)', fontSize: 13 }}>No orders yet.</div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Item</th>
                      <th>Customer</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recentOrders.map((o) => (
                      <tr key={o.id || o.order_id}>
                        <td>{o.order_id}</td>
                        <td>{o.title}</td>
                        <td>{o.user_name || o.user_email || o.user_phone || '—'}</td>
                        <td>
                          <span className="badge">{o.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
