import { useState, useEffect } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { ShoppingBag, Menu, X } from 'lucide-react'
import { useCart } from '../../context/CartContext'

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/shop', label: 'Shop' },
  { to: '/other-stores', label: 'Other Stores' },
  { to: '/personal-shopper', label: 'Personal Shopper' },
]

export default function Navbar() {
  const { count, setOpen } = useCart()
  const [scrolled, setScrolled]   = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])

  return (
    <>
      <nav className={`nav${scrolled ? ' scrolled' : ''}`}>
        <Link to="/" className="nav-logo">
          ✦ The Shopping&nbsp;<span className="nav-logo-spark">Fairy</span>
        </Link>

        <div className="nav-links">
          {links.map(l => (
            <NavLink key={l.to} to={l.to} end={l.end}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              {l.label}
            </NavLink>
          ))}
        </div>

        <div className="nav-right">
          <button className="cart-btn" onClick={() => setOpen(true)} aria-label="Cart">
            <ShoppingBag size={18} />
            {count > 0 && <span className="cart-count">{count}</span>}
          </button>
          <button className="nav-mobile-toggle" onClick={() => setMobileOpen(true)}>
            <Menu size={22} />
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="mobile-drawer">
          <div className="mobile-mask" onClick={() => setMobileOpen(false)} />
          <div className="mobile-panel">
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'2.25rem' }}>
              <div className="mobile-logo">✦ The Shopping <span style={{ fontStyle:'italic', color:'var(--rose)' }}>Fairy</span></div>
              <button style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text-body)' }} onClick={() => setMobileOpen(false)}>
                <X size={20} />
              </button>
            </div>
            {links.map(l => (
              <NavLink key={l.to} to={l.to} end={l.end}
                className="mobile-nav-link"
                onClick={() => setMobileOpen(false)}>
                {l.label}
              </NavLink>
            ))}
            <div style={{ marginTop:'auto', paddingTop:'2rem' }}>
              <button className="btn btn-primary" style={{ width:'100%', justifyContent:'center' }}
                onClick={() => { setMobileOpen(false); setOpen(true) }}>
                <ShoppingBag size={15} /> View Cart {count > 0 && `(${count})`}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
