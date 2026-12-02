import { useState } from 'react'
import { X } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../services/api'

const FIELDS = [
  ['currentPassword', 'Current password', 'current-password'],
  ['newPassword', 'New password (8 or more characters)', 'new-password'],
  ['confirm', 'Repeat new password', 'new-password'],
]
const empty = { currentPassword: '', newPassword: '', confirm: '' }

export default function ChangePassword({ onClose }) {
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)

  const submit = async e => {
    e.preventDefault()
    if (form.newPassword !== form.confirm) return toast.error('The new passwords do not match')
    setSaving(true)
    try {
      await api.put('/auth/change-password', { currentPassword: form.currentPassword, newPassword: form.newPassword })
      toast.success('Password changed')
      onClose()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password')
    } finally { setSaving(false) }
  }

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">Change Password</h2>
          <button className="btn-icon" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <form onSubmit={submit}>
          <div className="modal-body">
            {FIELDS.map(([key, label, autoComplete]) => (
              <div key={key} className="form-group">
                <label className="form-label" htmlFor={key}>{label}</label>
                <input id={key} className="form-input" type="password" required autoComplete={autoComplete}
                  minLength={key === 'currentPassword' ? undefined : 8}
                  value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} />
              </div>
            ))}
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Change Password'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}
