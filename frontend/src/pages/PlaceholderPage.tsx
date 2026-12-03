import { useLocation } from 'react-router-dom'

export default function PlaceholderPage() {
  const { pathname } = useLocation()

  return (
    <div>
      <h1 className="text-3xl font-bold">Coming soon</h1>
      <p className="mt-2 text-brand-muted">Page: {pathname}</p>
    </div>
  )
}