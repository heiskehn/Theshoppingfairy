import { useState, useEffect, useCallback } from 'react'
import api from '../services/api'
import { formatCurrency } from '../utils/format'
import Spinner from '../components/ui/Spinner'
import EmptyState from '../components/ui/EmptyState'
import toast from 'react-hot-toast'
import { X, ExternalLink, Search, CheckCircle } from 'lucide-react'

const STATES = ['Abia','Adamawa','Akwa Ibom','Anambra','Bauchi','Bayelsa','Benue','Borno','Cross River','Delta','Ebonyi','Edo','Ekiti','Enugu','FCT','Gombe','Imo','Jigawa','Kaduna','Kano','Katsina','Kebbi','Kogi','Kwara','Lagos','Nasarawa','Niger','Ogun','Ondo','Osun','Oyo','Plateau','Rivers','Sokoto','Taraba','Yobe','Zamfara']

function GetItModal({ product, onClose }) {
  const [form, setForm] = useState({ full_name:'',email:'',phone:'',delivery_address:'',city:'',state:'',selected_size:'',selected_color:'',additional_details:'',urgency:'Normal' })
  const [loading, setLoading] = useState(false)
  const [ref, setRef] = useState(null)
  const set = (k,v) => setForm(f => ({...f,[k]:v}))

  const submit = async e => {
    e.preventDefault(); setLoading(true)
    try {
      const res = await api.post('/other-stores/requests', { ...form, product_id: product.id })
      setRef(res.data.data.reference_number)
    } catch(err) { toast.error(err.response?.data?.message || 'Failed to submit') }
    finally { setLoading(false) }
  }

  return (
    <div className="modal-mask">
      <div className="modal-box">
        <div className="modal-head">
          {ref ? <h2 className="modal-head-title">Request Submitted!</h2>
               : <div><h2 className="modal-head-title">Get It For Me</h2><p style={{ fontSize:'0.85rem',color:'var(--text-muted)',marginTop:'0.2rem' }}>{product.name} · {product.store_name}</p></div>}
          <button className="modal-x" onClick={onClose}><X size={16} /></button>
        </div>

        {ref ? (
          <div className="modal-body" style={{ textAlign:'center', padding:'2.5rem 2rem' }}>
            <div style={{ width:72,height:72,borderRadius:'50%',background:'linear-gradient(135deg,var(--pink),var(--pink-bright))',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 1.5rem',boxShadow:'var(--sh-pink-lg)' }}>
              <CheckCircle size={34} color="white" />
            </div>
            <p style={{ fontFamily:'var(--font-display)',fontSize:'1.4rem',color:'var(--text-ink)',marginBottom:'0.5rem' }}>We've received your request!</p>
            <div className="success-ref">{ref}</div>
            <p style={{ fontSize:'0.85rem',color:'var(--text-muted)',lineHeight:1.7 }}>Save your reference number. We'll contact you within 24 hours.</p>
            <button className="btn btn-dark" style={{ marginTop:'1.5rem' }} onClick={onClose}>Done</button>
          </div>
        ) : (
          <form onSubmit={submit}>
            <div className="modal-body">
              <div className="form-row">
                <div className="form-group"><label className="form-label">Full Name *</label><input className="form-input" required value={form.full_name} onChange={e=>set('full_name',e.target.value)} /></div>
                <div className="form-group"><label className="form-label">Email *</label><input className="form-input" type="email" required value={form.email} onChange={e=>set('email',e.target.value)} /></div>
              </div>
              <div className="form-group"><label className="form-label">Phone *</label><input className="form-input" required value={form.phone} onChange={e=>set('phone',e.target.value)} placeholder="+234..." /></div>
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
              <div className="form-row">
                <div className="form-group"><label className="form-label">Size</label><input className="form-input" value={form.selected_size} onChange={e=>set('selected_size',e.target.value)} placeholder="e.g. M, 38" /></div>
                <div className="form-group"><label className="form-label">Color</label><input className="form-input" value={form.selected_color} onChange={e=>set('selected_color',e.target.value)} placeholder="e.g. Black" /></div>
              </div>
              <div className="form-group"><label className="form-label">Additional Details</label><textarea className="form-input" value={form.additional_details} onChange={e=>set('additional_details',e.target.value)} placeholder="Any specific requirements..." /></div>
              <div className="form-group">
                <label className="form-label">Urgency</label>
                <div style={{ display:'flex',gap:'0.75rem',marginTop:'0.25rem' }}>
                  {['Normal','Urgent'].map(u=><button key={u} type="button" className={`chip${form.urgency===u?' active':''}`} onClick={()=>set('urgency',u)}>{u}</button>)}
                </div>
              </div>
            </div>
            <div className="modal-foot">
              <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>{loading?'Submitting...':'Submit Request'}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

export default function OtherStores() {
  const [products, setProducts] = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [modal, setModal] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit: 12 }
      if (search) params.search = search
      const res = await api.get('/other-stores/products', { params })
      setProducts(res.data.data.products); setPagination(res.data.data.pagination)
    } catch {} finally { setLoading(false) }
  }, [page, search])

  useEffect(() => { load() }, [load])

  return (
    <div>
      <div className="page-hero">
        <div className="container page-hero-inner">
          <div className="page-hero-eyebrow">✦ US stores, delivered to you</div>
          <h1 className="page-hero-title">Other <em>Stores</em></h1>
          <p className="page-hero-sub">Find something you love from a US store. We'll source and ship it to Nigeria for you.</p>
        </div>
      </div>

      <div className="section section-sm">
        <div className="container">
          <div style={{ display:'flex',gap:'0.75rem',marginBottom:'2.5rem' }}>
            <div className="search-wrap">
              <Search size={15} className="search-icon" />
              <input className="search-input" placeholder="Search products or stores..." value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}} />
            </div>
          </div>

          {loading ? <Spinner /> : products.length === 0 ? (
            <EmptyState title="No store products found" message="Check back soon — we're always adding new finds." />
          ) : (
            <>
              <div className="product-grid">
                {products.map(p => (
                  <div key={p.id} className="store-card">
                    <div className="store-card-img">
                      {p.image_url ? <img src={p.image_url} alt={p.name} loading="lazy" /> : <div style={{ width:'100%',height:'100%',display:'flex',alignItems:'center',justifyContent:'center',color:'var(--text-ghost)',fontSize:'0.75rem' }}>No Image</div>}
                    </div>
                    <div className="store-card-body">
                      <div className="store-name">{p.store_name}</div>
                      <div className="store-title">{p.name}</div>
                      <div className="store-price">{p.estimated_price ? `Est. ${formatCurrency(p.estimated_price)}` : 'Price on request'}</div>
                      <div className="store-btns">
                        {p.store_link && <a href={p.store_link} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm"><ExternalLink size={12} /> Visit</a>}
                        <button className="btn btn-primary btn-sm" onClick={()=>setModal(p)}>Get It For Me</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {pagination?.pages > 1 && (
                <div style={{ display:'flex',justifyContent:'center',gap:'0.5rem',marginTop:'3rem' }}>
                  <button className="btn btn-ghost btn-sm" disabled={page<=1} onClick={()=>setPage(p=>p-1)}>← Prev</button>
                  <span style={{ display:'flex',alignItems:'center',fontSize:'0.82rem',color:'var(--text-muted)',padding:'0 1rem' }}>Page {page} of {pagination.pages}</span>
                  <button className="btn btn-ghost btn-sm" disabled={page>=pagination.pages} onClick={()=>setPage(p=>p+1)}>Next →</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {modal && <GetItModal product={modal} onClose={()=>setModal(null)} />}
    </div>
  )
}
