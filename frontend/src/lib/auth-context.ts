import { createContext, useContext } from 'react'

export type User = { id: number; name: string; email: string }

export type AuthContextValue = {
  user: User | null
  loading: boolean // true while we check if a saved token is still valid
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}