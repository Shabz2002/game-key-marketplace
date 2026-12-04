const API_URL = import.meta.env.VITE_API_URL as string

// Storage can be blocked in some browsers, so every access is wrapped in try/catch
export function getToken(): string | null {
  try {
    return localStorage.getItem('token')
  } catch {
    return null
  }
}

export function setToken(token: string) {
  try {
    localStorage.setItem('token', token)
  } catch {
    // The user stays logged in until the page is refreshed
  }
}

export function clearToken() {
  try {
    localStorage.removeItem('token')
  } catch {
    // Nothing to do
  }
}

// An error that also knows the status code and the field errors from Laravel
export class ApiError extends Error {
  status: number
  errors: Record<string, string[]>

  constructor(message: string, status: number, errors: Record<string, string[]> = {}) {
    super(message)
    this.status = status
    this.errors = errors
  }
}

// The first field error if there is one (like "The email has already been taken."), else the message
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    const first = Object.values(error.errors)[0]?.[0]
    return first ?? error.message
  }
  return 'Something went wrong. Please try again.'
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken()

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    throw new ApiError(body.message ?? 'Something went wrong', response.status, body.errors ?? {})
  }

  if (response.status === 204) return undefined as T
  return response.json()
}