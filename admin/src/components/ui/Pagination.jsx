import { ChevronLeft, ChevronRight } from 'lucide-react'
export default function Pagination({ pagination, onPage }) {
  if (!pagination || pagination.pages <= 1) return null
  const { page, pages, total, limit } = pagination
  const start = (page - 1) * limit + 1
  const end = Math.min(page * limit, total)
  // Up to 7 page numbers, centred on the current page
  const first = Math.max(1, Math.min(page - 3, pages - 6))
  return (
    <div className="pagination">
      <span style={{ marginRight: '0.5rem' }}>{start}–{end} of {total}</span>
      <button className="page-btn" onClick={() => onPage(page - 1)} disabled={page <= 1}><ChevronLeft size={14} /></button>
      {Array.from({ length: Math.min(pages, 7) }, (_, i) => {
        const p = first + i
        return <button key={p} className={`page-btn ${p === page ? 'active' : ''}`} onClick={() => onPage(p)}>{p}</button>
      })}
      <button className="page-btn" onClick={() => onPage(page + 1)} disabled={page >= pages}><ChevronRight size={14} /></button>
    </div>
  )
}
