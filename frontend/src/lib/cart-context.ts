import { createContext, useContext } from 'react'

export type CartItem = {
  offerId: number
  productSlug: string
  productName: string
  imageUrl: string | null
  platform: string
  seller: string
  region: string
  price: number
  stock: number
  quantity: number
}

export type CartContextValue = {
  items: CartItem[]
  count: number
  total: number
  addItem: (item: Omit<CartItem, 'quantity'>) => void
  setQuantity: (offerId: number, quantity: number) => void
  removeItem: (offerId: number) => void
  clear: () => void
}

export const CartContext = createContext<CartContextValue | null>(null)

export function useCart(): CartContextValue {
  const value = useContext(CartContext)
  if (!value) throw new Error('useCart must be used inside CartProvider')
  return value
}