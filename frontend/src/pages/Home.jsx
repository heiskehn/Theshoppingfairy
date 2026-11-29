import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../services/api'
import ProductCard from '../components/shop/ProductCard'
import { ArrowRight, Sparkles, Globe, Heart, ShieldCheck, Truck, Star, Package } from 'lucide-react'
import { formatCurrency } from '../utils/format'

const MARQUEE = ['Curated Fashion','US Stores Delivered','Authentic Products','Personal Styling','Fast Delivery','Premium Quality','Trusted by Hundreds','Nigeria-wide Shipping']

export default function Home() {
  const [featured, setFeatured] = useState([])
  const [stores, setStores]   = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/products', { params: { limit: 4 } }).then(r => setFeatured(r.data.data.products)).catch(() => {})
    api.get('/other-stores/products', { params: { limit: 3 } }).then(r => setStores(r.data.data.products)).catch(() => {})
  }, [])

  return (
    <>
      {/* ══ HERO ══════════════════════════════════ */}
      <section className="hero">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
        <div className="hero-diagonal" />

        <div className="hero-inner">
          {/* Left */}
          <div>
            <div className="hero-eyebrow reveal">
              <span className="hero-eyebrow-dot" />
              Luxury Fashion · US to Nigeria
            </div>
            <h1 className="hero-title reveal reveal-1">
              Your Personal
              <span className="hero-title-italic">Shopping Fairy</span>
              <span className="hero-title-ghost">is here.</span>
            </h1>
            <p className="hero-sub reveal reveal-2">
              Shop our curated boutique, request items from any US store, or let our personal shoppers find exactly what you're looking for.
            </p>
            <div className="hero-ctas reveal reveal-3">
              <Link to="/shop" className="btn btn-primary btn-lg">
                Shop the Collection <ArrowRight size={16} />
              </Link>
              <Link to="/personal-shopper" className="btn btn-ghost-white btn-lg">
                Personal Shopper
              </Link>
            </div>

            {/* Mini stats row for mobile */}
            <div className="reveal reveal-4" style={{ display:'flex', gap:'2rem', marginTop:'3rem', paddingTop:'2rem', borderTop:'1px solid rgba(255,246,248,0.1)' }}>
              {[['100+','Happy Clients'],['24h','Response Time'],['NG','Delivered To']].map(([n,l]) => (
                <div key={l}>
                  <div style={{ fontFamily:'var(--font-display)', fontSize:'1.6rem', fontWeight:600, background:'linear-gradient(135deg, #FFABBC, var(--rose-soft))', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text', lineHeight:1 }}>{n}</div>
                  <div style={{ fontSize:'0.58rem', color:'rgba(255,246,248,0.3)', letterSpacing:'0.1em', textTransform:'uppercase', marginTop:'0.3rem' }}>{l}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right glass card */}
          <div className="hero-right reveal reveal-4">
            <div className="hero-live">
              <div className="hero-live-dot" />
              Orders being sourced right now
            </div>
            <div className="hero-glass">
              <div className="hero-glass-title">Your next favourite outfit is one request away</div>
              <div className="hero-glass-sub">Tell us what you want. We'll find it.</div>
              <div className="hero-stats">
                {[['100+','Happy Clients'],['US','Sourced From'],['24h','Response Time'],['NG','Delivered To']].map(([n,l]) => (
                  <div key={l} className="hero-stat">
                    <div className="hero-stat-n">{n}</div>
                    <div className="hero-stat-l">{l}</div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop:'1.5rem', paddingTop:'1.5rem', borderTop:'1px solid rgba(255,255,255,0.06)' }}>
                <Link to="/shop" className="btn btn-primary" style={{ width:'100%', justifyContent:'center' }}>
                  Start Shopping <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══ MARQUEE ════════════════════════════════ */}
      <div className="marquee-strip" aria-hidden>
        <div className="marquee-track">
          {[...MARQUEE,...MARQUEE,...MARQUEE].map((t,i) => (
            <span key={i} className="marquee-item">{t}<span className="marquee-sep">✦</span></span>
          ))}
        </div>
      </div>

      {/* ══ TRUST ══════════════════════════════════ */}
      <div className="bg-white" style={{ borderBottom:'1px solid var(--border)' }}>
        <div className="container">
          <div className="trust-strip">
            {[
              [ShieldCheck,'Authentic Products'],
              [Truck,'Nigeria-wide Delivery'],
              [Star,'Verified Personal Shoppers'],
              [Package,'Careful Packaging'],
            ].map(([Icon,t]) => (
              <div key={t} className="trust-item">
                <Icon size={16} className="trust-icon" /> {t}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ══ HOW IT WORKS ═══════════════════════════ */}
      <section className="section bg-cream">
        <div className="container">
          <div className="section-head">
            <div className="eyebrow">✦ Our Services</div>
            <h2 className="h-display">Three Ways to <em>Shop With Us</em></h2>
            <p className="section-sub">From ready-to-buy pieces to fully personalised shopping — we cover every fashion need.</p>
          </div>
          <div className="features-grid">
            {[
              { icon:Sparkles, num:'01', title:'Curated Shop',      text:'Browse our hand-picked collection of premium pieces ready for immediate purchase.',       link:'/shop',             cta:'Browse Shop' },
              { icon:Globe,    num:'02', title:'Other Stores',      text:"Love something from Zara or H&M? We'll source it directly from the US and ship to you.",  link:'/other-stores',     cta:'Browse Stores' },
              { icon:Heart,    num:'03', title:'Personal Shopper',  text:"Describe your dream look and our personal shoppers will source exactly what you need.",    link:'/personal-shopper', cta:'Get Started' },
            ].map(s => (
              <div key={s.title} className="feature-card">
                <div className="feature-num">{s.num}</div>
                <div className="feature-card-top">
                  <div className="feature-icon"><s.icon size={22} /></div>
                  <h3 className="feature-title">{s.title}</h3>
                  <p className="feature-text">{s.text}</p>
                  <Link to={s.link} className="btn btn-ghost btn-sm" style={{ marginTop:'1.5rem' }}>
                    {s.cta} <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ FEATURED PRODUCTS ══════════════════════ */}
      {featured.length > 0 && (
        <section className="section bg-white">
          <div className="container">
            <div className="section-head">
              <div className="eyebrow">✦ From the Boutique</div>
              <h2 className="h-display">New <em>Arrivals</em></h2>
              <p className="section-sub">Fresh pieces, carefully curated for the modern Nigerian woman</p>
            </div>
            <div className="product-grid">
              {featured.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
            <div style={{ textAlign:'center', marginTop:'3.5rem' }}>
              <Link to="/shop" className="btn btn-primary btn-lg">
                View All Products <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ══ EDITORIAL DIVIDER ════════════════════════ */}
      <div style={{ background:'var(--plum-deep)', padding:'5rem 0', position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', inset:0, background:'radial-gradient(ellipse 60% 100% at 50% 50%, rgba(232,84,122,0.14), transparent 60%)', pointerEvents:'none' }} />
        <div className="container" style={{ position:'relative', zIndex:1 }}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr auto 1fr', alignItems:'center', gap:'3rem' }}>
            <div style={{ height:'1px', background:'linear-gradient(90deg, transparent, rgba(232,84,122,0.4))' }} />
            <div style={{ textAlign:'center' }}>
              <div style={{ fontFamily:'var(--font-display)', fontSize:'clamp(1.8rem, 4vw, 3rem)', fontStyle:'italic', fontWeight:400, color:'rgba(255,246,248,0.85)', lineHeight:1.2 }}>
                Fashion sourced from<br />
                <span style={{ background:'linear-gradient(135deg, #FFABBC, var(--rose-soft), var(--rose))', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>the world's best stores</span>
              </div>
              <div style={{ fontSize:'0.72rem', color:'rgba(255,246,248,0.25)', letterSpacing:'0.18em', textTransform:'uppercase', marginTop:'0.85rem' }}>delivered to your door</div>
            </div>
            <div style={{ height:'1px', background:'linear-gradient(90deg, rgba(232,84,122,0.4), transparent)' }} />
          </div>
        </div>
      </div>

      {/* ══ OTHER STORES ═══════════════════════════ */}
      {stores.length > 0 && (
        <section className="section bg-champagne">
          <div className="container">
            <div className="section-head">
              <div className="eyebrow">✦ From Other Stores</div>
              <h2 className="h-display">We'll <em>Get It For You</em></h2>
              <p className="section-sub">Spotted something from a US store? We source, purchase and ship it directly to you.</p>
            </div>
            <div className="product-grid" style={{ gridTemplateColumns:'repeat(auto-fill, minmax(250px, 1fr))' }}>
              {stores.map(p => (
                <div key={p.id} className="store-card">
                  <div className="store-card-img">
                    {p.image_url
                      ? <img src={p.image_url} alt={p.name} loading="lazy" />
                      : <div style={{ width:'100%', height:'100%', display:'flex', alignItems:'center', justifyContent:'center', color:'var(--text-ghost)', fontSize:'0.72rem', letterSpacing:'0.1em' }}>No Image</div>
                    }
                  </div>
                  <div className="store-card-body">
                    <div className="store-name">{p.store_name}</div>
                    <div className="store-title">{p.name}</div>
                    <div className="store-price">{p.estimated_price ? `Est. ${formatCurrency(p.estimated_price)}` : 'Price on request'}</div>
                    <div className="store-btns">
                      <button className="btn btn-primary btn-sm" onClick={() => navigate('/other-stores')}>
                        Get It For Me
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ textAlign:'center', marginTop:'3.5rem' }}>
              <Link to="/other-stores" className="btn btn-outline btn-lg">View All Store Products</Link>
            </div>
          </div>
        </section>
      )}

      {/* ══ DARK CTA ═══════════════════════════════ */}
      <section style={{ background:'var(--noir)', padding:'9rem 0', position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', inset:0, pointerEvents:'none' }}>
          <div style={{ position:'absolute', inset:0, background:'radial-gradient(ellipse 55% 80% at 80% 50%, rgba(232,84,122,0.24), transparent 60%)' }} />
          <div style={{ position:'absolute', inset:0, background:'radial-gradient(ellipse 40% 60% at 20% 30%, rgba(180,50,90,0.12), transparent 55%)' }} />
          {/* Decorative ring */}
          <div style={{ position:'absolute', left:'50%', top:'50%', transform:'translate(-50%, -50%)', width:'600px', height:'600px', borderRadius:'50%', border:'1px solid rgba(232,84,122,0.06)', pointerEvents:'none' }} />
          <div style={{ position:'absolute', left:'50%', top:'50%', transform:'translate(-50%, -50%)', width:'420px', height:'420px', borderRadius:'50%', border:'1px solid rgba(232,84,122,0.08)', pointerEvents:'none' }} />
        </div>
        <div className="container" style={{ textAlign:'center', position:'relative', zIndex:1 }}>
          <div className="eyebrow eyebrow-light" style={{ justifyContent:'center', marginBottom:'1.25rem' }}>✦ Personalised for you</div>
          <h2 className="h-display h-display-light" style={{ marginBottom:'1.25rem' }}>
            Can't Find What You're<br /><em>Looking For?</em>
          </h2>
          <p className="section-sub section-sub-light" style={{ margin:'0 auto 3.25rem' }}>
            Tell us exactly what you want — style, size, budget, occasion — and your shopping fairy handles the rest.
          </p>
          <Link to="/personal-shopper" className="btn btn-primary btn-lg">
            <Sparkles size={17} /> Hire Your Shopping Fairy
          </Link>
        </div>
      </section>
    </>
  )
}
