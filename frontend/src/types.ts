export type Platform = { id: number; name: string; slug: string }

export type Product = {
  id: number
  name: string
  slug: string
  image_url: string | null
  platform: Platform
  lowest_price: string | number
  list_price?: string | number | null
  discount_percent?: number
}

export type Banner = {
  id: number
  title: string
  subtitle: string | null
  image_url: string
  link_url: string
}
export type Paginated<T> = {
  data: T[]
  current_page: number
  last_page: number
  total: number
}
export type SearchResponse = {
  query: string
  count: number
  results: Product[]
}
export type Seller = {
  id: number
  name: string
  rating: string | number
  sales_count: number
}

export type Offer = {
  id: number
  price: string | number
  region: string
  stock: number
  seller: Seller
  is_cheapest: boolean
  is_top_rated: boolean
}

export type ProductDetail = {
  id: number
  name: string
  slug: string
  description: string | null
  image_url: string | null
  release_date: string | null
  platform: Platform
  offers: Offer[]
}
export type OrderSummary = {
  id: number
  total: string | number
  status: string
  created_at: string
  items_count: number
}

export type OrderItemDetail = {
  product_name: string
  product_slug: string
  image_url: string | null
  seller: string
  price: string | number
  key: string
}

export type OrderDetail = {
  id: number
  total: string | number
  status: string
  created_at: string
  items: OrderItemDetail[]
}