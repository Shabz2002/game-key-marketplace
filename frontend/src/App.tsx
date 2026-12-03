import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import PlaceholderPage from './pages/PlaceholderPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/store" element={<PlaceholderPage />} />
        <Route path="/search" element={<PlaceholderPage />} />
        <Route path="/product/:slug" element={<PlaceholderPage />} />
        <Route path="/cart" element={<PlaceholderPage />} />
        <Route path="/checkout" element={<PlaceholderPage />} />
        <Route path="/orders" element={<PlaceholderPage />} />
        <Route path="/orders/:id" element={<PlaceholderPage />} />
        <Route path="/login" element={<PlaceholderPage />} />
        <Route path="/register" element={<PlaceholderPage />} />
      </Route>
    </Routes>
  )
}