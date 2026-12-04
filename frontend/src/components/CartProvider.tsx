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