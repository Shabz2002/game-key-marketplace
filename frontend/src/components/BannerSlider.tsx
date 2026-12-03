import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import type { Banner } from '../types'

export default function BannerSlider() {
  const [index, setIndex] = useState(0)

  const { data: banners, isLoading, error } = useQuery({
    queryKey: ['home', 'banners'],
    queryFn: () => api<Banner[]>('/home/banners'),
  })

  // Move to the next banner every 5 seconds
  useEffect(() => {
    if (!banners || banners.length < 2) return
    const timer = setInterval(() => setIndex((i) => (i + 1) % banners.length), 5000)
    return () => clearInterval(timer)
  }, [banners])

  if (isLoading) {
    return <div className="aspect-[3/1] w-full animate-pulse rounded-(--radius-card) bg-brand-card" />
  }

  if (error || !banners || banners.length === 0) return null

  const banner = banners[index]

  return (
    <div className="relative overflow-hidden rounded-(--radius-card)">
      <Link to={banner.link_url}>
        <img src={banner.image_url} alt={banner.title} className="aspect-[3/1] w-full object-cover" />
        <div className="absolute inset-0 flex flex-col justify-center bg-gradient-to-r from-black/60 to-transparent p-6 sm:p-10">
          <h1 className="max-w-md text-2xl font-extrabold sm:text-4xl">{banner.title}</h1>
          {banner.subtitle && <p className="mt-2 max-w-md text-brand-muted">{banner.subtitle}</p>}
          <span className="mt-4 w-fit rounded-full bg-brand-primary px-5 py-2 text-sm font-semibold">
            Shop now
          </span>
        </div>
      </Link>

      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
        {banners.map((b, i) => (
          <button
            key={b.id}
            onClick={() => setIndex(i)}
            aria-label={`Show banner ${i + 1}`}
            className={`h-2.5 w-2.5 rounded-full ${i === index ? 'bg-brand-accent' : 'bg-white/50'}`}
          />
        ))}
      </div>
    </div>
  )
}