import { useState, useEffect, useCallback } from 'react'
import { useOutletContext } from 'react-router-dom'
import api from '../services/api'
import { formatDateTime } from '../utils/format'
import StatusBadge from '../components/ui/StatusBadge'
import EmptyState from '../components/ui/EmptyState'
import Spinner from '../components/ui/Spinner'
import Pagination from '../components/ui/Pagination'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import toast from 'react-hot-toast'
import { Search, Trash2, Eye, X, Store, ExternalLink } from 'lucide-react'

const STATUSES = ['Pending','Confirmed','Processing','Completed','Cancelled']

function RequestDetail({ req, onClose, onStatusChange }) {
  const [status, setStatus] = useState(req.status)
  const [saving, setSaving] = useState(false)

  const updateStatus = async () => {
    setSaving(true)
    try {
      await api.put(`/other-stores/admin/requests/${req.id}/status`, { status })
      toast.success('Status updated'); onStatusChange(req.id, status); onClose()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to update') } finally { setSaving(false) }
  }

  return (
    <div className="modal-overlay">
      <div className="modal modal-lg">
        <div className="modal-header">
          <div>
            <h2 className="modal-title">Other Store Request</h2>
            <div style={{ display:'flex', gap:'0.5rem', marginTop:'0.25rem', alignItems:'center' }}>
              <code style={{ fontSize:'0.75rem', color:'var(--gold-muted)' }}>{req.reference_number}</code>
              <span className={`badge-status badge-${req.urgency}`}>{req.urgency}</span>
            </div>
          </div>
          <button className="btn-icon" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="modal-body">
          {req.product_name && (
            <div className="card" style={{ marginBottom:'1.25rem', background:'var(--bg-elevated)' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                <div>
                  <div style={{ fontSize:'0.7rem', color:'var(--text-muted)', letterSpacing:'0.1em', textTransform:'uppercase' }}>Requested Product</div>
                  <div style={{ fontWeight:500, marginTop:'0.25rem' }}>{req.product_name}</div>
                  <div style={{ fontSize:'0.825rem', color:'var(--text-secondary)' }}>{req.store_name}</div>
                </div>
                {req.store_link && <a href={req.store_link} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm"><ExternalLink size={13} /> Visit Store</a>}
              </div>
            </div>
          )}
          <div className="detail-grid">
            <div className="detail-field"><label>Full Name</label><span>{req.full_name}</span></div>
            <div className="detail-field"><label>Phone</label><span>{req.phone}</span></div>
            <div className="detail-field"><label>Email</label><span>{req.email}</span></div>
            <div className="detail-field"><label>Date Submitted</label><span>{formatDateTime(req.created_at)}</span></div>
            <div className="detail-field" style={{ gridColumn:'1/-1' }}><label>Delivery Address</label><span>{req.delivery_address}, {req.city}, {req.state}</span></div>
            <div className="detail-field"><label>Size</label><span>{req.selected_size || '—'}</span></div>
            <div className="detail-field"><label>Color</label><span>{req.selected_color || '—'}</span></div>
            {req.additional_details && <div className="detail-field" style={{ gridColumn:'1/-1' }}><label>Additional Details</label><p>{req.additional_details}</p></div>}
          </div>
          <hr className="divider" />
          <div style={{ display:'flex', alignItems:'center', gap:'1rem', flexWrap:'wrap' }}>
            <label className="form-label" style={{ margin:0 }}>Update Status:</label>
            <select className="form-input form-select" style={{ width:'auto', minWidth:180 }} value={status} onChange={e => setStatus(e.target.value)}>
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
            <button className="btn btn-primary btn-sm" onClick={updateStatus} disabled={saving || status === req.status}>{saving ? 'Saving...' : 'Save Status'}</button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function OtherStoreRequests() {
  const { refreshStats } = useOutletContext()
  const [requests, setRequests] = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')
  const [urgencyFilter, setUrgencyFilter] = useState('')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit: 15 }
      if (statusFilter) params.status = statusFilter
      if (urgencyFilter) params.urgency = urgencyFilter
      const res = await api.get('/other-stores/admin/requests', { params })
      setRequests(res.data.data.requests)
      setPagination(res.data.data.pagination)
    } catch { toast.error('Failed to load') } finally { setLoading(false) }
  }, [page, statusFilter, urgencyFilter])

  useEffect(() => { load() }, [load])

  const view = async (req) => {
    try {
      const res = await api.get(`/other-stores/admin/requests/${req.id}`)
      setSelected(res.data.data)
    } catch { toast.error('Failed to load details') }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await api.delete(`/other-stores/admin/requests/${deleteTarget.id}`)
      toast.success('Request deleted'); setDeleteTarget(null); load(); refreshStats()
    } catch { toast.error('Failed to delete') } finally { setDeleting(false) }
  }

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Other Store Requests</h1><p className="page-subtitle">"Get it for me" requests from external store products</p></div>
      </div>
      <div className="filter-bar">
        <select className="form-input form-select" style={{ width:'auto', minWidth:160 }} value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1) }}>
          <option value="">All Statuses</option>
          {STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
        <select className="form-input form-select" style={{ width:'auto', minWidth:140 }} value={urgencyFilter} onChange={e => { setUrgencyFilter(e.target.value); setPage(1) }}>
          <option value="">All Urgency</option>
          <option>Urgent</option>
          <option>Normal</option>
        </select>
      </div>

      {loading ? <Spinner /> : requests.length === 0 ? (
        <EmptyState icon={Store} title="No requests yet" message="Other store requests will appear here." />
      ) : (
        <>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Reference</th><th>Customer</th><th>Product</th><th>Store</th><th>Urgency</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
              <tbody>
                {requests.map(r => (
                  <tr key={r.id}>
                    <td className="td-ref">{r.reference_number}</td>
                    <td className="td-name">{r.full_name}</td>
                    <td style={{ fontSize:'0.825rem', color:'var(--text-secondary)' }}>{r.product_name || '—'}</td>
                    <td style={{ fontSize:'0.825rem', color:'var(--text-muted)' }}>{r.store_name || '—'}</td>
                    <td><span className={`badge-status badge-${r.urgency}`}>{r.urgency}</span></td>
                    <td><StatusBadge status={r.status} /></td>
                    <td style={{ fontSize:'0.78rem', color:'var(--text-muted)', whiteSpace:'nowrap' }}>{formatDateTime(r.created_at)}</td>
                    <td>
                      <div style={{ display:'flex', gap:'0.4rem' }}>
                        <button className="btn-icon" onClick={() => view(r)}><Eye size={15} /></button>
                        <button className="btn-icon" style={{ color:'var(--status-cancelled)', borderColor:'var(--status-cancelled)' }} onClick={() => setDeleteTarget(r)}><Trash2 size={15} /></button>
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

      {selected && <RequestDetail req={selected} onClose={() => setSelected(null)} onStatusChange={(id, s) => { setRequests(rs => rs.map(r => r.id === id ? {...r, status:s} : r)); refreshStats() }} />}
      {deleteTarget && <ConfirmDialog title="Delete Request?" message={`Request ${deleteTarget.reference_number} will be permanently deleted.`} onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} loading={deleting} />}
    </div>
  )
}
