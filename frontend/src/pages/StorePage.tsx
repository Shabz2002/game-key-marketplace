import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import { api } from '../lib/api'
import type { Paginated, Platform, Product } from '../types'
import ProductCard, { ProductCardSkeleton } from '../components/ProductCard'

const REGIONS = ['Global', 'Europe', 'North America']

const SORTS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'name', label: 'Name A-Z' },
]

export default function StorePage() {
  const [params, setParams] = useSearchParams()

  const platform = params.get('platform') ?? ''
  const region = params.get('region') ?? ''
  const min = params.get('min') ?? ''
  const max = params.get('max') ?? ''
  const sort = params.get('sort') ?? 'newest'
  const page = Number(params.get('page') ?? 1)

  // The price boxes keep their own text, and apply only when you click "Apply"
  const [minText, setMinText] = useState(min)
  const [maxText, setMaxText] = useState(max)

  // Change some filters. An empty value removes the filter. Any change goes back to page 1.
  function update(changes: Record<string, string>) {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    if (!('page' in changes)) next.delete('page')
    setParams(next)
  }

  function clearAll() {
    setMinText('')
    setMaxText('')
    setParams(new URLSearchParams())
  }

  const { data: platforms } = useQuery({
    queryKey: ['platforms'],
    queryFn: () => api<Platform[]>('/platforms'),
  })

  const query = new URLSearchParams({ sort, page: String(page) })
  if (platform) query.set('platform', platform)
  if (region) query.set('region', region)
  if (min) query.set('min', min)
  if (max) query.set('max', max)

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ['products', query.toString()],
    queryFn: () => api<Paginated<Product>>(`/products?${query.toString()}`),
    placeholderData: keepPreviousData, // keep the old list on screen while the new one loads
  })

  function goToPage(n: number) {
    update({ page: String(n) })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const hasFilters = platform || region || min || max

  const optionClass = (active: boolean) =>
    `block w-full rounded-lg px-3 py-2 text-left text-sm ${
      active ? 'bg-brand-primary font-semibold' : 'hover:bg-brand-header'
    }`

  return (
    <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
      {/* Filters */}
      <aside className="h-fit space-y-6 rounded-(--radius-card) bg-brand-card p-4">
        <div>
          <h2 className="mb-2 font-bold">Platform</h2>
          <button onClick={() => update({ platform: '' })} className={optionClass(!platform)}>
            All platforms
          </button>
          {platforms?.map((p) => (
            <button
              key={p.id}
              onClick={() => update({ platform: p.slug })}
              className={optionClass(platform === p.slug)}
            >
              {p.name}
            </button>
          ))}
        </div>

        <div>
          <h2 className="mb-2 font-bold">Region</h2>
          <button onClick={() => update({ region: '' })} className={optionClass(!region)}>
            All regions
          </button>
          {REGIONS.map((r) => (
            <button key={r} onClick={() => update({ region: r })} className={optionClass(region === r)}>
              {r}
            </button>
          ))}
        </div>

        <div>
          <h2 className="mb-2 font-bold">Price (€)</h2>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="0"
              placeholder="Min"
              value={minText}
              onChange={(e) => setMinText(e.target.value)}
              className="w-full rounded-lg bg-white px-2 py-1.5 text-sm text-black"
            />
            <span>-</span>
            <input
              type="number"
              min="0"
              placeholder="Max"
              value={maxText}
              onChange={(e) => setMaxText(e.target.value)}
              className="w-full rounded-lg bg-white px-2 py-1.5 text-sm text-black"
            />
          </div>
          <button
            onClick={() => update({ min: minText, max: maxText })}
            className="mt-2 w-full rounded-full bg-brand-primary py-2 text-sm font-semibold hover:opacity-90"
          >
            Apply
          </button>
        </div>

        {hasFilters && (
          <button onClick={clearAll} className="text-sm font-semibold text-brand-accent hover:underline">
            Clear all filters
          </button>
        )}
      </aside>

      {/* Results */}
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Store</h1>
            <p className="text-sm text-brand-muted">
              {data ? `${data.total} products` : 'Loading...'}
            </p>
          </div>

          <label className="flex items-center gap-2 text-sm">
            Sort by
            <select
              value={sort}
              onChange={(e) => update({ sort: e.target.value })}
              className="rounded-lg bg-white px-3 py-2 text-black"
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {error && (
          <div className="rounded-(--radius-card) bg-brand-card p-6 text-center">
            <p className="text-brand-muted">Could not load products.</p>
            <button
              onClick={() => refetch()}
              className="mt-3 rounded-full bg-brand-primary px-4 py-2 text-sm font-semibold"
            >
              Try again
            </button>
          </div>
        )}

        {!error && isLoading && (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        )}

        {data && data.data.length === 0 && (
          <div className="rounded-(--radius-card) bg-brand-card p-10 text-center">
            <p className="text-brand-muted">No products match your filters.</p>
            <button onClick={clearAll} className="mt-3 font-semibold text-brand-accent hover:underline">
              Clear all filters
            </button>
          </div>
        )}

        {data && data.data.length > 0 && (
          <div
            className={`grid grid-cols-2 gap-4 md:grid-cols-3 ${isFetching ? 'opacity-60' : ''}`}
          >
            {data.data.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {/* Page numbers */}
        {data && data.last_page > 1 && (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => goToPage(page - 1)}
              className="rounded-lg bg-brand-card px-3 py-2 text-sm disabled:opacity-40"
            >
              Previous
            </button>

            {Array.from({ length: data.last_page }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                onClick={() => goToPage(n)}
                className={`h-9 w-9 rounded-lg text-sm font-semibold ${
                  n === data.current_page ? 'bg-brand-primary' : 'bg-brand-card hover:bg-brand-header'
                }`}
              >
                {n}
              </button>
            ))}

            <button
              disabled={page >= data.last_page}
              onClick={() => goToPage(page + 1)}
              className="rounded-lg bg-brand-card px-3 py-2 text-sm disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </section>
    </div>
  )
}