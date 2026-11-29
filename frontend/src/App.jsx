import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { CartProvider } from './context/CartContext'
import Layout from './components/layout/Layout'
import Home from './pages/Home'
import Shop from './pages/Shop'
import ProductDetail from './pages/ProductDetail'
import OtherStores from './pages/OtherStores'
import PersonalShopper from './pages/PersonalShopper'
import Checkout from './pages/Checkout'

export default function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/shop/:id" element={<ProductDetail />} />
            <Route path="/other-stores" element={<OtherStores />} />
            <Route path="/personal-shopper" element={<PersonalShopper />} />
            <Route path="/checkout" element={<Checkout />} />
          </Route>
        </Routes>
        <Toaster
          position="bottom-center"
          toastOptions={{
            style: {
              background: 'var(--plum-deep)',
              color: '#FFF8F9',
              fontFamily: "'DM Sans', system-ui, sans-serif",
              fontSize: '0.875rem',
              borderRadius: '100px',
              padding: '0.75rem 1.5rem',
              border: '1px solid rgba(232,84,122,0.2)',
            },
            success: { iconTheme: { primary: 'var(--pink)', secondary: 'var(--plum-deep)' } },
            error: { iconTheme: { primary: '#ff6b6b', secondary: '#fff' } },
          }}
        />
      </CartProvider>
    </BrowserRouter>
  )
}
