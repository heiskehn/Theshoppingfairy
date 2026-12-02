import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import api from '../services/api'
import { useCart } from '../context/CartContext'
import { formatCurrency } from '../utils/format'
import ProductCard from '../components/shop/ProductCard'
import Spinner from '../components/ui/Spinner'
import toast from 'react-hot-toast'
import { swatchBackground } from '../utils/colors'
import { ShoppingBag, ArrowLeft, Minus, Plus, ImageOff } from 'lucide-react'

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { items, addItem } = useCart()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeImg, setActiveImg] = useState(0)
  const [size, setSize] = useState('')
  const [color, setColor] = useState('')
  const [qty, setQty] = useState(1)

  useEffect(() => {
    setLoading(true); window.scrollTo(0, 0)
    api.get(`/products/${id}`).then(r => { setProduct(r.data.data); setActiveImg(0); setSize(''); setColor(''); setQty(1) })
      .catch(() => navigate('/shop')).finally(() => setLoading(false))
  }, [id])

  if (loading) return <div style={{ paddingTop:'6rem' }}><Spinner /></div>
  if (!product) return null

  const images = product.images?.length > 0 ? product.images : product.primary_image ? [{ image_url: product.primary_image }] : []
  const sizes = Array.isArray(product.available_sizes) ? product.available_sizes : []
  const colors = Array.isArray(product.available_colors) ? product.available_colors : []

  const stock = product.stock_quantity
  const soldOut = stock <= 0
  const inBag = items.filter(i => i.product_id === product.id).reduce((sum, i) => sum + i.quantity, 0)

  const addToBag = () => {
    if (sizes.length > 0 && !size) { toast.error('Please select a size'); return }
    if (colors.length > 0 && !color) { toast.error('Please select a color'); return }
    if (inBag + qty > stock) {
      toast.error(inBag ? `Only ${stock} in stock, and your bag has ${inBag}` : `Only ${stock} in stock`)
      return
    }
    addItem(product, size, color, qty)
    toast.success(`Added to bag!`)
  }

  return (
    <div className="section section-sm">
      <div className="container">
        <button className="btn btn-ghost btn-sm" style={{ marginBottom:'1.75rem' }} onClick={() => navigate(-1)}>
          <ArrowLeft size={14} /> Back
        </button>

        <div className="detail-grid">
          {/* Gallery */}
          <div>
            <div className="gallery-main">
              {images.length > 0
                ? <img src={images[activeImg]?.image_url} alt={product.name} />
                : <div style={{ width:'100%',height:'100%',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:'0.5rem',color:'var(--text-ghost)' }}><ImageOff size={40} style={{ opacity:0.3 }} /><span style={{ fontSize:'0.72rem',letterSpacing:'0.1em',textTransform:'uppercase' }}>No Image</span></div>
              }
            </div>
            {images.length > 1 && (
              <div className="gallery-thumbs">
                {images.map((img, i) => (
                  <div key={i} className={`gallery-thumb${i===activeImg?' active':''}`} onClick={() => setActiveImg(i)}>
                    <img src={img.image_url} alt="" loading="lazy" />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div>
            <div className="detail-eyebrow">{product.category}{product.type ? ` · ${product.type}` : ''}</div>
            <h1 className="detail-name">{product.name}</h1>
            <div className="detail-price">{formatCurrency(product.price)}</div>
            {product.description && <p className="detail-desc">{product.description}</p>}

            {sizes.length > 0 && (
              <div style={{ marginBottom:'1.5rem' }}>
                <div className="option-label">Size {size && `— ${size}`}</div>
                <div className="option-chips">{sizes.map(s => <button key={s} className={`option-chip${size===s?' selected':''}`} onClick={() => setSize(s)}>{s}</button>)}</div>
              </div>
            )}
            {colors.length > 0 && (
              <div style={{ marginBottom:'1.5rem' }}>
                <div className="option-label">Color {color && `— ${color}`}</div>
                <div className="option-chips">{colors.map(c => {
                  const background = swatchBackground(c, product.color_swatches)
                  return (
                    <button key={c} className={`option-chip${color===c?' selected':''}`} onClick={() => setColor(c)}>
                      {background && <span className="color-dot" style={{ background }} />}{c}
                    </button>
                  )
                })}</div>
              </div>
            )}

            <div className="qty-row">
              <div className="qty-control">
                <button className="qty-btn" onClick={() => setQty(q=>Math.max(1,q-1))}><Minus size={12} /></button>
                <span className="qty-val">{qty}</span>
                <button className="qty-btn" onClick={() => setQty(q=>Math.max(1, Math.min(q+1, stock)))}><Plus size={12} /></button>
              </div>
              <button className="btn btn-primary add-to-bag" onClick={addToBag} disabled={soldOut}>
                <ShoppingBag size={16} /> {soldOut ? 'Sold Out' : 'Add to Bag'}
              </button>
            </div>

            <div className="payment-note">
              <strong>How payment works</strong>
              Submit your order and we'll contact you within 24 hours via WhatsApp, phone or email with payment details.
            </div>

            {product.stock_quantity !== undefined && product.stock_quantity <= 5 && product.stock_quantity > 0 && (
              <p style={{ fontSize:'0.78rem', color:'var(--pink-bright)', marginTop:'0.75rem', fontWeight:500 }}>⚠️ Only {product.stock_quantity} left in stock</p>
            )}
          </div>
        </div>

        {product.related?.length > 0 && (
          <div style={{ marginTop:'5rem' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'2rem' }}>
              <h2 style={{ fontFamily:'var(--font-display)', fontSize:'2rem', fontWeight:400, color:'var(--text-ink)' }}>You Might Also <em style={{ fontStyle:'italic', color:'var(--pink)' }}>Like</em></h2>
              <Link to="/shop" className="btn btn-ghost btn-sm">View All</Link>
            </div>
            <div className="product-grid">{product.related.map(p => <ProductCard key={p.id} product={p} />)}</div>
          </div>
        )}
      </div>
    </div>
  )
}
