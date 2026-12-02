import { useState, useEffect, useCallback } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import ChangePassword from './ChangePassword'
import { Menu } from 'lucide-react'
import api from '../../services/api'

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [stats, setStats] = useState(null)

  const [changingPassword, setChangingPassword] = useState(false)
  const { pathname } = useLocation()

  const refreshStats = useCallback(
    () => api.get('/dashboard').then(r => setStats(r.data.data?.stats)).catch(() => {}), []
  )

  useEffect(() => { refreshStats() }, [refreshStats])
  useEffect(() => { setSidebarOpen(false) }, [pathname]) // close the phone menu after navigating

  return (
    <div className="admin-layout">
      <Sidebar stats={stats} open={sidebarOpen} onChangePassword={() => { setSidebarOpen(false); setChangingPassword(true) }} />
      {sidebarOpen && <div style={{ position:'fixed',inset:0,zIndex:99,background:'rgba(0,0,0,0.5)' }} onClick={() => setSidebarOpen(false)} />}
      <div className="admin-main">
        <header className="admin-topbar">
          <button className="btn-icon menu-toggle" onClick={() => setSidebarOpen(o => !o)} aria-label="Open menu">
            <Menu size={18} />
          </button>
          <div style={{ fontFamily:'var(--font-display)', fontSize:'1rem', color:'var(--text-secondary)', letterSpacing:'0.05em' }}>
            The Shopping Fairy
          </div>
          <div className="topbar-date">
            {new Date().toLocaleDateString('en-GB', { weekday:'long', day:'numeric', month:'long', year:'numeric' })}
          </div>
        </header>
        <main className="admin-content">
          <Outlet context={{ refreshStats }} />
        </main>
      </div>
      {changingPassword && <ChangePassword onClose={() => setChangingPassword(false)} />}
    </div>
  )
}
