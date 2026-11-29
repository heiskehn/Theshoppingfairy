import { PackageOpen } from 'lucide-react'
export default function EmptyState({ icon: Icon = PackageOpen, title = 'Nothing here yet', message = '', action }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon"><Icon size={48} /></div>
      <h3>{title}</h3>
      {message && <p>{message}</p>}
      {action}
    </div>
  )
}
