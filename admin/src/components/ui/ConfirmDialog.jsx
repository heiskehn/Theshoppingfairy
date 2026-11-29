import { AlertTriangle } from 'lucide-react'
export default function ConfirmDialog({ title, message, onConfirm, onCancel, loading }) {
  return (
    <div className="modal-overlay">
      <div className="confirm-dialog">
        <div style={{ display:'flex', justifyContent:'center', marginBottom:'1rem' }}>
          <AlertTriangle size={40} color="var(--status-cancelled)" />
        </div>
        <h3>{title || 'Are you sure?'}</h3>
        <p>{message || 'This action cannot be undone.'}</p>
        <div className="confirm-dialog-actions">
          <button className="btn btn-ghost" onClick={onCancel} disabled={loading}>Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={loading}>
            {loading ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  )
}
