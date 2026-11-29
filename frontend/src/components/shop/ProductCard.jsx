import { useNavigate } from 'react-router-dom'
import { formatCurrency } from '../../utils/format'
import { ImageOff } from 'lucide-react'

export default function ProductCard({ product }) {
  const navigate = useNavigate()
  const colors = Array.isArray(product.available_colors) ? product.available_colors : []

  return (
    <div className="product-card" onClick={() => navigate(`/shop/${product.id}`)}>
      <div className="product-card-img">
        {product.primary_image
          ? <img src={product.primary_image} alt={product.name} loading="lazy" />
          : <div className="product-card-img-placeholder"><ImageOff size={28} /><span>No Image</span></div>
        }
        {product.category && <span className="product-badge">{product.category}</span>}
        <div className="product-card-hover-layer">
          <button className="product-quick-btn" onClick={e => { e.stopPropagation(); navigate(`/shop/${product.id}`) }}>
            View Details
          </button>
        </div>
      </div>
      <div className="product-card-body">
        <div className="product-cat">{product.type || product.category}</div>
        <div className="product-name">{product.name}</div>
        <div className="product-footer">
          <div className="product-price">{formatCurrency(product.price)}</div>
          {colors.length > 0 && (
            <div className="color-dots">
              {colors.slice(0, 4).map(c => (
                <div key={c} className="color-dot" title={c}
                  style={{ background: c.toLowerCase().replace(/\s/g,'') === 'nude' ? '#D4A88E' : c.toLowerCase().replace(/\s/g,'') === 'white' ? '#F5F5F5' : c.toLowerCase() }} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
