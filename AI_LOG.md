Step 21: Product page and cart

The product page is the most important page for your idea. It shows the game and a list of offers from different sellers, so the buyer can choose the cheapest one or the most trusted one.

The "Add to cart" button needs a cart, so we build a small cart first. It keeps the items in the browser (localStorage), so the cart stays after a refresh. The backend checks the real price and stock again at checkout, so a changed cart in the browser cannot cheat.

21A. Add types

Open frontend/src/types.ts and add this at the bottom:

ts
export type Seller = {
  id: number
  name: string
  rating: string | number
  sales_count: number
}

export type Offer = {
  id: number
  price: string | number
  region: string
  stock: number
  seller: Seller
  is_cheapest: boolean
  is_top_rated: boolean
}

export type ProductDetail = {
  id: number
  name: string
  slug: string
  description: string | null
  image_url: string | null
  release_date: string | null
  platform: Platform
  offers: Offer[]
}
21B. Cart: the shared definitions

Create frontend/src/lib/cart-context.ts:

ts
import { createContext, useContext } from 'react'

export type CartItem = {
  offerId: number
  productSlug: string
  productName: string
  imageUrl: string | null
  platform: string
  seller: string
  region: string
  price: number
  stock: number
  quantity: number
}

export type CartContextValue = {
  items: CartItem[]
  count: number
  total: number
  addItem: (item: Omit<CartItem, 'quantity'>) => void
  setQuantity: (offerId: number, quantity: number) => void
  removeItem: (offerId: number) => void
  clear: () => void
}

export const CartContext = createContext<CartContextValue | null>(null)

export function useCart(): CartContextValue {
  const value = useContext(CartContext)
  if (!value) throw new Error('useCart must be used inside CartProvider')
  return value
}
21C. Cart: the provider

Create frontend/src/components/CartProvider.tsx:

tsx
import { useEffect, useState, type ReactNode } from 'react'
import { CartContext, type CartItem } from '../lib/cart-context'

const STORAGE_KEY = 'cart'
const MAX_PER_ITEM = 5 // the backend also allows a maximum of 5

function loadCart(): CartItem[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? (JSON.parse(saved) as CartItem[]) : []
  } catch {
    return []
  }
}

export default function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCart)

  // Save the cart every time it changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // Storage can be blocked. The cart still works until the page is refreshed.
    }
  }, [items])

  function limit(item: { stock: number }, quantity: number) {
    return Math.max(1, Math.min(quantity, MAX_PER_ITEM, item.stock))
  }

  function addItem(item: Omit<CartItem, 'quantity'>) {
    setItems((current) => {
      const existing = current.find((i) => i.offerId === item.offerId)
      if (existing) {
        return current.map((i) =>
          i.offerId === item.offerId
            ? { ...i, stock: item.stock, quantity: limit(item, i.quantity + 1) }
            : i,
        )
      }
      return [...current, { ...item, quantity: 1 }]
    })
  }

  function setQuantity(offerId: number, quantity: number) {
    setItems((current) =>
      current.map((i) => (i.offerId === offerId ? { ...i, quantity: limit(i, quantity) } : i)),
    )
  }

  function removeItem(offerId: number) {
    setItems((current) => current.filter((i) => i.offerId !== offerId))
  }

  function clear() {
    setItems([])
  }

  const count = items.reduce((sum, i) => sum + i.quantity, 0)
  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0)

  return (
    <CartContext.Provider value={{ items, count, total, addItem, setQuantity, removeItem, clear }}>
      {children}
    </CartContext.Provider>
  )
}
21D. Turn the cart on

Open frontend/src/main.tsx. Add this import:

tsx
import CartProvider from './components/CartProvider'

Wrap <App /> so it looks like this:

tsx
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <CartProvider>
          <App />
        </CartProvider>
      </BrowserRouter>
    </QueryClientProvider>
21E. Show the cart count in the header

Open frontend/src/components/Header.tsx. Add this import:

tsx
import { useCart } from '../lib/cart-context'

Inside the component (below the useNavigate line) add:

tsx
  const { count } = useCart()

Find the Cart link:

tsx
          <Link to="/cart" className="hover:text-brand-accent">Cart</Link>

Replace it with:

tsx
          <Link to="/cart" className="hover:text-brand-accent">
            Cart
            {count > 0 && (
              <span className="ml-1 rounded-full bg-brand-accent px-2 py-0.5 text-xs font-bold text-black">
                {count}
              </span>
            )}
          </Link>
21F. The product page

Create frontend/src/pages/ProductPage.tsx:

tsx
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { api } from '../lib/api'
import { formatPrice } from '../lib/format'
import { useCart } from '../lib/cart-context'
import type { Offer, ProductDetail } from '../types'

type SortBy = 'price' | 'rating'

export default function ProductPage() {
  const { slug } = useParams()
  const [sortBy, setSortBy] = useState<SortBy>('price')
  const { addItem, items } = useCart()

  const { data: product, isLoading, error, refetch } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => api<ProductDetail>(`/products/${slug}`),
    retry: false, // a missing product should show "not found" at once
  })

  if (isLoading) {
    return (
      <div className="grid animate-pulse gap-8 md:grid-cols-[320px_1fr]">
        <div className="aspect-[4/5] rounded-(--radius-card) bg-brand-card" />
        <div className="space-y-4">
          <div className="h-8 w-2/3 rounded bg-brand-card" />
          <div className="h-4 w-full rounded bg-brand-card" />
          <div className="h-40 w-full rounded bg-brand-card" />
        </div>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="rounded-(--radius-card) bg-brand-card p-10 text-center">
        <p className="text-xl font-bold">Product not found</p>
        <p className="mt-2 text-brand-muted">This product does not exist or was removed.</p>
        <div className="mt-4 flex justify-center gap-3">
          <button
            onClick={() => refetch()}
            className="rounded-full bg-brand-header px-5 py-2 text-sm font-semibold"
          >
            Try again
          </button>
          <Link to="/store" className="rounded-full bg-brand-primary px-5 py-2 text-sm font-semibold">
            Browse the store
          </Link>
        </div>
      </div>
    )
  }

  const offers = [...product.offers].sort((a, b) =>
    sortBy === 'price'
      ? Number(a.price) - Number(b.price)
      : Number(b.seller.rating) - Number(a.seller.rating) ||
        b.seller.sales_count - a.seller.sales_count,
  )

  const lowestPrice = offers.length ? Math.min(...offers.map((o) => Number(o.price))) : null

  function handleAdd(offer: Offer) {
    addItem({
      offerId: offer.id,
      productSlug: product!.slug,
      productName: product!.name,
      imageUrl: product!.image_url,
      platform: product!.platform.name,
      seller: offer.seller.name,
      region: offer.region,
      price: Number(offer.price),
      stock: offer.stock,
    })
  }

  const sortButton = (value: SortBy, label: string) => (
    <button
      onClick={() => setSortBy(value)}
      className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
        sortBy === value ? 'bg-brand-primary' : 'bg-brand-header hover:opacity-80'
      }`}
    >
      {label}
    </button>
  )

  return (
    <div>
      <p className="mb-4 text-sm text-brand-muted">
        <Link to="/store" className="hover:text-white">Store</Link>
        {' / '}
        <Link to={`/store?platform=${product.platform.slug}`} className="hover:text-white">
          {product.platform.name}
        </Link>
        {' / '}
        <span className="text-white">{product.name}</span>
      </p>

      <div className="grid gap-8 md:grid-cols-[320px_1fr]">
        <img
          src={product.image_url ?? ''}
          alt={product.name}
          className="aspect-[4/5] w-full rounded-(--radius-card) object-cover"
        />

        <div>
          <span className="rounded-full bg-brand-primary px-3 py-1 text-xs font-semibold">
            {product.platform.name}
          </span>
          <h1 className="mt-3 text-3xl font-extrabold">{product.name}</h1>

          {lowestPrice !== null && (
            <p className="mt-3 text-brand-muted">
              From <span className="text-3xl font-extrabold text-brand-accent">{formatPrice(lowestPrice)}</span>
              <span className="ml-2 text-sm">
                · {offers.length} {offers.length === 1 ? 'offer' : 'offers'}
              </span>
            </p>
          )}

          <p className="mt-4 text-brand-muted">{product.description}</p>

          {product.release_date && (
            <p className="mt-2 text-sm text-brand-muted">Release date: {product.release_date}</p>
          )}
          <p className="mt-2 text-sm text-brand-muted">
            After payment, the key appears on your order page.
          </p>
        </div>
      </div>

      {/* Offers */}
      <section className="mt-10">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-bold">Compare offers</h2>
          <div className="flex items-center gap-2">
            <span className="text-sm text-brand-muted">Sort by</span>
            {sortButton('price', 'Lowest price')}
            {sortButton('rating', 'Most trusted')}
          </div>
        </div>

        {offers.length === 0 && (
          <div className="rounded-(--radius-card) bg-brand-card p-8 text-center text-brand-muted">
            No offers available right now.
          </div>
        )}

        <div className="space-y-3">
          {offers.map((offer) => {
            const inCart = items.find((i) => i.offerId === offer.id)

            return (
              <div
                key={offer.id}
                className="grid items-center gap-3 rounded-(--radius-card) bg-brand-card p-4 sm:grid-cols-[1fr_auto_auto]"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold">{offer.seller.name}</span>
                    {offer.is_cheapest && (
                      <span className="rounded-md bg-brand-accent px-2 py-0.5 text-xs font-bold text-black">
                        Cheapest
                      </span>
                    )}
                    {offer.is_top_rated && (
                      <span className="rounded-md bg-emerald-400 px-2 py-0.5 text-xs font-bold text-black">
                        Top rated seller
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-brand-muted">
                    ★ {Number(offer.seller.rating).toFixed(2)} ·{' '}
                    {offer.seller.sales_count.toLocaleString('en-US')} sales · Region: {offer.region} ·{' '}
                    {offer.stock <= 3 ? `Only ${offer.stock} left` : 'In stock'}
                  </p>
                </div>

                <p className="text-2xl font-extrabold text-brand-accent">{formatPrice(offer.price)}</p>

                <div className="text-center">
                  <button
                    onClick={() => handleAdd(offer)}
                    className="w-full rounded-full bg-brand-primary px-5 py-2 text-sm font-semibold hover:opacity-90"
                  >
                    Add to cart
                  </button>
                  {inCart && (
                    <p className="mt-1 text-xs text-brand-muted">
                      In cart: {inCart.quantity} ·{' '}
                      <Link to="/cart" className="text-brand-accent hover:underline">
                        View cart
                      </Link>
                    </p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
21G. Connect the route

Open frontend/src/App.tsx. Add this import:

tsx
import ProductPage from './pages/ProductPage'

Change the product route to:

tsx
        <Route path="/product/:slug" element={<ProductPage />} />

Save all files with Ctrl + S.

21H. Test it

With both servers running, click any product card. Check:

You see the image, platform, name, "From €xx" and the description.
Under Compare offers you see 3 to 5 sellers, with rating, sales, region and stock.
The cheapest offer has a yellow Cheapest badge. One offer has a green Top rated seller badge.
Click Most trusted. The order changes to the best-rated sellers first. Click Lowest price to go back.
Click Add to cart. The header Cart shows a yellow number, and the offer shows "In cart: 1".
Click again. The number goes to 2.
Refresh the page. The cart number is still there (it is saved in the browser).
Open http://localhost:5173/product/does-not-exist. You see "Product not found".
Click a breadcrumb like PC. The Store opens, filtered.
What to understand
The page asks your /api/products/{slug} endpoint. "Cheapest" and "Top rated" are decided by the backend. React only shows the badges.
The cart is in React context, so the header, the product page and the cart page all share the same data without passing it around.
The stock and the 5-item limit are checked in the cart for comfort, and again in the backend at checkout for safety. The price in the cart is only for display. The backend reads the real price from the database.
localStorage is wrapped in try/catch, because a browser can block storage, and the app must not crash.
21I. Save to GitHub
cd C:\Users\shabz\projects\game-key-marketplace
git add .
git commit -m "Add product page with offers and cart"
git push

Tell me:

Do you see the offers with the Cheapest and Top rated seller badges?
Does the cart number stay after a refresh?

If a TypeScript or ESLint error appears, send me the message. Next we build the cart page, then login and register pages, then checkout.

actually there are no images

The images are not broken. Those boxes with the game name are the placeholder images I put in the seed data (from placehold.co). Real game covers are protected by copyright, so the brief expects your own placeholders. But a plain colored box with text looks weak, and it also depends on an outside website.

Let's make better ones. We draw the cover in React: a colored gradient (a different color for each game), the game name and a "Digital key" label. This works without the internet and looks more like a real shop.

Step 1: Create the cover component

Create frontend/src/components/CoverArt.tsx:

tsx
type Props = { name: string; className?: string }

// Makes a number from 0 to 359 from the name, so each game always gets the same color
function hueFromText(text: string): number {
  let hash = 0
  for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) % 360
  return hash
}

export default function CoverArt({ name, className = '' }: Props) {
  const hue = hueFromText(name)

  return (
    <div
      role="img"
      aria-label={name}
      className={`flex flex-col items-center justify-center gap-3 overflow-hidden p-4 text-center text-white ${className}`}
      style={{
        background: `linear-gradient(145deg, hsl(${hue} 70% 38%), hsl(${(hue + 50) % 360} 65% 16%))`,
      }}
    >
      <span className="text-xl font-extrabold leading-tight drop-shadow">{name}</span>
      <span className="rounded-full bg-black/30 px-3 py-1 text-xs font-semibold">Digital key</span>
    </div>
  )
}
Step 2: Use it in the product card

Open frontend/src/components/ProductCard.tsx. Add this import at the top:

tsx
import CoverArt from './CoverArt'

Find this block:

tsx
        <img
          src={product.image_url ?? ''}
          alt={product.name}
          className="aspect-[4/5] w-full object-cover"
          loading="lazy"
        />

Replace it with:

tsx
        <CoverArt name={product.name} className="aspect-[4/5] w-full" />
Step 3: Use it on the product page

Open frontend/src/pages/ProductPage.tsx. Add this import at the top:

tsx
import CoverArt from '../components/CoverArt'

Find this block:

tsx
        <img
          src={product.image_url ?? ''}
          alt={product.name}
          className="aspect-[4/5] w-full rounded-(--radius-card) object-cover"
        />

Replace it with:

tsx
        <CoverArt name={product.name} className="aspect-[4/5] w-full rounded-(--radius-card)" />

Save all files with Ctrl + S.

Step 4: Check

Refresh the Store and a product page. Every game should have its own color, with its name in the middle.

We will use the same CoverArt component in the cart and on the order page.

What to write in your README

This is a good point to explain to Eneba:

Game covers are copyrighted, so the shop draws its own placeholder covers (a color from the game name). The image_url column stays in the database, so real images can be added later.

Save to GitHub
cd C:\Users\shabz\projects\game-key-marketplace
git add .
git commit -m "Add generated cover art"
git push

Tell me:

Do the cards now show colored covers?
Do the product page checks from the last step work (the offers, the badges, the cart number after a refresh)?

Then we build the cart page.

yes all working well

Step 22: The cart page

The cart page lists what the buyer picked, lets them change the quantity or remove items, and shows the total. The "Proceed to checkout" button leads to the checkout page, which we build after login.

22A. Create the cart page

Create frontend/src/pages/CartPage.tsx:

tsx
import { Link } from 'react-router-dom'
import CoverArt from '../components/CoverArt'
import { useCart } from '../lib/cart-context'
import { formatPrice } from '../lib/format'

export default function CartPage() {
  const { items, total, count, setQuantity, removeItem, clear } = useCart()

  if (items.length === 0) {
    return (
      <div className="rounded-(--radius-card) bg-brand-card p-10 text-center">
        <h1 className="text-2xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-brand-muted">Find a game and compare offers from different sellers.</p>
        <Link
          to="/store"
          className="mt-4 inline-block rounded-full bg-brand-primary px-5 py-2 text-sm font-semibold"
        >
          Browse the store
        </Link>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Cart ({count})</h1>
        <button onClick={clear} className="text-sm font-semibold text-brand-accent hover:underline">
          Remove all
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.offerId}
              className="grid grid-cols-[80px_1fr] gap-4 rounded-(--radius-card) bg-brand-card p-4 sm:grid-cols-[80px_1fr_auto]"
            >
              <CoverArt name={item.productName} className="aspect-[4/5] w-20 rounded-lg !p-1 !text-[10px]" />

              <div>
                <Link to={`/product/${item.productSlug}`} className="font-bold hover:text-brand-accent">
                  {item.productName}
                </Link>
                <p className="mt-1 text-sm text-brand-muted">
                  {item.platform} · Seller: {item.seller} · Region: {item.region}
                </p>
                <p className="mt-1 text-sm text-brand-muted">{formatPrice(item.price)} each</p>

                <div className="mt-3 flex items-center gap-3">
                  <div className="flex items-center rounded-full bg-brand-header">
                    <button
                      onClick={() => setQuantity(item.offerId, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                      aria-label="Less"
                      className="h-8 w-8 text-lg disabled:opacity-40"
                    >
                      −
                    </button>
                    <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => setQuantity(item.offerId, item.quantity + 1)}
                      disabled={item.quantity >= Math.min(5, item.stock)}
                      aria-label="More"
                      className="h-8 w-8 text-lg disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => removeItem(item.offerId)}
                    className="text-sm text-brand-muted hover:text-white"
                  >
                    Remove
                  </button>
                </div>
              </div>

              <p className="col-span-2 text-right text-xl font-extrabold text-brand-accent sm:col-span-1">
                {formatPrice(item.price * item.quantity)}
              </p>
            </div>
          ))}
        </div>

        <aside className="h-fit rounded-(--radius-card) bg-brand-card p-5">
          <h2 className="text-lg font-bold">Order summary</h2>
          <div className="mt-4 flex justify-between text-brand-muted">
            <span>Items</span>
            <span>{count}</span>
          </div>
          <div className="mt-2 flex justify-between text-xl font-extrabold">
            <span>Total</span>
            <span className="text-brand-accent">{formatPrice(total)}</span>
          </div>
          <Link
            to="/checkout"
            className="mt-5 block rounded-full bg-brand-primary py-3 text-center font-semibold hover:opacity-90"
          >
            Proceed to checkout
          </Link>
          <p className="mt-3 text-xs text-brand-muted">
            The final price and stock are checked again when you pay.
          </p>
        </aside>
      </div>
    </div>
  )
}
22B. Connect the route

Open frontend/src/App.tsx. Add this import:

tsx
import CartPage from './pages/CartPage'

Change the cart route to:

tsx
        <Route path="/cart" element={<CartPage />} />

Save all files with Ctrl + S.

22C. Test it
Click Cart with nothing inside. You see "Your cart is empty" and a Browse the store button.
Add two different games from product pages, using different sellers.
Open the cart. Each row shows the cover, seller, region and price.
Click +. The row total and the order total change. The − button is disabled at 1.
Click + many times. It stops at 5 (or at the stock, if lower).
Click Remove on one row. The header number goes down.
Click Remove all. The empty message shows.
Add an item again and refresh the page. The cart is still there.
Click the game name in the cart. It opens the product page.
What to understand
The cart page uses the same useCart() as the header, so the number in the header and the total always match.
The total is calculated from the items every time. We don't save it, so it can never get out of date.
The note at the bottom is true: at checkout the backend ignores the cart price and reads the real price and stock from the database.
Save to GitHub
cd C:\Users\shabz\projects\game-key-marketplace
git add .
git commit -m "Add cart page"
git push

Tell me:

Do the quantity buttons and the total work?
Is the cart still there after a refresh?

Next we build login and register (the pages, the sign-in state in the header, and the protected routes).

done

Step 23: Login, register and protected pages

We build four things:

A login page and a register page
The sign-in state, so the header knows who is logged in
A protected route, so checkout and orders redirect to login
A small upgrade to the API helper, so forms can show errors from the backend
23A. Upgrade the API helper

Replace everything in frontend/src/lib/api.ts with:

ts
const API_URL = import.meta.env.VITE_API_URL as string

// Storage can be blocked in some browsers, so every access is wrapped in try/catch
export function getToken(): string | null {
  try {
    return localStorage.getItem('token')
  } catch {
    return null
  }
}

export function setToken(token: string) {
  try {
    localStorage.setItem('token', token)
  } catch {
    // The user stays logged in until the page is refreshed
  }
}

export function clearToken() {
  try {
    localStorage.removeItem('token')
  } catch {
    // Nothing to do
  }
}

// An error that also knows the status code and the field errors from Laravel
export class ApiError extends Error {
  status: number
  errors: Record<string, string[]>

  constructor(message: string, status: number, errors: Record<string, string[]> = {}) {
    super(message)
    this.status = status
    this.errors = errors
  }
}

// The first field error if there is one (like "The email has already been taken."), else the message
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    const first = Object.values(error.errors)[0]?.[0]
    return first ?? error.message
  }
  return 'Something went wrong. Please try again.'
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken()

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    throw new ApiError(body.message ?? 'Something went wrong', response.status, body.errors ?? {})
  }

  if (response.status === 204) return undefined as T
  return response.json()
}
23B. Auth: shared definitions

Create frontend/src/lib/auth-context.ts:

ts
import { createContext, useContext } from 'react'

export type User = { id: number; name: string; email: string }

export type AuthContextValue = {
  user: User | null
  loading: boolean // true while we check if a saved token is still valid
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}
23C. Auth: the provider

Create frontend/src/components/AuthProvider.tsx:

tsx
import { useEffect, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { api, ApiError, clearToken, getToken, setToken } from '../lib/api'
import { AuthContext, type User } from '../lib/auth-context'

type AuthResponse = { user: User; token: string }

export default function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [user, setUser] = useState<User | null>(null)
  // If there is a saved token, we must ask the backend if it is still valid
  const [loading, setLoading] = useState(() => getToken() !== null)

  useEffect(() => {
    if (!getToken()) return

    api<User>('/auth/me')
      .then(setUser)
      .catch((error) => {
        // 401 means the token is no longer valid, so we forget it
        if (error instanceof ApiError && error.status === 401) clearToken()
      })
      .finally(() => setLoading(false))
  }, [])

  async function login(email: string, password: string) {
    const result = await api<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    setToken(result.token)
    setUser(result.user)
  }

  async function register(name: string, email: string, password: string) {
    const result = await api<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    })
    setToken(result.token)
    setUser(result.user)
  }

  async function logout() {
    try {
      await api('/auth/logout', { method: 'POST' })
    } catch {
      // Even if the server cannot be reached, we sign out in the browser
    }
    clearToken()
    setUser(null)
    queryClient.clear() // so the next person never sees cached orders
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
23D. Turn it on

Open frontend/src/main.tsx. Add this import:

tsx
import AuthProvider from './components/AuthProvider'

Change the wrapping so it looks like this:

tsx
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <CartProvider>
            <App />
          </CartProvider>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
23E. Protected route

Create frontend/src/components/ProtectedRoute.tsx:

tsx
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../lib/auth-context'

// Pages inside this route are only for signed-in users
export default function ProtectedRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <p className="py-10 text-center text-brand-muted">Loading...</p>
  }

  if (!user) {
    // We remember where the user wanted to go, to send them back after login
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }

  return <Outlet />
}
23F. A reusable form field

Create frontend/src/components/FormField.tsx:

tsx
type Props = {
  label: string
  type?: string
  value: string
  onChange: (value: string) => void
  autoComplete?: string
  placeholder?: string
  hint?: string
}

export default function FormField({
  label,
  type = 'text',
  value,
  onChange,
  autoComplete,
  placeholder,
  hint,
}: Props) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        placeholder={placeholder}
        required
        className="w-full rounded-lg bg-white px-3 py-2 text-black outline-none focus:ring-2 focus:ring-brand-primary"
      />
      {hint && <span className="mt-1 block text-xs text-brand-muted">{hint}</span>}
    </label>
  )
}
23G. Login page

Create frontend/src/pages/LoginPage.tsx:

tsx
import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import FormField from '../components/FormField'
import { errorMessage } from '../lib/api'
import { useAuth } from '../lib/auth-context'

export default function LoginPage() {
  const { user, login } = useAuth()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Already signed in (or just signed in): go where the user wanted to go
  if (user) return <Navigate to={from} replace />

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await login(email.trim(), password)
    } catch (err) {
      setError(errorMessage(err))
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-(--radius-card) bg-brand-card p-6">
      <h1 className="text-2xl font-bold">Sign in</h1>
      {from !== '/' && (
        <p className="mt-2 text-sm text-brand-muted">Please sign in to continue.</p>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <FormField label="Email" type="email" value={email} onChange={setEmail} autoComplete="email" />
        <FormField
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
        />

        {error && <p className="rounded-lg bg-red-500/20 px-3 py-2 text-sm text-red-200">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-brand-primary py-3 font-semibold hover:opacity-90 disabled:opacity-60"
        >
          {submitting ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-brand-muted">
        New here?{' '}
        <Link to="/register" state={location.state} className="font-semibold text-brand-accent hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  )
}
23H. Register page

Create frontend/src/pages/RegisterPage.tsx:

tsx
import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import FormField from '../components/FormField'
import { errorMessage } from '../lib/api'
import { useAuth } from '../lib/auth-context'

export default function RegisterPage() {
  const { user, register } = useAuth()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user) return <Navigate to={from} replace />

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (password.length < 8) {
      setError('The password must be at least 8 characters.')
      return
    }

    setSubmitting(true)
    try {
      await register(name.trim(), email.trim(), password)
    } catch (err) {
      setError(errorMessage(err))
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-(--radius-card) bg-brand-card p-6">
      <h1 className="text-2xl font-bold">Create an account</h1>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <FormField label="Name" value={name} onChange={setName} autoComplete="name" />
        <FormField label="Email" type="email" value={email} onChange={setEmail} autoComplete="email" />
        <FormField
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          hint="At least 8 characters."
        />

        {error && <p className="rounded-lg bg-red-500/20 px-3 py-2 text-sm text-red-200">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-brand-primary py-3 font-semibold hover:opacity-90 disabled:opacity-60"
        >
          {submitting ? 'Creating account...' : 'Create account'}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-brand-muted">
        Already have an account?{' '}
        <Link to="/login" state={location.state} className="font-semibold text-brand-accent hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}
23I. Update the header

Open frontend/src/components/Header.tsx. Add this import:

tsx
import { useAuth } from '../lib/auth-context'

Inside the component (below the useCart line) add:

tsx
  const { user, logout } = useAuth()

Find the Sign in link:

tsx
          <Link
            to="/login"
            className="rounded-full bg-brand-primary px-4 py-2 hover:opacity-90"
          >
            Sign in
          </Link>

Replace it with:

tsx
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
23J. Update the routes

Replace everything in frontend/src/App.tsx with:

tsx
import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import CartPage from './pages/CartPage'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import PlaceholderPage from './pages/PlaceholderPage'
import ProductPage from './pages/ProductPage'
import RegisterPage from './pages/RegisterPage'
import SearchPage from './pages/SearchPage'
import StorePage from './pages/StorePage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/store" element={<StorePage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/product/:slug" element={<ProductPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Only for signed-in users */}
        <Route element={<ProtectedRoute />}>
          <Route path="/checkout" element={<PlaceholderPage />} />
          <Route path="/orders" element={<PlaceholderPage />} />
          <Route path="/orders/:id" element={<PlaceholderPage />} />
        </Route>
      </Route>
    </Routes>
  )
}

Save all files with Ctrl + S.

23K. Test it

Keep both servers running.

Click Orders while signed out. You are sent to /login and see "Please sign in to continue."
Click Create an account. Register with a new email (not test@example.com) and a password of 8 or more characters. You are sent back to Orders, and the header shows "Hi, yourname" and Sign out.
Refresh the page. You are still signed in.
Click Sign out. The header shows Sign in again.
Open http://localhost:5173/checkout directly. You are sent to login. After you sign in, you land on /checkout.
Try to sign in with a wrong password. You see "The email or password is wrong."
Try to register with an email that already exists. You see "The email has already been taken."
Try a password with 7 characters. You see the 8-character message.
Add an item to the cart, sign out and sign in. The cart is still there (the cart stays in the browser).
What to understand
After login, the backend gives a token. We save it in the browser, and api() sends it with every request.
On page load, AuthProvider asks /auth/me if the saved token is still valid. While it asks, loading is true, so a signed-in user is not thrown to the login page for a moment.
ProtectedRoute is a wrapper. Every page inside it needs a signed-in user. Real security is in the backend (auth:sanctum). The frontend wrapper is only for comfort.
We keep the token in localStorage. This is simple and works across Vercel and Render, but a script injected into the page could read it. A httpOnly cookie is safer against that, but it is harder between two domains. Write this choice in your README.
queryClient.clear() on sign out removes cached data, so the next user does not see the previous user's orders.
Save to GitHub
cd C:\Users\shabz\projects\game-key-marketplace
git add .
git commit -m "Add login, register and protected routes"
git push

Tell me:

Does the redirect to login work, and do you come back to the right page after login?
Do the error messages show for the wrong password and the existing email?

Next we build the checkout page (the fake card form), and then the order page where the buyer sees the key.

done

Step 24: Checkout, orders and the key

This step finishes the buying flow. We build three pages:

Checkout: the fake card form
Order page: shows the digital key, hidden behind a "Reveal key" button
Orders: the order history
24A. Add types

Open frontend/src/types.ts and add this at the bottom:

ts
export type OrderSummary = {
  id: number
  total: string | number
  status: string
  created_at: string
  items_count: number
}

export type OrderItemDetail = {
  product_name: string
  product_slug: string
  image_url: string | null
  seller: string
  price: string | number
  key: string
}

export type OrderDetail = {
  id: number
  total: string | number
  status: string
  created_at: string
  items: OrderItemDetail[]
}
24B. Checkout page

Create frontend/src/pages/CheckoutPage.tsx:

tsx
import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import FormField from '../components/FormField'
import { api, errorMessage } from '../lib/api'
import { useCart } from '../lib/cart-context'
import { formatPrice } from '../lib/format'

type CheckoutResponse = { order_id: number; total: string | number; status: string }

// 4242424242424242 becomes "4242 4242 4242 4242"
function formatCard(value: string): string {
  return value
    .replace(/\D/g, '')
    .slice(0, 16)
    .replace(/(.{4})/g, '$1 ')
    .trim()
}

// 1230 becomes "12/30"
function formatExpiry(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 4)
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}

export default function CheckoutPage() {
  const { items, total, count, clear } = useCart()
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  const [card, setCard] = useState('')
  const [expiry, setExpiry] = useState('')
  const [cvc, setCvc] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (items.length === 0) return <Navigate to="/cart" replace />

  async function handlePay(e: React.FormEvent) {
    e.preventDefault()
    if (submitting) return // protects against a double click
    setError('')
    setSubmitting(true)

    try {
      const result = await api<CheckoutResponse>('/checkout', {
        method: 'POST',
        body: JSON.stringify({
          items: items.map((i) => ({ offer_id: i.offerId, quantity: i.quantity })),
          card_number: card,
          card_expiry: expiry,
          card_cvc: cvc,
        }),
      })

      // The order exists now. Refresh the lists, go to the order page, then empty the cart.
      await queryClient.invalidateQueries({ queryKey: ['orders'] })
      queryClient.invalidateQueries({ queryKey: ['product'] }) // stock changed
      navigate(`/orders/${result.order_id}`, { state: { justPaid: true } })
      clear()
    } catch (err) {
      setError(errorMessage(err))
      setSubmitting(false)
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Checkout</h1>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_340px]">
        <form onSubmit={handlePay} className="space-y-4 rounded-(--radius-card) bg-brand-card p-6">
          <h2 className="text-lg font-bold">Payment</h2>

          <div className="rounded-lg bg-brand-header p-3 text-sm text-brand-muted">
            <p className="font-semibold text-white">This is a test shop. No real money is used.</p>
            <p className="mt-1">
              Test card: <span className="font-mono text-white">4242 4242 4242 4242</span> (works).{' '}
              <span className="font-mono text-white">4000 0000 0000 0002</span> (is declined).
              Use any future date and any 3 digits.
            </p>
            <button
              type="button"
              onClick={() => {
                setCard('4242 4242 4242 4242')
                setExpiry('12/30')
                setCvc('123')
              }}
              className="mt-2 font-semibold text-brand-accent hover:underline"
            >
              Fill in the test card
            </button>
          </div>

          <FormField
            label="Card number"
            value={card}
            onChange={(v) => setCard(formatCard(v))}
            autoComplete="cc-number"
            placeholder="4242 4242 4242 4242"
          />

          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="Expiry (MM/YY)"
              value={expiry}
              onChange={(v) => setExpiry(formatExpiry(v))}
              autoComplete="cc-exp"
              placeholder="12/30"
            />
            <FormField
              label="CVC"
              value={cvc}
              onChange={(v) => setCvc(v.replace(/\D/g, '').slice(0, 4))}
              autoComplete="cc-csc"
              placeholder="123"
            />
          </div>

          {error && <p className="rounded-lg bg-red-500/20 px-3 py-2 text-sm text-red-200">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-brand-primary py-3 font-semibold hover:opacity-90 disabled:opacity-60"
          >
            {submitting ? 'Processing payment...' : `Pay ${formatPrice(total)}`}
          </button>
        </form>

        <aside className="h-fit rounded-(--radius-card) bg-brand-card p-5">
          <h2 className="text-lg font-bold">Your order ({count})</h2>
          <ul className="mt-3 space-y-3">
            {items.map((item) => (
              <li key={item.offerId} className="flex justify-between gap-3 text-sm">
                <span>
                  {item.quantity} × {item.productName}
                  <span className="block text-xs text-brand-muted">Seller: {item.seller}</span>
                </span>
                <span className="font-semibold">{formatPrice(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-white/10 pt-4 text-xl font-extrabold">
            <span>Total</span>
            <span className="text-brand-accent">{formatPrice(total)}</span>
          </div>
          <Link to="/cart" className="mt-3 block text-sm text-brand-muted hover:text-white">
            Back to cart
          </Link>
        </aside>
      </div>
    </div>
  )
}
24C. Order page (with the key)

Create frontend/src/pages/OrderPage.tsx:

tsx
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useLocation, useParams } from 'react-router-dom'
import CoverArt from '../components/CoverArt'
import { api } from '../lib/api'
import { formatPrice } from '../lib/format'
import type { OrderDetail, OrderItemDetail } from '../types'

// One key: hidden at first, with Reveal and Copy buttons
function KeyBox({ code }: { code: string }) {
  const [revealed, setRevealed] = useState(false)
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Copy can be blocked by the browser. The key stays visible so it can be selected by hand.
    }
  }

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <code className="min-w-48 rounded-lg bg-black/40 px-3 py-2 font-mono text-sm tracking-wider">
        {revealed ? code : '•••••-•••••-•••••'}
      </code>
      <button
        onClick={() => setRevealed((r) => !r)}
        className="rounded-full bg-brand-primary px-4 py-2 text-sm font-semibold hover:opacity-90"
      >
        {revealed ? 'Hide key' : 'Reveal key'}
      </button>
      {revealed && (
        <button
          onClick={copy}
          className="rounded-full bg-brand-header px-4 py-2 text-sm font-semibold ring-1 ring-white/30 hover:opacity-90"
        >
          {copied ? 'Copied!' : 'Copy'}
        </button>
      )}
    </div>
  )
}

function ItemRow({ item }: { item: OrderItemDetail }) {
  return (
    <div className="grid grid-cols-[80px_1fr] gap-4 rounded-(--radius-card) bg-brand-card p-4">
      <CoverArt name={item.product_name} className="aspect-[4/5] w-20 rounded-lg !p-1 !text-[10px]" />
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <Link to={`/product/${item.product_slug}`} className="font-bold hover:text-brand-accent">
            {item.product_name}
          </Link>
          <span className="font-bold text-brand-accent">{formatPrice(item.price)}</span>
        </div>
        <p className="text-sm text-brand-muted">Seller: {item.seller}</p>
        <KeyBox code={item.key} />
      </div>
    </div>
  )
}

export default function OrderPage() {
  const { id } = useParams()
  const location = useLocation()
  const justPaid = (location.state as { justPaid?: boolean } | null)?.justPaid === true

  const { data: order, isLoading, error } = useQuery({
    queryKey: ['order', id],
    queryFn: () => api<OrderDetail>(`/orders/${id}`),
    retry: false,
  })

  if (isLoading) {
    return <p className="py-10 text-center text-brand-muted">Loading your order...</p>
  }

  if (error || !order) {
    return (
      <div className="rounded-(--radius-card) bg-brand-card p-10 text-center">
        <p className="text-xl font-bold">Order not found</p>
        <p className="mt-2 text-brand-muted">This order does not exist, or it is not yours.</p>
        <Link
          to="/orders"
          className="mt-4 inline-block rounded-full bg-brand-primary px-5 py-2 text-sm font-semibold"
        >
          My orders
        </Link>
      </div>
    )
  }

  return (
    <div>
      {justPaid && (
        <div className="mb-4 rounded-(--radius-card) bg-emerald-500/20 p-4 text-emerald-100">
          <p className="font-bold">Payment successful!</p>
          <p className="text-sm">Your keys are ready below. Click "Reveal key" to see them.</p>
        </div>
      )}

      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-2xl font-bold">Order #{order.id}</h1>
        <p className="text-sm text-brand-muted">
          {new Date(order.created_at).toLocaleString('en-GB')} · Status: {order.status}
        </p>
      </div>

      <div className="space-y-3">
        {order.items.map((item) => (
          <ItemRow key={item.key} item={item} />
        ))}
      </div>

      <div className="mt-4 flex justify-between rounded-(--radius-card) bg-brand-card p-4 text-xl font-extrabold">
        <span>Total paid</span>
        <span className="text-brand-accent">{formatPrice(order.total)}</span>
      </div>

      <Link to="/orders" className="mt-4 inline-block text-sm font-semibold text-brand-accent hover:underline">
        All my orders
      </Link>
    </div>
  )
}
24D. Order history page

Create frontend/src/pages/OrdersPage.tsx:

tsx
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { formatPrice } from '../lib/format'
import type { OrderSummary } from '../types'

export default function OrdersPage() {
  const { data: orders, isLoading, error, refetch } = useQuery({
    queryKey: ['orders'],
    queryFn: () => api<OrderSummary[]>('/orders'),
  })

  return (
    <div>
      <h1 className="text-2xl font-bold">My orders</h1>

      {isLoading && <p className="mt-4 text-brand-muted">Loading...</p>}

      {error && (
        <div className="mt-4 rounded-(--radius-card) bg-brand-card p-6 text-center">
          <p className="text-brand-muted">Could not load your orders.</p>
          <button
            onClick={() => refetch()}
            className="mt-3 rounded-full bg-brand-primary px-4 py-2 text-sm font-semibold"
          >
            Try again
          </button>
        </div>
      )}

      {orders && orders.length === 0 && (
        <div className="mt-4 rounded-(--radius-card) bg-brand-card p-10 text-center">
          <p className="text-brand-muted">You have no orders yet.</p>
          <Link
            to="/store"
            className="mt-4 inline-block rounded-full bg-brand-primary px-5 py-2 text-sm font-semibold"
          >
            Browse the store
          </Link>
        </div>
      )}

      <div className="mt-4 space-y-3">
        {orders?.map((order) => (
          <Link
            key={order.id}
            to={`/orders/${order.id}`}
            className="flex flex-wrap items-center justify-between gap-3 rounded-(--radius-card) bg-brand-card p-4 hover:bg-brand-header"
          >
            <div>
              <p className="font-bold">Order #{order.id}</p>
              <p className="text-sm text-brand-muted">
                {new Date(order.created_at).toLocaleString('en-GB')} · {order.items_count}{' '}
                {order.items_count === 1 ? 'key' : 'keys'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-lg font-extrabold text-brand-accent">{formatPrice(order.total)}</p>
              <p className="text-xs text-brand-muted">{order.status}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
24E. Connect the routes

Open frontend/src/App.tsx. Add these imports:

tsx
import CheckoutPage from './pages/CheckoutPage'
import OrderPage from './pages/OrderPage'
import OrdersPage from './pages/OrdersPage'

Replace the protected block with:

tsx
        <Route element={<ProtectedRoute />}>
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/orders/:id" element={<OrderPage />} />
        </Route>

The PlaceholderPage import is not used anymore. Delete that import line, or ESLint will warn.

Save all files with Ctrl + S.

24F. Test the full buying flow

Keep both servers running.

Sign in. Add two products to the cart (use different sellers).
Open the cart and click Proceed to checkout.
Click Fill in the test card, then Pay.
You land on Order #... with a green "Payment successful!" message. The cart in the header is empty.
Click Reveal key. A key like AB12C-DE34F-GH56I shows. Click Copy and paste it in the search bar to check it copied.
Click My orders. The new order is in the list, with the total and number of keys.
Go back to the product page you bought. The stock of that seller's offer is lower now (if it was 3 or fewer, it shows "Only X left").
Declined card: add an item, check out, type 4000 0000 0000 0002 with any date and CVC. You see "Your card was declined." and no order is created. The product stock does not change.
Wrong card: type any other number. You see the test-card message.
Bad date: type 13/30. The backend refuses it.
Other user's order: sign out and register a second account. Open http://localhost:5173/orders/1 (use a number of an order from the first account). You see "Order not found". Nobody can read another person's keys.
Open /checkout with an empty cart. You are sent to the cart.
What to understand
The browser sends only the offer id and quantity, plus the card data. It never sends a price. The backend reads the price and picks the keys, as we built in step 15.
if (submitting) return and the disabled button stop a double click from paying twice.
After success we call navigate first and clear() second. If we cleared first, the "empty cart" redirect could send the buyer to the cart before the order page.
invalidateQueries tells React Query the order list and product stock are old, so they reload.
The card number is only sent to the fake gateway. It is not saved in the database or in browser storage.
The key is hidden by default. This is a comfort and privacy feature, because someone looking at the screen can't read it.
Save to GitHub
cd C:\Users\shabz\projects\game-key-marketplace
git add .
git commit -m "Add checkout, order page with key reveal and order history"
git push

Tell me:

Does the full flow work: pay, see the key, see the order in history?
Does the declined card show the error without creating an order?
Does another user get "Order not found"?

After this the main features are complete. Next is deployment (Neon, Render and Vercel). Before that we will do a short cleanup: the README, .env.example files and CORS settings.

done

Step 25: Get ready for deployment

All main features work, so now we prepare the project to go online. We do four things:

CORS: tell the backend which website may call it
Dockerfile: how Render builds and starts your Laravel backend
Vercel setting: so page refreshes work on your React site
README: the scope and the choices you must justify

The database is simple. Your local backend already uses Neon, so the online backend will use the same database (with the same data). Write this in your README.

25A. CORS (backend)

Right now the backend accepts any website. We limit it to your own frontend.

In the terminal, inside backend:

php artisan config:publish cors

Open backend/config/cors.php and replace everything with:

php
<?php

return [
    'paths' => ['api/*'],

    'allowed_methods' => ['*'],

    // A comma-separated list from the environment variable, so we can change it without code
    'allowed_origins' => array_filter(array_map(
        'trim',
        explode(',', env('CORS_ALLOWED_ORIGINS', 'http://localhost:5173,http://127.0.0.1:5173'))
    )),

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    // We use a token in the Authorization header, not cookies
    'supports_credentials' => false,
];

Save the file. Your local site still works, because localhost is in the default list. Later, on Render, we add the Vercel address to CORS_ALLOWED_ORIGINS.

25B. Dockerfile (backend)

Render runs your backend in a Docker container. Create backend/Dockerfile (no extension):

dockerfile
FROM php:8.4-cli

# PostgreSQL driver and tools that Composer needs
RUN apt-get update \
    && apt-get install -y --no-install-recommends libpq-dev unzip git \
    && docker-php-ext-install pdo_pgsql \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /app
COPY . .

RUN composer install --no-dev --optimize-autoloader --no-interaction

ENV PHP_CLI_SERVER_WORKERS=4

# Update the database tables, then start the server on the port Render gives us
CMD php artisan migrate --force && php artisan serve --host=0.0.0.0 --port=${PORT:-10000}

Create backend/.dockerignore so secrets and heavy folders don't go into the image:

.env
vendor
node_modules
storage/logs/*
storage/framework/cache/*
storage/framework/sessions/*
storage/framework/views/*
database/database.sqlite

Write this in your README: php artisan serve is fine for a small student project. A bigger shop would use PHP-FPM with Nginx.

25C. Check that .env is not in Git

This is important, because your database password is inside it. In the terminal:

cd C:\Users\shabz\projects\game-key-marketplace
git ls-files | findstr /i ".env"

You should see only .env.example files, and no plain .env. If a plain .env is listed, stop and tell me.

25D. Frontend settings

Create frontend/vercel.json. Without it, refreshing a page like /store on Vercel gives a 404:

json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}

Create frontend/.env.example, so other people know which setting is needed:

VITE_API_URL=http://127.0.0.1:8000/api
25E. README

Open the README.md in the main folder and replace everything with the text below. Fill in the parts marked with <...>.

markdown
# KeyMarket: digital game key marketplace

A student project for the Eneba Intern Assignment 2027.
Sellers list keys for PC, PlayStation, Xbox, Nintendo and gift cards. Buyers compare offers
(cheapest or most trusted seller), pay with a test card, and get the digital key on the order page.

- **Live app:** <Vercel link>
- **Backend API:** <Render link>/api
- **AI chat history:** see `AI_LOG.md`

> The free Render server sleeps when nobody uses it. The first request can take about a minute.
> Test card: `4242 4242 4242 4242`, any future date, any 3 digits. Declined card: `4000 0000 0000 0002`.

## Scope (what I built and why)

The brief says a few features done well beat many minimal ones. I went deep on the buying flow:

- **Offers:** one product has many offers from different sellers. The product page compares
  them and marks the **Cheapest** and the **Top rated seller** (rating first, then sales count).
- **Search:** typo-tolerant search with PostgreSQL `pg_trgm` (for example "cyberpnk" finds
  "Cyberpunk 2077", "eldn rng" finds "Elden Ring"). The search bar is in the header on every page.
- **Checkout:** one database transaction. Keys are locked with `FOR UPDATE SKIP LOCKED`, so two
  buyers can never get the same key. The price is always read from the database, never from the
  browser. If the payment fails, everything is rolled back.
- **Store:** filters (platform, region, price), sorting and pagination, all kept in the URL.
- **Homepage:** banner slider, best sellers and deals. Each block has its own API endpoint and
  its own loading and error state. Nothing is hardcoded in React.
- **Auth:** register and sign in. Checkout and orders are only for signed-in users.
- **Styling:** colors, spacing and radius are design tokens in one place (`frontend/src/index.css`).

## Choices and shortcuts

- **Token login (Laravel Sanctum), not cookies.** The frontend (Vercel) and backend (Render) are on
  different domains, and cookies are hard to share between them. The token is kept in `localStorage`.
  This is simple, but a script injected into the page could read it. A real shop would prefer a
  httpOnly cookie on one domain.
- **Fake payment.** `FakePaymentGateway` works like a payment provider's test mode. No real money.
  Card data is never saved.
- **Placeholder covers.** Game covers are copyrighted, so the shop draws its own colored covers.
  The `image_url` column exists, so real images can be added later.
- **The cart lives in the browser.** The backend checks price and stock again at checkout.
- **One database.** Local development and the online app use the same Neon database.
- **Colors are my own approximation** of the Eneba look. I did not copy their logo or images.
- **Skipped:** seller dashboard, real payments, email, automated tests, admin panel.

## Tech

React + TypeScript + Vite + Tailwind CSS + TanStack Query, PHP 8 + Laravel + Sanctum, PostgreSQL (Neon).

## Data model

`platforms`, `products`, `sellers`, `offers` (product + seller + price + region),
`game_keys` (the real codes, with `is_sold`), `orders`, `order_items` (order + exact key),
`banners`, `users`. The stock of an offer is its number of unsold keys.

## Run it locally

Backend (PHP 8.2+, Composer, a PostgreSQL database such as Neon with the `pg_trgm` extension):

    cd backend
    composer install
    copy .env.example .env        (then fill in the DB_ values)
    php artisan key:generate
    php artisan migrate --seed
    php artisan serve

Frontend (Node.js):

    cd frontend
    npm install
    copy .env.example .env
    npm run dev

Open http://localhost:5173
25F. Check that everything still works

Restart the backend (Ctrl + C, then php artisan serve) and refresh the site. Do a quick check: the homepage loads, search works, and you can sign in. This confirms the new CORS file did not break anything.

If the browser shows a CORS error in the Console (F12), tell me.

25G. Save to GitHub
cd C:\Users\shabz\projects\game-key-marketplace
git add .
git commit -m "Prepare for deployment: CORS, Dockerfile, README"
git push

Tell me:

Does the site still work locally after the CORS change?
Does git ls-files | findstr /i ".env" show only .env.example files?

Next we put the backend on Render.

in backend there is no .env file but in frontend  there is 
PS C:\Users\shabz\projects\game-key-marketplace> git ls-files | findstr /i ".env"
backend/.env.example
frontend/.env
PS C:\Users\shabz\projects\game-key-marketplace>

Good news first: backend/.env is not in Git. That is correct, because it has your database password. Only backend/.env.example is listed, and that file is safe.

The problem is frontend/.env. It is in Git. It only has your local API address (http://127.0.0.1:8000/api), so there is no secret in it. Still, it should not be in the repository, because on Vercel we will set this value in a different place. Let's remove it.

Step 1: Ignore the file

Open frontend/.gitignore and add these lines at the bottom:

.env
.env.local

Save the file.

Step 2: Remove it from Git

This removes the file from Git only. The file stays on your computer, so your local site keeps working.

cd C:\Users\shabz\projects\game-key-marketplace
git rm --cached frontend/.env

You should see rm 'frontend/.env'.

Step 3: Check again
git ls-files | findstr /i ".env"

Now you should see only:

backend/.env.example
frontend/.env.example
Step 4: Save to GitHub
git add .
git commit -m "Prepare for deployment: CORS, Dockerfile, README, ignore frontend env"
git push

This also uploads the files from step 25 (CORS, Dockerfile, vercel.json, README), if you have not pushed them yet.

Step 5: Check the site

You did not tell me yet if the site works after the CORS change. Restart the backend (Ctrl + C, then php artisan serve), refresh the site, and check that the homepage loads and you can sign in.

Tell me:

Does git ls-files now show only the two .env.example files?
Does the site still work locally?

Then we put the backend on Render.

all working well

Step 26: Put the backend on Render
26A. Make an app key

Laravel needs a secret APP_KEY to run online. In the terminal, inside backend:

cd C:\Users\shabz\projects\game-key-marketplace\backend
php artisan key:generate --show

It prints a line like base64:AbCd...=. Copy it into Notepad. Do not paste it in this chat.

Also open your local backend/.env and keep it nearby. You will copy the DB_ values from it.

26B. Create the Render account and service
Go to render.com and click Get Started. Sign up with GitHub.
Click New +, then Web Service.
Choose Build and deploy from a Git repository, and select your game-key-marketplace repository. If it is not listed, click Configure account and give Render access to it.
Fill in:
Name: keymarket-api (it becomes part of your link)
Region: Frankfurt (close to your Neon database)
Branch: main
Root Directory: backend
Language: Docker
Instance Type: Free
26C. Add the environment variables

Scroll down to Environment Variables. Click Add Environment Variable for each line.

Key	Value
APP_NAME	KeyMarket
APP_ENV	production
APP_DEBUG	false
APP_KEY	the base64:... key from 26A
APP_URL	https://keymarket-api.onrender.com (use your real name)
LOG_CHANNEL	stderr
SESSION_DRIVER	array
DB_CONNECTION	pgsql
DB_HOST	from your local .env
DB_PORT	5432
DB_DATABASE	from your local .env
DB_USERNAME	from your local .env
DB_PASSWORD	from your local .env
DB_SSLMODE	require
CORS_ALLOWED_ORIGINS	http://localhost:5173 (we change it after Vercel)

Important:

APP_DEBUG must be false. If it is true, errors on a public site can show secrets.
Type values without quotes and without spaces at the end.
26D. Health check and deploy
Open Advanced and set Health Check Path to /up. This is a ready-made Laravel route.
Click Create Web Service (or Deploy).

The first build takes 5 to 10 minutes. Open the Logs tab and watch. It is finished when you see a line like Server running on [http://0.0.0.0:10000] and Render says Live.

26E. Test the online API

Your link is at the top of the page (like https://keymarket-api.onrender.com). Open these in the browser:

https://YOUR-NAME.onrender.com/up: a green "healthy" page
https://YOUR-NAME.onrender.com/api/platforms: the 5 platforms
https://YOUR-NAME.onrender.com/api/home/banners: the 3 banners
https://YOUR-NAME.onrender.com/api/search?q=cyberpnk: Cyberpunk 2077
https://YOUR-NAME.onrender.com/api/products/elden-ring: the offers

The first request can be slow (up to a minute), because the free server is waking up and Neon is waking up too.

If something fails
Build fails: open the Logs, find the first red error, and send me that part.
"No application encryption key": APP_KEY is missing or has a typo.
Database error (connection refused, SSL, password): check the DB_ values for spaces or typos, and that DB_SSLMODE is require.
A white 500 page: open the Render Logs and send me the last red lines. Remove any password if you see one.

Tell me:

Is Render showing Live?
Does /api/platforms show the platforms?
What is your backend link? (This is public, so it is safe to send.)

Next we put the frontend on Vercel and connect the two.

?

Keep the Free plan ($0 / month, 0.1 CPU, 512 MB RAM). It is already selected in your screenshot, so don't change anything here.

Do not choose the paid plans. The assignment asks for a free-tier deployment, and the free plan is enough for a demo.

The purple message on the page lists what the free plan does not have:

It spins down when nobody uses it. The first visit after a quiet period can take up to a minute. This is the "sleeping" I told you to mention in the README, and you already did.
No SSH, scaling, one-off jobs or persistent disks. You don't need any of these. Your data is in Neon, not on the Render server, and the Dockerfile runs the migrations when the server starts.

The free server is small, so the first load of the site will feel a little slow. When you show the project to Eneba, open the backend link a minute before, so the server is awake.

Now scroll down and continue with step 26C (the environment variables), then step 26D (the health check path /up, then Create Web Service).

Tell me when Render shows Live, or send the first red error from the Logs tab if the build fails.

Need to fill in any of these in advanced?

No, leave all of these fields as they are. The defaults are correct.

Docker Build Context Directory and Dockerfile Path: leave them empty. Render already uses your Root Directory (backend), so it finds backend/Dockerfile by itself.
Docker Command: leave it empty. Your Dockerfile already has the start command, which runs the migrations and then starts the server.
Pre-Deploy Command: leave it empty. It has a lock icon because it is a paid feature, and we don't need it.
Auto-Deploy: On Commit: keep it. Every time you push to GitHub, Render updates the backend by itself.
Build Filters: leave them empty.

Two things to check before you click Deploy web service:

Scroll up to the settings above these. Root Directory must be backend, Language must be Docker, and Region should be Frankfurt.
Scroll down in this Advanced section. Find Health Check Path and type /up.

Also check that all the environment variables from step 26C are filled in. After you click Deploy web service, the first build takes 5 to 10 minutes. Open the Logs tab and wait for Live.

Tell me when it is live, or send the first red error from the logs.

?

Everything in this screenshot is correct:

Source Code: your Shabz2002/game-key-marketplace repository
Language: Docker
Branch: main
Region: Frankfurt (EU Central)
Root Directory: backend/
Compute: Free ($0 / month)

The Name game-key-marketplace is fine. Your backend link will be like https://game-key-marketplace.onrender.com. You can also rename it to keymarket-api if you want a clearer link, but it is not needed.

Before you click Deploy web service, scroll down and finish two things:

Environment Variables: add all the lines from the table in step 26C (APP_ENV, APP_DEBUG, APP_KEY, the DB_ lines and the others). If you click Deploy without them, the build will start but the app will fail.
Health Check Path: in the Advanced section, type /up.

For APP_URL, use the link Render shows for your service. If you are not sure what it will be, use https://game-key-marketplace.onrender.com now. You can fix it later in Environment, if the real link is different.

Then click Deploy web service and open the Logs tab. Tell me when it shows Live, or send the first red error.

everything is working properly

The "Application up" page means your backend is live on Render. Your backend link is https://game-key-marketplace-5unr.onrender.com.

/up only shows that the server runs. Now check that the database works too. Open these links:

https://game-key-marketplace-5unr.onrender.com/api/platforms: the 5 platforms
https://game-key-marketplace-5unr.onrender.com/api/home/best-sellers: 8 products
https://game-key-marketplace-5unr.onrender.com/api/search?q=cyberpnk: Cyberpunk 2077
https://game-key-marketplace-5unr.onrender.com/api/products/elden-ring: the product with offers

If all four show data, go on. If one shows an error, send me what you see.

Step 27: Put the frontend on Vercel
27A. Create the account and project
Go to vercel.com and click Sign Up. Choose Continue with GitHub.
Click Add New, then Project.
Find game-key-marketplace in the list and click Import. If it is missing, click Adjust GitHub App Permissions and give Vercel access to it.
27B. Settings

On the configuration screen:

Framework Preset: it should say Vite. If not, choose Vite.
Root Directory: click Edit and choose frontend.
Build Command and Output Directory: leave the defaults (npm run build and dist).
27C. Environment variable

Open Environment Variables and add one:

Name	Value
VITE_API_URL	https://game-key-marketplace-5unr.onrender.com/api

Check carefully:

The value must end with /api.
There must be no / at the very end, and no spaces.
27D. Deploy

Click Deploy. It takes 1 to 2 minutes. When it finishes, Vercel shows your site link (like https://game-key-marketplace.vercel.app). Copy it.

If the build fails

Open the build log and send me the first red error. A common one is a TypeScript or ESLint error in a file that worked locally, and it is quick to fix.

27E. Important: the site will not load data yet

When you open the Vercel link, the page appears, but the products will show errors. That is expected. The backend still only trusts localhost. We fix this in the next step by adding your Vercel link to CORS_ALLOWED_ORIGINS on Render.

Tell me:

Do the four API links show data?
What is your Vercel link? (It is public, so it is safe to send.)

Then we connect the two with CORS and test the whole shop online.

Use the one under Domains: game-key-marketplace.vercel.app.

The Deployment address (...kmue3x9vr-shabz2...) belongs to one single build. It changes every time you deploy, so it would stop working after your next push. The Domains address stays the same, and it is the one you should put in your README and send to Eneba.

On Render, set CORS_ALLOWED_ORIGINS to this (no spaces, no / at the end):

http://localhost:5173,https://game-key-marketplace.vercel.app

Then click Save and wait until Render is Live again.

Open https://game-key-marketplace.vercel.app and refresh. The first load can take up to a minute, because the free server is waking up. You should see the slider, the best sellers and the deals with real data.

Tell me if the blocks show data now. If not, press F12, open the Console tab, and send me the first red message.

done site is live

Your shop is online. Now we test it on the live site, finish the README, and prepare what you send to Eneba.

Step 29: Test the live site

Use https://game-key-marketplace.vercel.app. If the site is slow at first, the free server is waking up. Wait a minute.

Do this full check:

Homepage: the slider, best sellers and deals show data.
Store: use a platform filter, a price filter, sorting and page 2.
Search: type cyberpnk and eldn rng.
Product page: the offers show the Cheapest and Top rated seller badges.
Cart: add two products and change the quantity.
Sign out, then register with a new email.
Checkout with the test card 4242 4242 4242 4242. You land on the order page and can reveal the key.
Orders: the order is in the history.
Declined card 4000 0000 0000 0002: you see the error, and no order is created.
Refresh on a page like /store or /orders. It must not show a 404.

Also check from your phone (or press F12 and click the phone icon) that the layout looks fine.

If something fails, press F12, open Console and Network, and send me the first red message.

Step 30: Final README changes

Open README.md and fill in the three <...> parts:

Live app: https://game-key-marketplace.vercel.app
Backend API: https://game-key-marketplace-5unr.onrender.com/api
Keep the line saying the first request can be slow.

Also add a short Demo account line, so Eneba can try the shop quickly. Register a new account on the live site for this, and use a password you don't use anywhere else:

Demo account: <email> / <password>

Then save to GitHub:

cd C:\Users\shabz\projects\game-key-marketplace
git add .
git commit -m "Add live links to README"
git push
Step 31: The AI chat history (required)

