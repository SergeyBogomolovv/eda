import { useEffect, useMemo, useState } from 'react'
import { authService } from '../services/authService'
import { getAuthToken, setAuthToken } from '../services/api'
import { AuthContext } from './authContext'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(Boolean(getAuthToken()))
  const [error, setError] = useState('')

  useEffect(() => {
    if (!getAuthToken()) {
      return
    }

    authService
      .me()
      .then(setUser)
      .catch(() => {
        setAuthToken(null)
        setUser(null)
      })
      .finally(() => setIsLoading(false))
  }, [])

  async function login(credentials) {
    setError('')
    const nextUser = await authService.login(credentials)
    setUser(nextUser)
    return nextUser
  }

  async function register(payload) {
    setError('')
    const nextUser = await authService.register(payload)
    setUser(nextUser)
    return nextUser
  }

  async function logout() {
    await authService.logout()
    setUser(null)
  }

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
      isLoading,
      error,
      setError,
      login,
      register,
      logout,
      setUser,
    }),
    [user, isLoading, error],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
