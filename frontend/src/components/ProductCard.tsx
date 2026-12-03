import { Link } from 'react-router-dom'
import type { Product } from '../types'
import { formatPrice } from '../lib/format'

export default function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      to={`/product/${product.slug}`}
      className="group block overflow-hidden rounded-(--radius-card) bg-brand-card transition hover:-translate-y-1"
    >
      <div className="relative">
        <img
          src={product.image_url ?? ''}
          alt={product.name}
          className="aspect-[4/5] w-full object-cover"
          loading="lazy"
        />
        {!!product.discount_percent && (
          <span className="absolute left-2 top-2 rounded-md bg-brand-accent px-2 py-1 text-xs font-bold text-black">
            -{product.discount_percent}%
          </span>
        )}
      </div>

      <div className="p-3">
        <p className="text-xs text-brand-muted">{product.platform.name}</p>
        <h3 className="mt-1 line-clamp-2 min-h-10 text-sm font-semibold group-hover:text-brand-accent">
          {product.name}
        </h3>
        <p className="mt-2 text-xs text-brand-muted">From</p>
        <p className="text-lg font-bold text-brand-accent">{formatPrice(product.lowest_price)}</p>
      </div>
    </Link>
  )
}

export function ProductCardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-(--radius-card) bg-brand-card">
      <div className="aspect-[4/5] w-full bg-brand-header" />
      <div className="space-y-2 p-3">
        <div className="h-3 w-1/3 rounded bg-brand-header" />
        <div className="h-4 w-full rounded bg-brand-header" />
        <div className="h-5 w-1/2 rounded bg-brand-header" />
      </div>
    </div>
  )
}