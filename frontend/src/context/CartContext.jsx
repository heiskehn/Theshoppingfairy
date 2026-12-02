import { createContext, useContext, useState, useEffect } from 'react'

const CartContext = createContext(null)

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem('tsf_cart') || '[]') } catch { return [] }
  })
  const [open, setOpen] = useState(false)

  useEffect(() => {
    localStorage.setItem('tsf_cart', JSON.stringify(items))
  }, [items])

  const addItem = (product, size, color, qty = 1) => {
    const key = `${product.id}-${size}-${color}`
    setItems(prev => {
      const existing = prev.find(i => i.key === key)
      if (existing) return prev.map(i => i.key === key
        ? { ...i, stock: product.stock_quantity, quantity: Math.min(i.quantity + qty, product.stock_quantity ?? Infinity) }
        : i)
      return [...prev, {
        key,
        product_id: product.id,
        name: product.name,
        price: product.price,
        image: product.primary_image || product.images?.[0]?.image_url || null,
        selected_size: size,
        selected_color: color,
        stock: product.stock_quantity,
        quantity: qty,
      }]
    })
    setOpen(true)
  }

  const removeItem = (key) => setItems(prev => prev.filter(i => i.key !== key))

  const updateQty = (key, qty) => {
    if (qty < 1) { removeItem(key); return }
    setItems(prev => prev.map(i => i.key === key ? { ...i, quantity: Math.min(qty, i.stock ?? Infinity) } : i))
  }

  const clearCart = () => setItems([])

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const count = items.reduce((sum, i) => sum + i.quantity, 0)

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQty, clearCart, total, count, open, setOpen }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
