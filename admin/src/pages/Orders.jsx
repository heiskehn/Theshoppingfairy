import { useState, useEffect, useCallback } from 'react'
import { useOutletContext } from 'react-router-dom'
import api from '../services/api'
import { formatCurrency, formatDateTime, truncate } from '../utils/format'
import StatusBadge from '../components/ui/StatusBadge'
import EmptyState from '../components/ui/EmptyState'
import Spinner from '../components/ui/Spinner'
import Pagination from '../components/ui/Pagination'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import toast from 'react-hot-toast'
import { Search, Trash2, Eye, X, ShoppingBag } from 'lucide-react'

const STATUSES = ['Pending','Confirmed','Processing','Shipped','Completed','Cancelled']

function OrderDetail({ order, onClose, onStatusChange }) {
  const [status, setStatus] = useState(order.status)
  const [saving, setSaving] = useState(false)

  const updateStatus = async () => {
    setSaving(true)
    try {
      await api.put(`/orders/admin/${order.id}/status`, { status })
      toast.success('Status updated')
      onStatusChange(order.id, status)
      onClose()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to update') } finally { setSaving(false) }
  }

  return (
    <div className="modal-overlay">
      <div className="modal modal-lg">
        <div className="modal-header">
          <div>
            <h2 className="modal-title">Order Details</h2>
            <code style={{ fontSize:'0.75rem', color:'var(--gold-muted)' }}>{order.reference_number}</code>
          </div>
          <button className="btn-icon" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="modal-body">
          <div className="detail-grid" style={{ marginBottom:'1.25rem' }}>
            <div className="detail-field"><label>Customer Name</label><span>{order.full_name}</span></div>
            <div className="detail-field"><label>Email</label><span>{order.email}</span></div>
            <div className="detail-field"><label>Phone</label><span>{order.phone}</span></div>
            <div className="detail-field"><label>Date</label><span>{formatDateTime(order.created_at)}</span></div>
            <div className="detail-field" style={{ gridColumn:'1/-1' }}><label>Delivery Address</label><span>{order.delivery_address}, {order.city}, {order.state}</span></div>
            {order.additional_note && <div className="detail-field" style={{ gridColumn:'1/-1' }}><label>Note</label><p>{order.additional_note}</p></div>}
          </div>
          <hr className="divider" />
          <h3 className="section-title">Order Items</h3>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Product</th><th>Size</th><th>Color</th><th>Qty</th><th>Price</th><th>Subtotal</th></tr></thead>
              <tbody>
                {order.items?.map((item, i) => (
                  <tr key={i}>
                    <td className="td-name">{item.product_name}</td>
                    <td>{item.selected_size || '—'}</td>
                    <td>{item.selected_color || '—'}</td>
                    <td>{item.quantity}</td>
                    <td style={{ fontFamily:'monospace', fontSize:'0.825rem' }}>{formatCurrency(item.product_price)}</td>
                    <td style={{ fontFamily:'monospace', fontSize:'0.825rem', fontWeight:500 }}>{formatCurrency(item.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ textAlign:'right', marginTop:'1rem', fontSize:'1.1rem', fontFamily:'var(--font-display)' }}>
            Total: <strong>{formatCurrency(order.total_amount)}</strong>
          </div>
          <hr className="divider" />
          <div style={{ display:'flex', alignItems:'center', gap:'1rem', flexWrap:'wrap' }}>
            <label className="form-label" style={{ margin:0 }}>Update Status:</label>
            <select className="form-input form-select" style={{ width:'auto', minWidth:180 }} value={status} onChange={e => setStatus(e.target.value)}>
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
            <button className="btn btn-primary btn-sm" onClick={updateStatus} disabled={saving || status === order.status}>
              {saving ? 'Saving...' : 'Save Status'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Orders() {
  const { refreshStats } = useOutletContext()
  const [orders, setOrders] = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit: 15 }
      if (search) params.search = search
      if (statusFilter) params.status = statusFilter
      const res = await api.get('/orders/admin', { params })
      setOrders(res.data.data.orders)
      setPagination(res.data.data.pagination)
    } catch { toast.error('Failed to load orders') } finally { setLoading(false) }
  }, [page, search, statusFilter])

  useEffect(() => { load() }, [load])

  const viewOrder = async (order) => {
    try {
      const res = await api.get(`/orders/admin/${order.id}`)
      setSelected(res.data.data)
    } catch { toast.error('Failed to load order details') }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await api.delete(`/orders/admin/${deleteTarget.id}`)
      toast.success('Order deleted'); setDeleteTarget(null); load(); refreshStats()
    } catch { toast.error('Failed to delete') } finally { setDeleting(false) }
  }

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Shop Orders</h1><p className="page-subtitle">Purchase requests from your shop</p></div>
      </div>
      <div className="filter-bar">
        <div className="search-wrap">
          <Search size={15} className="icon" />
          <input className="search-input" placeholder="Search by name, ref, email..." value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
        </div>
        <select className="form-input form-select" style={{ width:'auto', minWidth:160 }} value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1) }}>
          <option value="">All Statuses</option>
          {STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      {loading ? <Spinner /> : orders.length === 0 ? (
        <EmptyState icon={ShoppingBag} title="No orders yet" message="Orders will appear here when customers submit purchase requests." />
      ) : (
        <>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Reference</th><th>Customer</th><th>Email</th><th>Total</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id}>
                    <td className="td-ref">{o.reference_number}</td>
                    <td className="td-name">{o.full_name}</td>
                    <td style={{ color:'var(--text-secondary)', fontSize:'0.825rem' }}>{o.email}</td>
                    <td style={{ fontFamily:'monospace', fontWeight:500 }}>{formatCurrency(o.total_amount)}</td>
                    <td><StatusBadge status={o.status} /></td>
                    <td style={{ fontSize:'0.78rem', color:'var(--text-muted)', whiteSpace:'nowrap' }}>{formatDateTime(o.created_at)}</td>
                    <td>
                      <div style={{ display:'flex', gap:'0.4rem' }}>
                        <button className="btn-icon" onClick={() => viewOrder(o)}><Eye size={15} /></button>
                        <button className="btn-icon" style={{ color:'var(--status-cancelled)', borderColor:'var(--status-cancelled)' }} onClick={() => setDeleteTarget(o)}><Trash2 size={15} /></button>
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

      {selected && <OrderDetail order={selected} onClose={() => setSelected(null)} onStatusChange={(id, s) => { setOrders(os => os.map(o => o.id === id ? {...o, status:s} : o)); refreshStats() }} />}
      {deleteTarget && <ConfirmDialog title="Delete Order?" message={`Order ${deleteTarget.reference_number} will be permanently deleted.`} onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} loading={deleting} />}
    </div>
  )
}
