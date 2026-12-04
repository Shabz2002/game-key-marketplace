import { useRef, useState } from 'react'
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
  const paid = useRef(false) // true once the payment succeeded

  // An empty cart sends you back to the cart, except right after a successful payment
  if (items.length === 0) return paid.current ? null : <Navigate to="/cart" replace />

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
      paid.current = true
      await queryClient.invalidateQueries({ queryKey: ['orders'] })
      queryClient.invalidateQueries({ queryKey: ['product'] }) // stock changed
      navigate(`/orders/${result.order_id}`, { replace: true, state: { justPaid: true } })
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