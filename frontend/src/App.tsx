import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import PlaceholderPage from './pages/PlaceholderPage'
import StorePage from './pages/StorePage'
import SearchPage from './pages/SearchPage'
import ProductPage from './pages/ProductPage'
import CartPage from './pages/CartPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/store" element={<StorePage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/product/:slug" element={<ProductPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<PlaceholderPage />} />
        <Route path="/orders" element={<PlaceholderPage />} />
        <Route path="/orders/:id" element={<PlaceholderPage />} />
        <Route path="/login" element={<PlaceholderPage />} />
        <Route path="/register" element={<PlaceholderPage />} />
      </Route>
    </Routes>
  )
}