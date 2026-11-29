import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import AdminLayout from './components/layout/AdminLayout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import OtherStoreProducts from './pages/OtherStoreProducts'
import Orders from './pages/Orders'
import OtherStoreRequests from './pages/OtherStoreRequests'
import PersonalShopper from './pages/PersonalShopper'

function ProtectedRoute({ children }) {
  const { admin, loading } = useAuth()
  if (loading) return <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center' }}><div className="spinner" /></div>
  if (!admin) return <Navigate to="/login" replace />
  return children
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="products" element={<Products />} />
        <Route path="other-store-products" element={<OtherStoreProducts />} />
        <Route path="orders" element={<Orders />} />
        <Route path="other-store-requests" element={<OtherStoreRequests />} />
        <Route path="personal-shopper" element={<PersonalShopper />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            style: { background:'#1c1c22', color:'#f0ede8', border:'1px solid #2a2a33', fontFamily:'DM Sans, system-ui, sans-serif', fontSize:'0.875rem' },
            success: { iconTheme: { primary:'#c9a96e', secondary:'#0f0f11' } },
            error: { iconTheme: { primary:'#fc8181', secondary:'#0f0f11' } },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  )
}
