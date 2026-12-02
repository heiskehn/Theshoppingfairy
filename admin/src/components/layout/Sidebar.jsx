import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  LayoutDashboard, Package, Store, ShoppingBag, User, LogOut, KeyRound
} from 'lucide-react'
import toast from 'react-hot-toast'

const navItems = [
  { section: 'Overview', items: [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  ]},
  { section: 'Products', items: [
    { to: '/products', icon: Package, label: 'Shop Products' },
    { to: '/other-store-products', icon: Store, label: 'Other Store Products' },
  ]},
  { section: 'Requests', items: [
    { to: '/orders', icon: ShoppingBag, label: 'Shop Orders' },
    { to: '/other-store-requests', icon: Store, label: 'Other Store Requests' },
    { to: '/personal-shopper', icon: User, label: 'Personal Shopper' },
  ]},
]

export default function Sidebar({ stats, open, onChangePassword }) {
  const { logout, admin } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    toast.success('Logged out')
    navigate('/login')
  }

  const getBadge = (label) => {
    if (!stats) return null
    if (label === 'Shop Orders' && stats.pendingOrders > 0) return stats.pendingOrders
    if (label === 'Other Store Requests' && stats.pendingOtherStoreRequests > 0) return stats.pendingOtherStoreRequests
    if (label === 'Personal Shopper' && stats.pendingPersonalShopperRequests > 0) return stats.pendingPersonalShopperRequests
    return null
  }

  return (
    <aside className={`admin-sidebar ${open ? 'open' : ''}`}>
      <div className="sidebar-logo">
        <div className="sidebar-logo-text">✦ The Shopping Fairy</div>
        <div className="sidebar-logo-sub">Admin Panel</div>
      </div>
      <nav className="sidebar-nav">
        {navItems.map(section => (
          <div key={section.section}>
            <div className="sidebar-section-label">{section.section}</div>
            {section.items.map(item => {
              const badge = getBadge(item.label)
              return (
                <NavLink key={item.to} to={item.to} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                  <item.icon size={16} />
                  {item.label}
                  {badge ? <span className="badge">{badge}</span> : null}
                </NavLink>
              )
            })}
          </div>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
          Signed in as <strong style={{ color: 'var(--text-secondary)' }}>{admin?.username}</strong>
        </div>
        <button className="btn btn-ghost btn-sm" style={{ width: '100%', marginBottom: '0.5rem' }} onClick={onChangePassword}>
          <KeyRound size={14} /> Change password
        </button>
        <button className="btn btn-ghost btn-sm" style={{ width: '100%' }} onClick={handleLogout}>
          <LogOut size={14} /> Sign out
        </button>
      </div>
    </aside>
  )
}
