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