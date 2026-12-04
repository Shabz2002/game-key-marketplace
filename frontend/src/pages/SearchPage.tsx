import { useQuery } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../lib/api'
import type { SearchResponse } from '../types'
import ProductCard, { ProductCardSkeleton } from '../components/ProductCard'

export default function SearchPage() {
  const [params] = useSearchParams()
  const q = (params.get('q') ?? '').trim()
  const tooShort = q.length < 2

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['search', q],
    queryFn: () => api<SearchResponse>(`/search?q=${encodeURIComponent(q)}`),
    enabled: !tooShort, // do not call the API for an empty or 1-letter search
  })

  return (
    <div>
      <h1 className="text-2xl font-bold">
        {tooShort ? 'Search' : <>Results for "{q}"</>}
      </h1>

      {tooShort && (
        <p className="mt-4 text-brand-muted">
          Type at least 2 letters in the search bar to find games and gift cards.
        </p>
      )}

      {!tooShort && data && (
        <p className="mt-1 text-sm text-brand-muted">
          {data.count} {data.count === 1 ? 'product' : 'products'} found
        </p>
      )}

      {error && (
        <div className="mt-6 rounded-(--radius-card) bg-brand-card p-6 text-center">
          <p className="text-brand-muted">Search failed. Please try again.</p>
          <button
            onClick={() => refetch()}
            className="mt-3 rounded-full bg-brand-primary px-4 py-2 text-sm font-semibold"
          >
            Try again
          </button>
        </div>
      )}

      {!tooShort && isLoading && (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      )}

      {data && data.count === 0 && (
        <div className="mt-6 rounded-(--radius-card) bg-brand-card p-10 text-center">
          <p className="font-semibold">No results for "{data.query}"</p>
          <p className="mt-2 text-sm text-brand-muted">
            Check the spelling, or try a shorter name.
          </p>
          <Link
            to="/store"
            className="mt-4 inline-block rounded-full bg-brand-primary px-5 py-2 text-sm font-semibold"
          >
            Browse the store
          </Link>
        </div>
      )}

      {data && data.count > 0 && (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {data.results.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}