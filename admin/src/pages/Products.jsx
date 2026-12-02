import { useState, useEffect, useCallback } from 'react'
import ColourValues from '../components/ui/ColourValues'
import api from '../services/api'
import { formatCurrency, truncate } from '../utils/format'
import StatusBadge from '../components/ui/StatusBadge'
import EmptyState from '../components/ui/EmptyState'
import Spinner from '../components/ui/Spinner'
import Pagination from '../components/ui/Pagination'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import TagsInput from '../components/ui/TagsInput'
import toast from 'react-hot-toast'
import { Plus, Search, Pencil, Trash2, Eye, EyeOff, X, Upload } from 'lucide-react'
import { useDropzone } from 'react-dropzone'

const CATEGORIES = ['Clothes', 'Bags', 'Shoes', 'Wrist Watches']

function ImageDropzone({ files, onDrop, onRemove }) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: acceptedFiles => onDrop(acceptedFiles),
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] },
    maxFiles: 10,
  })
  return (
    <div>
      <div {...getRootProps()} className={`dropzone ${isDragActive ? 'active' : ''}`}>
        <input {...getInputProps()} />
        <Upload size={20} style={{ margin: '0 auto 0.5rem', display:'block' }} />
        <p>Drag images here or click to upload</p>
        <p style={{ fontSize:'0.75rem', marginTop:'0.25rem' }}>JPEG, PNG, WEBP · Max 5MB · Up to 10 images</p>
      </div>
      {files.length > 0 && (
        <div className="image-preview-grid">
          {files.map((f, i) => (
            <div key={i} className={`image-preview ${i === 0 ? 'primary' : ''}`}>
              <img src={URL.createObjectURL(f)} alt="" />
              <button className="remove-btn" type="button" onClick={() => onRemove(i)}>✕</button>
              {i === 0 && <div className="primary-badge">PRIMARY</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const defaultForm = { name:'', category:'', type:'', price:'', description:'', stock_quantity:'0', available_sizes:[], available_colors:[], color_swatches:{}, is_active:true }

function ProductModal({ product, onClose, onSaved }) {
  const editing = !!product?.id
  const [form, setForm] = useState(editing ? {
    name: product.name, category: product.category, type: product.type || '', price: product.price,
    description: product.description || '', stock_quantity: product.stock_quantity,
    available_sizes: product.available_sizes || [], available_colors: product.available_colors || [],
    color_swatches: product.color_swatches || {}, is_active: Boolean(product.is_active)
  } : defaultForm)
  const [files, setFiles] = useState([])
  const [existingImages, setExistingImages] = useState([])
  const [loading, setLoading] = useState(false)

  // The product list only carries the main picture, so fetch the full set
  const loadImages = useCallback(async () => {
    try {
      const res = await api.get(`/products/admin/${product.id}`)
      setExistingImages(res.data.data.images)
    } catch { toast.error('Failed to load images') }
  }, [product?.id])

  useEffect(() => { if (editing) loadImages() }, [editing, loadImages])

  const submit = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => {
        if (v !== null && typeof v === 'object') fd.append(k, JSON.stringify(v))
        else fd.append(k, v)
      })
      files.forEach(f => fd.append('images', f))

      if (editing) {
        await api.put(`/products/${product.id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        toast.success('Product updated!')
      } else {
        await api.post('/products', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        toast.success('Product created!')
      }
      onSaved()
      onClose()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product')
    } finally { setLoading(false) }
  }

  const deleteImage = async (imgId) => {
    try {
      await api.delete(`/products/images/${imgId}`)
      toast.success('Image removed')
      await loadImages()
      onSaved()
    } catch { toast.error('Failed to remove image') }
  }

  const setPrimary = async (imgId) => {
    try {
      await api.put(`/products/images/${imgId}/primary`)
      await loadImages()
      onSaved()
    } catch { toast.error('Failed to set primary') }
  }

  return (
    <div className="modal-overlay">
      <div className="modal modal-lg">
        <div className="modal-header">
          <h2 className="modal-title">{editing ? 'Edit Product' : 'New Product'}</h2>
          <button className="btn-icon" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={submit}>
          <div className="modal-body">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Product Name *</label>
                <input className="form-input" required value={form.name} onChange={e => setForm(f => ({...f, name:e.target.value}))} placeholder="e.g. Linen Co-ord Set" />
              </div>
              <div className="form-group">
                <label className="form-label">Category *</label>
                <select className="form-input form-select" required value={form.category} onChange={e => setForm(f => ({...f, category:e.target.value}))}>
                  <option value="">Select category</option>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Type</label>
                <input className="form-input" value={form.type} onChange={e => setForm(f => ({...f, type:e.target.value}))} placeholder="e.g. Two-piece Set, Crossbody" />
              </div>
              <div className="form-group">
                <label className="form-label">Price (₦) *</label>
                <input className="form-input" type="number" required min="0" step="0.01" value={form.price} onChange={e => setForm(f => ({...f, price:e.target.value}))} placeholder="0.00" />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Stock Quantity</label>
                <input className="form-input" type="number" min="0" step="1" value={form.stock_quantity} onChange={e => setForm(f => ({...f, stock_quantity:e.target.value}))} />
                <div className="form-hint">Customers see "Sold out" at 0</div>
              </div>
              <div className="form-group" style={{ display:'flex', flexDirection:'column', justifyContent:'flex-end' }}>
                <label style={{ display:'flex', alignItems:'center', gap:'0.5rem', cursor:'pointer', paddingBottom:'0.65rem' }}>
                  <input type="checkbox" checked={form.is_active} onChange={e => setForm(f => ({...f, is_active:e.target.checked}))} />
                  <span className="form-label" style={{ margin:0 }}>Active (visible to customers)</span>
                </label>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-input" value={form.description} onChange={e => setForm(f => ({...f, description:e.target.value}))} placeholder="Product description..." />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Available Sizes</label>
                <TagsInput value={form.available_sizes} onChange={v => setForm(f => ({...f, available_sizes:v}))} placeholder="Type size, press Enter (e.g. S, M, L, 38)" />
                <div className="form-hint">Type a size and press Enter</div>
              </div>
              <div className="form-group">
                <label className="form-label">Available Colors</label>
                <TagsInput value={form.available_colors} onChange={v => setForm(f => ({...f, available_colors:v}))} placeholder="Type color, press Enter (e.g. Black, Nude)" />
              </div>
            </div>

            <ColourValues colours={form.available_colors} swatches={form.color_swatches} onChange={v => setForm(f => ({...f, color_swatches:v}))} />

            {editing && existingImages.length > 0 && (
              <div className="form-group">
                <label className="form-label">Existing Images</label>
                <div className="image-preview-grid">
                  {existingImages.map(img => (
                    <div key={img.id} className={`image-preview ${img.is_primary ? 'primary' : ''}`}>
                      <img src={img.image_url} alt="" />
                      <button className="remove-btn" type="button" onClick={() => deleteImage(img.id)}>✕</button>
                      {img.is_primary && <div className="primary-badge">PRIMARY</div>}
                      {!img.is_primary && (
                        <button type="button" onClick={() => setPrimary(img.id)} style={{ position:'absolute', bottom:0, left:0, right:0, background:'rgba(0,0,0,0.6)', color:'white', border:'none', fontSize:'0.6rem', padding:'2px', cursor:'pointer' }}>
                          Set Primary
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">{editing ? 'Add More Images' : 'Product Images'}</label>
              <ImageDropzone files={files} onDrop={f => setFiles(prev => [...prev, ...f].slice(0, 10))} onRemove={i => setFiles(prev => prev.filter((_, idx) => idx !== i))} />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : editing ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Products() {
  const [products, setProducts] = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [page, setPage] = useState(1)
  const [modal, setModal] = useState(null) // null | 'create' | product
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit: 15 }
      if (search) params.search = search
      if (category) params.category = category
      const res = await api.get('/products/admin/all', { params })
      setProducts(res.data.data.products)
      setPagination(res.data.data.pagination)
    } catch { toast.error('Failed to load products') } finally { setLoading(false) }
  }, [page, search, category])

  useEffect(() => { load() }, [load])

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await api.delete(`/products/${deleteTarget.id}`)
      toast.success('Product deleted')
      setDeleteTarget(null)
      load()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to delete product') } finally { setDeleting(false) }
  }

  const toggleActive = async (product) => {
    try {
      await api.put(`/products/${product.id}`, { is_active: !product.is_active })
      toast.success(`Product ${!product.is_active ? 'activated' : 'deactivated'}`)
      load()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to update') }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Shop Products</h1>
          <p className="page-subtitle">Manage your boutique inventory</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal('create')}><Plus size={16} /> Add Product</button>
      </div>

      <div className="filter-bar">
        <div className="search-wrap">
          <Search size={15} className="icon" />
          <input className="search-input" placeholder="Search products..." value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
        </div>
        <select className="form-input form-select" style={{ width:'auto', minWidth:'160px' }} value={category} onChange={e => { setCategory(e.target.value); setPage(1) }}>
          <option value="">All Categories</option>
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>

      {loading ? <Spinner /> : products.length === 0 ? (
        <EmptyState title="No products found" message="Create your first product to get started." action={<button className="btn btn-primary" onClick={() => setModal('create')}><Plus size={16} /> Add Product</button>} />
      ) : (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id}>
                    <td>
                      {p.primary_image ? (
                        <img src={p.primary_image} alt={p.name} style={{ width:48, height:48, objectFit:'cover', borderRadius:'var(--radius-sm)', border:'1px solid var(--border)' }} />
                      ) : (
                        <div style={{ width:48, height:48, background:'var(--bg-elevated)', borderRadius:'var(--radius-sm)', border:'1px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'center', color:'var(--text-muted)', fontSize:'0.65rem' }}>No img</div>
                      )}
                    </td>
                    <td className="td-name">{truncate(p.name, 35)}</td>
                    <td><span style={{ fontSize:'0.78rem', color:'var(--text-secondary)' }}>{p.category}</span></td>
                    <td style={{ fontFamily:'monospace', fontSize:'0.875rem' }}>{formatCurrency(p.price)}</td>
                    <td>{p.stock_quantity}</td>
                    <td><span className={`badge-status ${p.is_active ? 'badge-Confirmed' : 'badge-Cancelled'}`}>{p.is_active ? 'Active' : 'Hidden'}</span></td>
                    <td>
                      <div style={{ display:'flex', gap:'0.4rem' }}>
                        <button className="btn-icon" title={p.is_active ? 'Hide' : 'Show'} onClick={() => toggleActive(p)}>{p.is_active ? <EyeOff size={15} /> : <Eye size={15} />}</button>
                        <button className="btn-icon" title="Edit" onClick={() => setModal(p)}><Pencil size={15} /></button>
                        <button className="btn-icon" title="Delete" style={{ color:'var(--status-cancelled)', borderColor:'var(--status-cancelled)' }} onClick={() => setDeleteTarget(p)}><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination pagination={pagination} onPage={setPage} />
        </>
      )}

      {modal && <ProductModal product={modal === 'create' ? null : modal} onClose={() => setModal(null)} onSaved={load} />}
      {deleteTarget && <ConfirmDialog title="Delete Product?" message={`"${deleteTarget.name}" will be permanently deleted.`} onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} loading={deleting} />}
    </div>
  )
}
