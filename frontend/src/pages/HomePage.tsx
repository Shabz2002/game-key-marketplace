import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'

type Banner = { id: number; title: string; subtitle: string | null }

export default function HomePage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['banners'],
    queryFn: () => api<Banner[]>('/home/banners'),
  })

  return (
    <div>
      <h1 className="text-3xl font-bold">Home</h1>
      {isLoading && <p>Loading...</p>}
      {error && <p className="text-red-400">Error: {error.message}</p>}
      <ul className="mt-4 list-disc pl-6">
        {data?.map((banner) => (
          <li key={banner.id}>
            {banner.title} <span className="text-brand-muted">{banner.subtitle}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}