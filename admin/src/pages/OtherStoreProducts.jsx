import { useState, useEffect, useCallback } from 'react'
import api from '../services/api'
import { formatCurrency, truncate } from '../utils/format'
import EmptyState from '../components/ui/EmptyState'
import Spinner from '../components/ui/Spinner'
import Pagination from '../components/ui/Pagination'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import toast from 'react-hot-toast'
import { Plus, Search, Pencil, Trash2, X, ExternalLink, Upload } from 'lucide-react'
import { useDropzone } from 'react-dropzone'

function ProductModal({ product, onClose, onSaved }) {
  const editing = !!product?.id
  const [form, setForm] = useState({
    name: product?.name || '', store_name: product?.store_name || '', store_link: product?.store_link || '',
    category: product?.category || '', estimated_price: product?.estimated_price || '', is_active: Boolean(product?.is_active ?? true),
  })
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: f => setFile(f[0]),
    accept: { 'image/*': [] }, maxFiles: 1,
  })

  const submit = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => fd.append(k, v))
      if (file) fd.append('image', file)
      if (editing) {
        await api.put(`/other-stores/admin/products/${product.id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        toast.success('Product updated!')
      } else {
        await api.post('/other-stores/admin/products', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        toast.success('Product added!')
      }
      onSaved(); onClose()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save') } finally { setLoading(false) }
  }

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">{editing ? 'Edit Store Product' : 'Add Store Product'}</h2>
          <button className="btn-icon" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={submit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Product Name *</label>
              <input className="form-input" required value={form.name} onChange={e => setForm(f => ({...f, name:e.target.value}))} placeholder="e.g. Zara Pleated Midi Skirt" />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Store Name *</label>
                <input className="form-input" required value={form.store_name} onChange={e => setForm(f => ({...f, store_name:e.target.value}))} placeholder="e.g. Zara, H&M" />
              </div>
              <div className="form-group">
                <label className="form-label">Estimated Price (₦)</label>
                <input className="form-input" type="number" min="0" value={form.estimated_price} onChange={e => setForm(f => ({...f, estimated_price:e.target.value}))} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Store Link (URL)</label>
              <input className="form-input" type="url" value={form.store_link} onChange={e => setForm(f => ({...f, store_link:e.target.value}))} placeholder="https://www.zara.com/..." />
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <input className="form-input" value={form.category} onChange={e => setForm(f => ({...f, category:e.target.value}))} placeholder="e.g. Clothes, Shoes" />
            </div>
            <div className="form-group">
              <label className="form-label">Product Image</label>
              {editing && product.image_url && !file && (
                <img src={product.image_url} alt="" style={{ width:80, height:80, objectFit:'cover', borderRadius:'var(--radius-sm)', marginBottom:'0.5rem', border:'1px solid var(--border)' }} />
              )}
              <div {...getRootProps()} className={`dropzone ${isDragActive ? 'active' : ''}`} style={{ padding:'1rem' }}>
                <input {...getInputProps()} />
                {file ? <p>Selected: {file.name}</p> : <><Upload size={16} style={{ margin:'0 auto 0.25rem', display:'block' }} /><p>{editing ? 'Upload new image to replace' : 'Upload product image'}</p></>}
              </div>
            </div>
            <label style={{ display:'flex', alignItems:'center', gap:'0.5rem', cursor:'pointer' }}>
              <input type="checkbox" checked={form.is_active} onChange={e => setForm(f => ({...f, is_active:e.target.checked}))} />
              <span className="form-label" style={{ margin:0 }}>Active (visible to customers)</span>
            </label>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : editing ? 'Update' : 'Add Product'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function OtherStoreProducts() {
  const [products, setProducts] = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [modal, setModal] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get('/other-stores/admin/products', { params: { page, limit: 15 } })
      setProducts(res.data.data.products)
      setPagination(res.data.data.pagination)
    } catch { toast.error('Failed to load') } finally { setLoading(false) }
  }, [page])

  useEffect(() => { load() }, [load])

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await api.delete(`/other-stores/admin/products/${deleteTarget.id}`)
      toast.success('Product deleted'); setDeleteTarget(null); load()
    } catch { toast.error('Failed to delete') } finally { setDeleting(false) }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Other Store Products</h1>
          <p className="page-subtitle">Products from external stores that you can source for customers</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal('create')}><Plus size={16} /> Add Product</button>
      </div>

      {loading ? <Spinner /> : products.length === 0 ? (
        <EmptyState title="No store products" message="Add products from external stores." action={<button className="btn btn-primary" onClick={() => setModal('create')}><Plus size={16} /> Add Product</button>} />
      ) : (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Image</th><th>Name</th><th>Store</th><th>Category</th><th>Est. Price</th><th>Link</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id}>
                    <td>{p.image_url ? <img src={p.image_url} alt="" style={{ width:44, height:44, objectFit:'cover', borderRadius:'var(--radius-sm)', border:'1px solid var(--border)' }} /> : <div style={{ width:44, height:44, background:'var(--bg-elevated)', borderRadius:'var(--radius-sm)' }} />}</td>
                    <td className="td-name">{truncate(p.name, 30)}</td>
                    <td style={{ color:'var(--text-secondary)', fontSize:'0.875rem' }}>{p.store_name}</td>
                    <td style={{ color:'var(--text-muted)', fontSize:'0.8rem' }}>{p.category || '—'}</td>
                    <td style={{ fontFamily:'monospace', fontSize:'0.875rem' }}>{p.estimated_price ? formatCurrency(p.estimated_price) : '—'}</td>
                    <td>{p.store_link ? <a href={p.store_link} target="_blank" rel="noopener noreferrer" style={{ color:'var(--gold)', display:'flex', alignItems:'center', gap:'0.25rem', fontSize:'0.8rem' }}><ExternalLink size={12} /> Visit</a> : '—'}</td>
                    <td><span className={`badge-status ${p.is_active ? 'badge-Confirmed' : 'badge-Cancelled'}`}>{p.is_active ? 'Active' : 'Hidden'}</span></td>
                    <td>
                      <div style={{ display:'flex', gap:'0.4rem' }}>
                        <button className="btn-icon" onClick={() => setModal(p)}><Pencil size={15} /></button>
                        <button className="btn-icon" style={{ color:'var(--status-cancelled)', borderColor:'var(--status-cancelled)' }} onClick={() => setDeleteTarget(p)}><Trash2 size={15} /></button>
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
