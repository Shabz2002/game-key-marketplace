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
        <div className="mb-6 rounded-(--radius-card) bg-emerald-400 p-6 text-black">
          <p className="text-2xl font-extrabold">🎉 Congratulations! Your purchase is complete.</p>
          <p className="mt-1">
            Thank you for your order. Your key is ready below. Click "Reveal key" to see it, and use
            "Copy" to save it. You can always find it again under Orders.
          </p>
          <Link
            to="/store"
            className="mt-4 inline-block rounded-full bg-black px-5 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            Continue shopping
          </Link>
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