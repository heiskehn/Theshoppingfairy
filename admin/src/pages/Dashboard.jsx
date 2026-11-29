import { useState, useEffect } from 'react'
import { useOutletContext } from 'react-router-dom'
import api from '../services/api'
import { formatCurrency, formatDateTime } from '../utils/format'
import StatusBadge from '../components/ui/StatusBadge'
import Spinner from '../components/ui/Spinner'
import { Package, ShoppingBag, Clock, User, Store, AlertTriangle, TrendingUp } from 'lucide-react'

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  const load = async () => {
    try {
      const res = await api.get('/dashboard')
      setData(res.data.data)
    } catch { } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  if (loading) return <Spinner />
  if (!data) return <div>Failed to load dashboard</div>

  const { stats, recentOrders, recentPersonalShopperRequests, recentOtherStoreRequests } = data

  const statCards = [
    { label: 'Active Products', value: stats.totalProducts, icon: Package, color: '#c9a96e' },
    { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingBag, color: '#4ea8de' },
    { label: 'Pending Orders', value: stats.pendingOrders, icon: Clock, color: '#e8a030' },
    { label: 'Personal Shopper', value: stats.pendingPersonalShopperRequests, icon: User, color: '#9b72cf' },
    { label: 'Other Store Req.', value: stats.pendingOtherStoreRequests, icon: Store, color: '#68d391' },
    { label: 'Total Revenue', value: formatCurrency(stats.totalRevenue), icon: TrendingUp, color: '#c9a96e', wide: true },
  ]

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Welcome back — here's what's happening today</p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={load}>↻ Refresh</button>
      </div>

      {/* Urgent alerts */}
      {(stats.urgentPersonalShopperRequests > 0 || stats.urgentOtherStoreRequests > 0) && (
        <div style={{ background:'#f8717110', border:'1px solid #f87171', borderRadius:'var(--radius)', padding:'0.85rem 1rem', marginBottom:'1.5rem', display:'flex', alignItems:'center', gap:'0.75rem', fontSize:'0.875rem', color:'var(--urgent)' }}>
          <AlertTriangle size={16} />
          <span>You have urgent requests — {stats.urgentPersonalShopperRequests} personal shopper, {stats.urgentOtherStoreRequests} other store.</span>
        </div>
      )}

      {/* Stats grid */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(200px, 1fr))', gap:'1rem', marginBottom:'2rem' }}>
        {statCards.map(s => (
          <div key={s.label} className="stat-card">
            <div>
              <div className="stat-card-value">{s.value}</div>
              <div className="stat-card-label">{s.label}</div>
            </div>
            <div className="stat-card-icon" style={{ background: s.color + '18', color: s.color }}>
              <s.icon size={20} />
            </div>
          </div>
        ))}
      </div>

      {/* Recent activity */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'1.25rem' }}>
        {/* Recent orders */}
        <div className="card">
          <h2 className="section-title">Recent Orders</h2>
          {recentOrders.length === 0 ? <p style={{ color:'var(--text-muted)', fontSize:'0.875rem' }}>No orders yet</p> :
            recentOrders.map(o => (
              <div key={o.id} className="activity-item">
                <div className="activity-dot" style={{ background:'var(--status-pending)' }} />
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontWeight:500, fontSize:'0.825rem', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{o.full_name}</div>
                  <div style={{ fontSize:'0.72rem', color:'var(--text-muted)' }}>{o.reference_number}</div>
                </div>
                <StatusBadge status={o.status} />
              </div>
            ))
          }
        </div>

        {/* Recent personal shopper */}
        <div className="card">
          <h2 className="section-title">Personal Shopper</h2>
          {recentPersonalShopperRequests.length === 0 ? <p style={{ color:'var(--text-muted)', fontSize:'0.875rem' }}>No requests yet</p> :
            recentPersonalShopperRequests.map(r => (
              <div key={r.id} className="activity-item">
                <div className="activity-dot" style={{ background: r.urgency === 'Urgent' ? 'var(--urgent)' : 'var(--text-muted)' }} />
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontWeight:500, fontSize:'0.825rem', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{r.full_name}</div>
                  <div style={{ fontSize:'0.72rem', color:'var(--text-muted)' }}>{r.reference_number}</div>
                </div>
                <span className={`badge-status badge-${r.urgency}`}>{r.urgency}</span>
              </div>
            ))
          }
        </div>

        {/* Recent other store */}
        <div className="card">
          <h2 className="section-title">Other Store Req.</h2>
          {recentOtherStoreRequests.length === 0 ? <p style={{ color:'var(--text-muted)', fontSize:'0.875rem' }}>No requests yet</p> :
            recentOtherStoreRequests.map(r => (
              <div key={r.id} className="activity-item">
                <div className="activity-dot" style={{ background: r.urgency === 'Urgent' ? 'var(--urgent)' : 'var(--text-muted)' }} />
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontWeight:500, fontSize:'0.825rem', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{r.full_name}</div>
                  <div style={{ fontSize:'0.72rem', color:'var(--text-muted)' }}>{r.reference_number}</div>
                </div>
                <span className={`badge-status badge-${r.urgency}`}>{r.urgency}</span>
              </div>
            ))
          }
        </div>
      </div>
    </div>
  )
}
