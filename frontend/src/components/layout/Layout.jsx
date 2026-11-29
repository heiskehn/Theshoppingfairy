import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import CartDrawer from '../shop/CartDrawer'

export default function Layout() {
  return (
    <>
      <Navbar />
      <div className="page-wrap">
        <Outlet />
      </div>
      <Footer />
      <CartDrawer />
    </>
  )
}
