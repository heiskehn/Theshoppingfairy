import { useState } from 'react'
import api from '../services/api'
import toast from 'react-hot-toast'
import { MessageCircle, Search, Package, CheckCircle } from 'lucide-react'

const STATES = ['Abia','Adamawa','Akwa Ibom','Anambra','Bauchi','Bayelsa','Benue','Borno','Cross River','Delta','Ebonyi','Edo','Ekiti','Enugu','FCT','Gombe','Imo','Jigawa','Kaduna','Kano','Katsina','Kebbi','Kogi','Kwara','Lagos','Nasarawa','Niger','Ogun','Ondo','Osun','Oyo','Plateau','Rivers','Sokoto','Taraba','Yobe','Zamfara']
const CATS = ['Clothes','Bags','Shoes','Wrist Watches','Accessories','Beauty','Home','Other']
const STEPS = [
  { icon:MessageCircle, title:'Tell Us What You Want', text:'Fill in the form with your wish — item description, budget, and any links for reference.' },
  { icon:Search, title:'We Source It For You', text:'Our team finds the best options from US stores, negotiates pricing, and confirms availability.' },
  { icon:Package, title:'We Deliver to You', text:'Once you confirm and pay, we purchase and ship directly to your door in Nigeria.' },
]
const BLANK = { full_name:'',email:'',phone:'',delivery_address:'',city:'',state:'',what_they_want:'',product_link:'',category:'',budget_min:'',budget_max:'',urgency:'Normal' }

export default function PersonalShopper() {
  const [form, setForm] = useState(BLANK)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(null)
  const set = (k,v) => setForm(f=>({...f,[k]:v}))

  const submit = async e => {
    e.preventDefault(); setLoading(true)
    try {
      const res = await api.post('/personal-shopper', form)
      setSuccess({ ref: res.data.data.reference_number, name: form.full_name })
      setForm(BLANK); window.scrollTo({ top:0, behavior:'smooth' })
    } catch(err) { toast.error(err.response?.data?.message || 'Failed to submit') }
    finally { setLoading(false) }
  }

  if (success) return (
    <div className="success-page">
      <div className="success-card">
        <div className="success-icon-ring"><CheckCircle size={36} color="white" /></div>
        <h1 className="success-title">Request Received!</h1>
        <p style={{ fontSize:'0.9rem',color:'var(--text-soft)',lineHeight:1.7 }}>Thank you, <strong>{success.name}</strong>. Your personal shopper request has been received.</p>
        <div className="success-ref">{success.ref}</div>
        <p style={{ fontSize:'0.82rem',color:'var(--text-muted)',lineHeight:1.7 }}>Keep this reference number. We'll contact you within 24 hours via WhatsApp, phone or email.</p>
        <button className="btn btn-dark" style={{ marginTop:'1.75rem' }} onClick={()=>setSuccess(null)}>Submit Another Request</button>
      </div>
    </div>
  )

  return (
    <div>
      {/* Hero */}
      <div className="page-hero" style={{ padding:'5rem 0 4rem' }}>
        <div style={{ position:'absolute',inset:0,background:'radial-gradient(ellipse 60% 80% at 80% 30%, rgba(232,84,122,0.18), transparent 60%)',pointerEvents:'none' }} />
        <div className="container page-hero-inner" style={{ textAlign:'center' }}>
          <div className="page-hero-eyebrow" style={{ textAlign:'center' }}>✦ Just for you</div>
          <h1 className="page-hero-title" style={{ fontSize:'clamp(2.5rem,6vw,4.5rem)' }}>
            Personal <span style={{ fontStyle:'italic',color:'var(--pink-soft)' }}>Shopper</span>
          </h1>
          <p className="page-hero-sub" style={{ textAlign:'center', margin:'0.75rem auto 0', maxWidth:'440px' }}>
            Can't find what you're looking for? Tell us exactly what you want and we'll source it from anywhere in the US.
          </p>
        </div>
      </div>

      {/* Steps */}
      <div style={{ background:'white', padding:'3.5rem 0', borderBottom:'1px solid var(--border)' }}>
        <div className="container">
          <div className="shopper-steps">
            {STEPS.map((s,i) => (
              <div key={i} className="feature-card">
                <div className="feature-num">0{i+1}</div>
                <div className="feature-card-top">
                  <div className="feature-icon"><s.icon size={22} /></div>
                  <h3 className="feature-title">{s.title}</h3>
                  <p className="feature-text">{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="section section-sm bg-blush">
        <div className="container-sm">
          <div style={{ marginBottom:'2rem' }}>
            <h2 style={{ fontFamily:'var(--font-display)',fontSize:'2.2rem',fontWeight:400,color:'var(--text-ink)' }}>Tell Us What You <em style={{ fontStyle:'italic',color:'var(--pink)' }}>Want</em></h2>
            <p style={{ color:'var(--text-soft)',fontSize:'0.875rem',marginTop:'0.4rem' }}>The more detail you give us, the better we can find exactly what you're looking for.</p>
          </div>

          <div className="checkout-card">
            <form onSubmit={submit}>
              <h3 style={{ fontFamily:'var(--font-display)',fontSize:'1.25rem',color:'var(--text-ink)',marginBottom:'1.25rem',paddingBottom:'0.85rem',borderBottom:'1px solid var(--border)' }}>Your Details</h3>
              <div className="form-row">
                <div className="form-group"><label className="form-label">Full Name *</label><input className="form-input" required value={form.full_name} onChange={e=>set('full_name',e.target.value)} /></div>
                <div className="form-group"><label className="form-label">Email *</label><input className="form-input" type="email" required value={form.email} onChange={e=>set('email',e.target.value)} /></div>
              </div>
              <div className="form-group"><label className="form-label">Phone *</label><input className="form-input" required value={form.phone} onChange={e=>set('phone',e.target.value)} placeholder="+234 800 000 0000" /></div>
              <div className="form-group"><label className="form-label">Delivery Address *</label><input className="form-input" required value={form.delivery_address} onChange={e=>set('delivery_address',e.target.value)} /></div>
              <div className="form-row">
                <div className="form-group"><label className="form-label">City *</label><input className="form-input" required value={form.city} onChange={e=>set('city',e.target.value)} /></div>
                <div className="form-group"><label className="form-label">State *</label>
                  <select className="form-input form-select" required value={form.state} onChange={e=>set('state',e.target.value)}>
                    <option value="">Select state</option>
                    {STATES.map(s=><option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              <div className="divider" />
              <h3 style={{ fontFamily:'var(--font-display)',fontSize:'1.25rem',color:'var(--text-ink)',marginBottom:'1.25rem',paddingBottom:'0.85rem',borderBottom:'1px solid var(--border)' }}>What Are You Looking For?</h3>
              <div className="form-group">
                <label className="form-label">Describe What You Want *</label>
                <textarea className="form-input" required value={form.what_they_want} onChange={e=>set('what_they_want',e.target.value)} placeholder="Be specific — style, occasion, brand preferences, must-haves..." style={{ minHeight:'120px' }} />
              </div>
              <div className="form-group"><label className="form-label">Product Link <span style={{ color:'var(--text-ghost)',fontWeight:400 }}>(optional)</span></label><input className="form-input" type="url" value={form.product_link} onChange={e=>set('product_link',e.target.value)} placeholder="https://..." /></div>
              <div className="form-row">
                <div className="form-group"><label className="form-label">Category</label>
                  <select className="form-input form-select" value={form.category} onChange={e=>set('category',e.target.value)}>
                    <option value="">Select category</option>
                    {CATS.map(c=><option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group"><label className="form-label">Budget Range (₦)</label>
                  <div style={{ display:'flex',gap:'0.5rem',alignItems:'center' }}>
                    <input className="form-input" type="number" value={form.budget_min} onChange={e=>set('budget_min',e.target.value)} placeholder="Min" />
                    <span style={{ color:'var(--text-ghost)',flexShrink:0 }}>—</span>
                    <input className="form-input" type="number" value={form.budget_max} onChange={e=>set('budget_max',e.target.value)} placeholder="Max" />
                  </div>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Urgency</label>
                <div style={{ display:'flex',gap:'0.75rem',marginTop:'0.25rem' }}>
                  {['Normal','Urgent'].map(u=><button key={u} type="button" className={`chip${form.urgency===u?' active':''}`} onClick={()=>set('urgency',u)}>{u==='Urgent'?'🔥 ':''}{u}</button>)}
                </div>
                {form.urgency==='Urgent' && <p style={{ fontSize:'0.75rem',color:'var(--pink)',marginTop:'0.4rem' }}>Urgent requests are prioritised. Additional fees may apply.</p>}
              </div>

              <button type="submit" className="btn btn-primary btn-lg" style={{ width:'100%',justifyContent:'center',marginTop:'0.5rem' }} disabled={loading}>
                {loading ? 'Submitting...' : '✨ Submit Personal Shopper Request'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
