import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { api } from '../lib/api'
import { formatPrice } from '../lib/format'
import { useCart } from '../lib/cart-context'
import type { Offer, ProductDetail } from '../types'
import CoverArt from '../components/CoverArt'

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
        <CoverArt name={product.name} className="aspect-[4/5] w-full rounded-(--radius-card)" />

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