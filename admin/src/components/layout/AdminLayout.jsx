import { useState, useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import { Menu } from 'lucide-react'
import api from '../../services/api'

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [stats, setStats] = useState(null)

  useEffect(() => {
    api.get('/dashboard').then(r => setStats(r.data.data?.stats)).catch(() => {})
  }, [])

  return (
    <div className="admin-layout">
      <div className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <Sidebar stats={stats} />
      </div>
      {sidebarOpen && <div style={{ position:'fixed',inset:0,zIndex:99,background:'rgba(0,0,0,0.5)' }} onClick={() => setSidebarOpen(false)} />}
      <div className="admin-main">
        <header className="admin-topbar">
          <button className="btn-icon" onClick={() => setSidebarOpen(o => !o)} style={{ display:'none' }} id="mobile-menu">
            <Menu size={18} />
          </button>
          <div style={{ fontFamily:'var(--font-display)', fontSize:'1rem', color:'var(--text-secondary)', letterSpacing:'0.05em' }}>
            The Shopping Fairy
          </div>
          <div style={{ fontSize:'0.78rem', color:'var(--text-muted)' }}>
            {new Date().toLocaleDateString('en-GB', { weekday:'long', day:'numeric', month:'long', year:'numeric' })}
          </div>
        </header>
        <main className="admin-content">
          <Outlet context={{ refreshStats: () => api.get('/dashboard').then(r => setStats(r.data.data?.stats)).catch(() => {}) }} />
        </main>
      </div>
    </div>
  )
}
