import { useState, useEffect, useCallback } from 'react'
import { useOutletContext } from 'react-router-dom'
import api from '../services/api'
import { formatCurrency, formatDateTime } from '../utils/format'
import StatusBadge from '../components/ui/StatusBadge'
import EmptyState from '../components/ui/EmptyState'
import Spinner from '../components/ui/Spinner'
import Pagination from '../components/ui/Pagination'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import toast from 'react-hot-toast'
import { Trash2, Eye, X, User, ExternalLink } from 'lucide-react'

const STATUSES = ['Pending','Confirmed','Processing','Completed','Cancelled']

function RequestDetail({ req, onClose, onStatusChange }) {
  const [status, setStatus] = useState(req.status)
  const [saving, setSaving] = useState(false)

  const updateStatus = async () => {
    setSaving(true)
    try {
      await api.put(`/personal-shopper/admin/${req.id}/status`, { status })
      toast.success('Status updated'); onStatusChange(req.id, status); onClose()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to update') } finally { setSaving(false) }
  }

  return (
    <div className="modal-overlay">
      <div className="modal modal-lg">
        <div className="modal-header">
          <div>
            <h2 className="modal-title">Personal Shopper Request</h2>
            <div style={{ display:'flex', gap:'0.5rem', marginTop:'0.25rem', alignItems:'center' }}>
              <code style={{ fontSize:'0.75rem', color:'var(--gold-muted)' }}>{req.reference_number}</code>
              <span className={`badge-status badge-${req.urgency}`}>{req.urgency}</span>
            </div>
          </div>
          <button className="btn-icon" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="modal-body">
          <div className="card" style={{ marginBottom:'1.25rem', background:'var(--gold-faint)', border:'1px solid var(--gold-muted)' }}>
            <div style={{ fontSize:'0.7rem', color:'var(--gold-muted)', letterSpacing:'0.1em', textTransform:'uppercase', marginBottom:'0.5rem' }}>What they're looking for</div>
            <p style={{ color:'var(--text-primary)', lineHeight:1.6 }}>{req.what_they_want}</p>
            {req.product_link && (
              <a href={req.product_link} target="_blank" rel="noopener noreferrer" style={{ display:'inline-flex', alignItems:'center', gap:'0.3rem', fontSize:'0.8rem', color:'var(--gold)', marginTop:'0.75rem' }}>
                <ExternalLink size={12} /> Reference link
              </a>
            )}
          </div>

          <div className="detail-grid">
            <div className="detail-field"><label>Full Name</label><span>{req.full_name}</span></div>
            <div className="detail-field"><label>Phone</label><span>{req.phone}</span></div>
            <div className="detail-field"><label>Email</label><span>{req.email}</span></div>
            <div className="detail-field"><label>Category</label><span>{req.category || '—'}</span></div>
            <div className="detail-field"><label>Budget Range</label>
              <span>{req.budget_min && req.budget_max ? `${formatCurrency(req.budget_min)} – ${formatCurrency(req.budget_max)}` : req.budget_min ? `From ${formatCurrency(req.budget_min)}` : req.budget_max ? `Up to ${formatCurrency(req.budget_max)}` : '—'}</span>
            </div>
            <div className="detail-field"><label>Date Submitted</label><span>{formatDateTime(req.created_at)}</span></div>
            <div className="detail-field" style={{ gridColumn:'1/-1' }}><label>Delivery Address</label><span>{req.delivery_address}, {req.city}, {req.state}</span></div>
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

export default function PersonalShopper() {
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
      const res = await api.get('/personal-shopper/admin', { params })
      setRequests(res.data.data.requests)
      setPagination(res.data.data.pagination)
    } catch { toast.error('Failed to load') } finally { setLoading(false) }
  }, [page, statusFilter, urgencyFilter])

  useEffect(() => { load() }, [load])

  const view = async (req) => {
    try {
      const res = await api.get(`/personal-shopper/admin/${req.id}`)
      setSelected(res.data.data)
    } catch { toast.error('Failed to load details') }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await api.delete(`/personal-shopper/admin/${deleteTarget.id}`)
      toast.success('Request deleted'); setDeleteTarget(null); load(); refreshStats()
    } catch { toast.error('Failed to delete') } finally { setDeleting(false) }
  }

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Personal Shopper</h1><p className="page-subtitle">Custom shopping requests from customers</p></div>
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
        <EmptyState icon={User} title="No requests yet" message="Personal shopper requests will appear here." />
      ) : (
        <>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Reference</th><th>Customer</th><th>Category</th><th>Budget</th><th>Urgency</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
              <tbody>
                {requests.map(r => (
                  <tr key={r.id}>
                    <td className="td-ref">{r.reference_number}</td>
                    <td className="td-name">{r.full_name}</td>
                    <td style={{ fontSize:'0.825rem', color:'var(--text-secondary)' }}>{r.category || '—'}</td>
                    <td style={{ fontSize:'0.825rem', fontFamily:'monospace' }}>
                      {r.budget_min || r.budget_max ? `${r.budget_min ? formatCurrency(r.budget_min) : '?'} – ${r.budget_max ? formatCurrency(r.budget_max) : '?'}` : '—'}
                    </td>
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
