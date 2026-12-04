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