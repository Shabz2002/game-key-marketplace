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