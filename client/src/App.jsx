import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Route, Routes } from 'react-router-dom'
import AdminRoute from './components/AdminRoute.jsx'
import Footer from './components/Footer.jsx'
import Navbar from './components/Navbar.jsx'
import useScrollToTop from './hooks/useScrollToTop.js'
import Admin from './pages/Admin.jsx'
import Auth from './pages/Auth.jsx'
import Cart from './pages/Cart.jsx'
import Collections from './pages/Collections.jsx'
import Home from './pages/Home.jsx'
import NotFound from './pages/NotFound.jsx'
import Product from './pages/Product.jsx'
import { fetchStorefrontSettings } from './redux/slices/storefrontSlice.js'

function App() {
  const dispatch = useDispatch()
  const storefrontStatus = useSelector((state) => state.storefront.status)

  useScrollToTop()

  useEffect(() => {
    if (storefrontStatus === 'idle') {
      dispatch(fetchStorefrontSettings())
    }
  }, [dispatch, storefrontStatus])

  return (
    <div className="app-shell">
      <Navbar />
      <main className="site-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/collections" element={<Collections />} />
          <Route path="/product/:slug" element={<Product />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/auth" element={<Auth />} />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <Admin />
              </AdminRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default App
