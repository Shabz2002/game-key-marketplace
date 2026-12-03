import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import type { Product } from '../types'
import ProductCard, { ProductCardSkeleton } from './ProductCard'

type Props = {
  title: string
  endpoint: string // for example '/home/best-sellers'
  seeAllTo?: string
}

// Every block loads its own data, so a slow or broken block never stops the others
export default function ProductBlock({ title, endpoint, seeAllTo }: Props) {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['home', endpoint],
    queryFn: () => api<Product[]>(endpoint),
  })

  return (
    <section className="mt-10">
      <div className="mb-4 flex items-end justify-between">
        <h2 className="text-2xl font-bold">{title}</h2>
        {seeAllTo && (
          <Link to={seeAllTo} className="text-sm font-semibold text-brand-accent hover:underline">
            See all
          </Link>
        )}
      </div>

      {error && (
        <div className="rounded-(--radius-card) bg-brand-card p-6 text-center">
          <p className="text-brand-muted">Could not load this block.</p>
          <button
            onClick={() => refetch()}
            className="mt-3 rounded-full bg-brand-primary px-4 py-2 text-sm font-semibold"
          >
            Try again
          </button>
        </div>
      )}

      {!error && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : data?.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      )}
    </section>
  )
}