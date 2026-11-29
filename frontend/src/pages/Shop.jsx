import { useState, useEffect, useCallback } from 'react'
import api from '../services/api'
import ProductCard from '../components/shop/ProductCard'
import Spinner from '../components/ui/Spinner'
import EmptyState from '../components/ui/EmptyState'
import { Search, SlidersHorizontal, X } from 'lucide-react'

const CATS = ['All','Clothes','Bags','Shoes','Wrist Watches']

export default function Shop() {
  const [products, setProducts] = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [page, setPage] = useState(1)
  const [showPriceFilter, setShowPriceFilter] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit: 12 }
      if (search) params.search = search
      if (category) params.category = category
      if (minPrice) params.minPrice = minPrice
      if (maxPrice) params.maxPrice = maxPrice
      const res = await api.get('/products', { params })
      setProducts(res.data.data.products)
      setPagination(res.data.data.pagination)
    } catch {} finally { setLoading(false) }
  }, [page, search, category, minPrice, maxPrice])

  useEffect(() => { load() }, [load])

  const clearAll = () => { setCategory(''); setMinPrice(''); setMaxPrice(''); setSearch(''); setPage(1) }
  const hasFilter = category || minPrice || maxPrice || search

  return (
    <div>
      {/* Page Hero */}
      <div className="page-hero">
        <div className="container page-hero-inner">
          <div className="page-hero-eyebrow">✦ Our Collection</div>
          <h1 className="page-hero-title">The <em>Boutique</em></h1>
          <p className="page-hero-sub">Curated pieces sourced from the US, delivered to your door.</p>
        </div>
      </div>

      <div className="section section-sm">
        <div className="container">
          {/* Search row */}
          <div style={{ display:'flex', gap:'0.75rem', alignItems:'center', marginBottom:'1.5rem', flexWrap:'wrap' }}>
            <div className="search-wrap">
              <Search size={15} className="search-icon" />
              <input className="search-input" placeholder="Search pieces..." value={search}
                onChange={e => { setSearch(e.target.value); setPage(1) }} />
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => setShowPriceFilter(f => !f)}>
              <SlidersHorizontal size={14} /> Price
            </button>
            {hasFilter && <button className="btn btn-ghost btn-sm" onClick={clearAll}><X size={13} /> Clear</button>}
          </div>

          {/* Category chips */}
          <div className="filter-bar">
            {CATS.map(c => (
              <button key={c} className={`chip${(c==='All' ? !category : category===c) ? ' active' : ''}`}
                onClick={() => { setCategory(c==='All'?'':c); setPage(1) }}>{c}</button>
            ))}
          </div>

          {/* Price filter */}
          {showPriceFilter && (
            <div style={{ background:'white', border:'1px solid var(--border)', borderRadius:'var(--r)', padding:'1.25rem', marginBottom:'1.5rem', display:'flex', gap:'1rem', flexWrap:'wrap', alignItems:'flex-end' }}>
              <div className="form-group" style={{ marginBottom:0 }}>
                <label className="form-label">Min Price (₦)</label>
                <input className="form-input" type="number" value={minPrice} onChange={e => { setMinPrice(e.target.value); setPage(1) }} placeholder="0" style={{ width:'160px' }} />
              </div>
              <div className="form-group" style={{ marginBottom:0 }}>
                <label className="form-label">Max Price (₦)</label>
                <input className="form-input" type="number" value={maxPrice} onChange={e => { setMaxPrice(e.target.value); setPage(1) }} placeholder="Any" style={{ width:'160px' }} />
              </div>
            </div>
          )}

          {!loading && pagination && (
            <p style={{ fontSize:'0.78rem', color:'var(--text-muted)', marginBottom:'1.5rem' }}>
              {pagination.total} product{pagination.total !== 1 ? 's' : ''}
            </p>
          )}

          {loading ? <Spinner /> : products.length === 0 ? (
            <EmptyState title="No products found" message="Try adjusting your search or filters." />
          ) : (
            <>
              <div className="product-grid">{products.map(p => <ProductCard key={p.id} product={p} />)}</div>
              {pagination?.pages > 1 && (
                <div style={{ display:'flex', justifyContent:'center', gap:'0.5rem', marginTop:'3rem' }}>
                  <button className="btn btn-ghost btn-sm" disabled={page<=1} onClick={() => setPage(p=>p-1)}>← Prev</button>
                  <span style={{ display:'flex', alignItems:'center', fontSize:'0.82rem', color:'var(--text-muted)', padding:'0 1rem' }}>Page {page} of {pagination.pages}</span>
                  <button className="btn btn-ghost btn-sm" disabled={page>=pagination.pages} onClick={() => setPage(p=>p+1)}>Next →</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
