import { useCart } from '../../context/CartContext'
import { X, ShoppingBag, Minus, Plus, Trash2 } from 'lucide-react'
import { formatCurrency } from '../../utils/format'
import { useNavigate } from 'react-router-dom'

export default function CartDrawer() {
  const { items, open, setOpen, removeItem, updateQty, total, count } = useCart()
  const navigate = useNavigate()
  if (!open) return null

  return (
    <>
      <div className="cart-overlay" onClick={() => setOpen(false)} />
      <div className="cart-drawer">
        <div className="cart-head">
          <span className="cart-head-title">Your Bag {count > 0 && <span style={{ fontSize:'1rem', color:'var(--text-muted)' }}>({count})</span>}</span>
          <button className="cart-close" onClick={() => setOpen(false)}><X size={16} /></button>
        </div>

        {items.length === 0 ? (
          <div className="cart-empty-state">
            <div className="cart-empty-icon"><ShoppingBag size={56} /></div>
            <p style={{ fontFamily:'var(--font-display)', fontSize:'1.25rem', color:'var(--text-ink)' }}>Your bag is empty</p>
            <p style={{ fontSize:'0.85rem' }}>Add something beautiful to get started</p>
            <button className="btn btn-primary btn-sm" style={{ marginTop:'0.5rem' }} onClick={() => { setOpen(false); navigate('/shop') }}>Browse Shop</button>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {items.map(item => (
                <div key={item.key} className="cart-item">
                  <div className="cart-item-img">
                    {item.image ? <img src={item.image} alt={item.name} /> : <div style={{ width:'100%', height:'100%', background:'var(--pink-blush)' }} />}
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div className="cart-item-name">{item.name}</div>
                    <div className="cart-item-meta">
                      {item.selected_size && `Size: ${item.selected_size}`}
                      {item.selected_size && item.selected_color && ' · '}
                      {item.selected_color && `Color: ${item.selected_color}`}
                    </div>
                    <div className="cart-item-price">{formatCurrency(item.price)}</div>
                    <div className="qty-control" style={{ marginTop:'0.5rem' }}>
                      <button className="qty-btn" onClick={() => updateQty(item.key, item.quantity - 1)}><Minus size={10} /></button>
                      <span className="qty-val">{item.quantity}</span>
                      <button className="qty-btn" disabled={item.stock != null && item.quantity >= item.stock} title={item.stock != null && item.quantity >= item.stock ? `Only ${item.stock} in stock` : undefined} onClick={() => updateQty(item.key, item.quantity + 1)}><Plus size={10} /></button>
                      <button style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text-muted)', marginLeft:'0.5rem', padding:'0.25rem', transition:'color 0.2s' }} onMouseEnter={e => e.target.style.color='var(--pink)'} onMouseLeave={e => e.target.style.color='var(--text-muted)'} onClick={() => removeItem(item.key)}><Trash2 size={14} /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="cart-foot">
              <div className="cart-total-row">
                <span className="cart-total-label">Total</span>
                <span className="cart-total-amount">{formatCurrency(total)}</span>
              </div>
              <button className="btn btn-primary" style={{ width:'100%', justifyContent:'center' }} onClick={() => { setOpen(false); navigate('/checkout') }}>
                Proceed to Checkout
              </button>
              <button className="btn btn-ghost btn-sm" style={{ width:'100%', justifyContent:'center', marginTop:'0.5rem' }} onClick={() => { setOpen(false); navigate('/shop') }}>
                Continue Shopping
              </button>
            </div>
          </>
        )}
      </div>
    </>
  )
}
