import { useEffect, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { api, ApiError, clearToken, getToken, setToken } from '../lib/api'
import { AuthContext, type User } from '../lib/auth-context'

type AuthResponse = { user: User; token: string }

export default function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [user, setUser] = useState<User | null>(null)
  // If there is a saved token, we must ask the backend if it is still valid
  const [loading, setLoading] = useState(() => getToken() !== null)

  useEffect(() => {
    if (!getToken()) return

    api<User>('/auth/me')
      .then(setUser)
      .catch((error) => {
        // 401 means the token is no longer valid, so we forget it
        if (error instanceof ApiError && error.status === 401) clearToken()
      })
      .finally(() => setLoading(false))
  }, [])

  async function login(email: string, password: string) {
    const result = await api<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    setToken(result.token)
    setUser(result.user)
  }

  async function register(name: string, email: string, password: string) {
    const result = await api<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    })
    setToken(result.token)
    setUser(result.user)
  }

  async function logout() {
    try {
      await api('/auth/logout', { method: 'POST' })
    } catch {
      // Even if the server cannot be reached, we sign out in the browser
    }
    clearToken()
    setUser(null)
    queryClient.clear() // so the next person never sees cached orders
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}