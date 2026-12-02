import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import api from '../services/api'
import { formatCurrency } from '../utils/format'
import toast from 'react-hot-toast'
import { ShoppingBag, CheckCircle } from 'lucide-react'

const STATES = ['Abia','Adamawa','Akwa Ibom','Anambra','Bauchi','Bayelsa','Benue','Borno','Cross River','Delta','Ebonyi','Edo','Ekiti','Enugu','FCT','Gombe','Imo','Jigawa','Kaduna','Kano','Katsina','Kebbi','Kogi','Kwara','Lagos','Nasarawa','Niger','Ogun','Ondo','Osun','Oyo','Plateau','Rivers','Sokoto','Taraba','Yobe','Zamfara']

export default function Checkout() {
  const { items, total, clearCart } = useCart()
  const navigate = useNavigate()
  const [form, setForm] = useState({ full_name:'',email:'',phone:'',delivery_address:'',city:'',state:'',additional_note:'' })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(null)
  const set = (k,v) => setForm(f=>({...f,[k]:v}))

  if (items.length === 0 && !success) return (
    <div className="success-page">
      <div className="success-card">
        <ShoppingBag size={48} style={{ color:'var(--text-muted)',margin:'0 auto 1rem' }} />
        <h2 style={{ fontFamily:'var(--font-display)',fontSize:'2rem',color:'var(--text-ink)',marginBottom:'0.5rem' }}>Your bag is empty</h2>
        <p style={{ color:'var(--text-muted)',fontSize:'0.875rem',marginBottom:'1.5rem' }}>Add some pieces to your bag first.</p>
        <Link to="/shop" className="btn btn-primary">Browse Shop</Link>
      </div>
    </div>
  )

  if (success) return (
    <div className="success-page">
      <div className="success-card">
        <div className="success-icon-ring"><CheckCircle size={36} color="white" /></div>
        <h1 className="success-title">Order Received!</h1>
        <p style={{ fontSize:'0.9rem',color:'var(--text-soft)',lineHeight:1.7 }}>Your purchase request has been received. Thank you, <strong>{success.name}</strong>.</p>
        <div className="success-ref">{success.ref}</div>
        <p style={{ fontSize:'0.82rem',color:'var(--text-muted)',lineHeight:1.8 }}>Keep this reference number. We'll contact you within <strong>24 hours</strong> via WhatsApp, phone, or email with payment details.</p>
        <div style={{ display:'flex',gap:'0.75rem',justifyContent:'center',marginTop:'1.75rem',flexWrap:'wrap' }}>
          <Link to="/shop" className="btn btn-primary">Continue Shopping</Link>
          <Link to="/" className="btn btn-ghost">Go Home</Link>
        </div>
      </div>
    </div>
  )

  const submit = async e => {
    e.preventDefault(); setLoading(true)
    try {
      const orderItems = items.map(i => ({ product_id:i.product_id, quantity:i.quantity, selected_size:i.selected_size||null, selected_color:i.selected_color||null }))
      const res = await api.post('/orders', { ...form, items: orderItems })
      clearCart()
      setSuccess({ ref:res.data.data.reference_number, name:form.full_name })
      window.scrollTo({ top:0, behavior:'smooth' })
    } catch(err) { toast.error(err.response?.data?.message || 'Failed to submit order. Please try again.') }
    finally { setLoading(false) }
  }

  return (
    <div className="section section-sm">
      <div className="container">
        <div style={{ marginBottom:'2rem' }}>
          <div style={{ fontSize:'0.68rem',letterSpacing:'0.18em',textTransform:'uppercase',color:'var(--pink)',marginBottom:'0.4rem',fontWeight:600 }}>✦ Almost there</div>
          <h1 style={{ fontFamily:'var(--font-display)',fontSize:'clamp(2rem,4vw,3rem)',fontWeight:400,color:'var(--text-ink)' }}>Checkout</h1>
        </div>

        <div className="checkout-layout">
          {/* Form */}
          <form onSubmit={submit}>
            <div className="checkout-card">
              <h2 className="checkout-card-title">Delivery Information</h2>
              <div className="form-row">
                <div className="form-group"><label className="form-label">Full Name *</label><input className="form-input" required value={form.full_name} onChange={e=>set('full_name',e.target.value)} /></div>
                <div className="form-group"><label className="form-label">Email *</label><input className="form-input" type="email" required value={form.email} onChange={e=>set('email',e.target.value)} /></div>
              </div>
              <div className="form-group"><label className="form-label">Phone *</label><input className="form-input" required value={form.phone} onChange={e=>set('phone',e.target.value)} placeholder="+234..." /></div>
              <div className="form-group"><label className="form-label">Delivery Address *</label><input className="form-input" required value={form.delivery_address} onChange={e=>set('delivery_address',e.target.value)} placeholder="Street address, apartment..." /></div>
              <div className="form-row">
                <div className="form-group"><label className="form-label">City *</label><input className="form-input" required value={form.city} onChange={e=>set('city',e.target.value)} /></div>
                <div className="form-group"><label className="form-label">State *</label>
                  <select className="form-input form-select" required value={form.state} onChange={e=>set('state',e.target.value)}>
                    <option value="">Select state</option>
                    {STATES.map(s=><option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group"><label className="form-label">Additional Note</label><textarea className="form-input" value={form.additional_note} onChange={e=>set('additional_note',e.target.value)} placeholder="Any special instructions..." /></div>
            </div>
            <button type="submit" className="btn btn-primary btn-lg" style={{ width:'100%',justifyContent:'center',marginTop:'1rem' }} disabled={loading}>
              {loading ? 'Submitting...' : '✨ Submit Purchase Request'}
            </button>
          </form>

          {/* Summary */}
          <div className="checkout-summary">
            <div className="summary-card">
              <div className="summary-title">Order Summary</div>
              {items.map(item => (
                <div key={item.key} className="order-row">
                  <div>
                    <div className="order-row-name">{item.name} × {item.quantity}</div>
                    <div className="order-row-meta">
                      {item.selected_size && `Size: ${item.selected_size}`}
                      {item.selected_size && item.selected_color && ' · '}
                      {item.selected_color && `Color: ${item.selected_color}`}
                    </div>
                  </div>
                  <div className="order-row-price">{formatCurrency(item.price * item.quantity)}</div>
                </div>
              ))}
              <div className="order-total-row">
                <span className="order-total-label">Total</span>
                <span className="order-total-val">{formatCurrency(total)}</span>
              </div>

              <div className="how-box">
                <div className="how-box-title">How It Works</div>
                {['Submit your purchase request below','We review and confirm availability','We contact you with payment details','After payment, your item is shipped'].map((s,i) => (
                  <div key={i} className="how-step">
                    <div className="how-step-n">{i+1}</div>
                    <span>{s}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
