import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="footer-logo">
              ✦ The Shopping <span className="footer-logo-pink">Fairy</span>
            </div>
            <p className="footer-tagline">
              Your personal fairy godmother for fashion. We source luxury pieces from US stores and deliver straight to your door, anywhere in Nigeria.
            </p>
          </div>
          <div>
            <div className="footer-col-title">Navigate</div>
            <Link to="/shop" className="footer-link">Shop</Link>
            <Link to="/other-stores" className="footer-link">Other Stores</Link>
            <Link to="/personal-shopper" className="footer-link">Personal Shopper</Link>
          </div>
          <div>
            <div className="footer-col-title">How It Works</div>
            <p className="footer-link" style={{ cursor:'default' }}>1. Browse & request</p>
            <p className="footer-link" style={{ cursor:'default' }}>2. We confirm & quote</p>
            <p className="footer-link" style={{ cursor:'default' }}>3. Pay & receive</p>
          </div>
        </div>

        {/* Bottom accent line */}
        <div style={{ height:'1px', background:'linear-gradient(90deg, transparent, rgba(232,84,122,0.25), rgba(247,232,212,0.15), transparent)', marginBottom:'2rem' }} />

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} The Shopping Fairy. All rights reserved.</span>
          <span>Payments processed offline via WhatsApp or email.</span>
        </div>
      </div>
    </footer>
  )
}
