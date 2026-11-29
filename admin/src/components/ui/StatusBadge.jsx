export default function StatusBadge({ status, type = 'status' }) {
  if (!status) return null
  return <span className={`badge-status badge-${status}`}>{status}</span>
}
