import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useCart } from '../lib/cart-context'
import { useAuth } from '../lib/auth-context'

export default function Header() {
  const [text, setText] = useState('')
  const location = useLocation()
  const [params] = useSearchParams()

  // On the search page, show the current search in the box. On other pages, clear it.
  useEffect(() => {
    setText(location.pathname === '/search' ? (params.get('q') ?? '') : '')
  }, [location.pathname, params])

  const navigate = useNavigate()
  const { count } = useCart()
  const { user, logout } = useAuth()

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    const q = text.trim()
    if (q.length >= 2) navigate(`/search?q=${encodeURIComponent(q)}`)
  }

  return (
    <header className="bg-brand-header">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
        <Link to="/" className="text-2xl font-extrabold text-white">
          Key<span className="text-brand-accent">Market</span>
        </Link>

        <form onSubmit={handleSearch} className="flex-1">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Search games, gift cards..."
            className="w-full rounded-full bg-white px-5 py-2 text-black outline-none focus:ring-2 focus:ring-brand-primary"
          />
        </form>

        <nav className="flex items-center gap-5 text-sm font-semibold">
          <Link to="/store" className="hover:text-brand-accent">Store</Link>
          <Link to="/cart" className="hover:text-brand-accent">
            Cart
            {count > 0 && (
              <span className="ml-1 rounded-full bg-brand-accent px-2 py-0.5 text-xs font-bold text-black">
                {count}
              </span>
            )}
          </Link>
          <Link to="/orders" className="hover:text-brand-accent">Orders</Link>
          {user ? (
            <>
              <span className="hidden text-brand-muted sm:inline">Hi, {user.name.split(' ')[0]}</span>
              <button
                onClick={async () => {
                  await logout()
                  navigate('/')
                }}
                className="rounded-full bg-brand-header px-4 py-2 ring-1 ring-white/30 hover:opacity-90"
              >
                Sign out
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="rounded-full bg-brand-primary px-4 py-2 hover:opacity-90"
            >
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}