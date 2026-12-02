import { useState, useCallback } from 'react'
import { auth as authApi } from '../services/api'

export function useAuth() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const getUser = () => {
    try { return JSON.parse(localStorage.getItem('sentinel_user') || 'null') }
    catch { return null }
  }

  const isAuthenticated = !!localStorage.getItem('sentinel_token')
  const user = getUser()

  const login = useCallback(async (username, password) => {
    setLoading(true); setError(null)
    try {
      const res = await authApi.login(username, password)
      localStorage.setItem('sentinel_token', res.data.access_token)
      localStorage.setItem('sentinel_user', JSON.stringify(res.data.user))
      return { success: true }
    } catch (e) {
      const msg = e.response?.data?.detail || 'Login failed'
      setError(msg)
      return { success: false, error: msg }
    } finally { setLoading(false) }
  }, [])

  const register = useCallback(async (data) => {
    setLoading(true); setError(null)
    try {
      const res = await authApi.register(data)
      localStorage.setItem('sentinel_token', res.data.access_token)
      localStorage.setItem('sentinel_user', JSON.stringify(res.data.user))
      return { success: true }
    } catch (e) {
      const msg = e.response?.data?.detail || 'Registration failed'
      setError(msg)
      return { success: false, error: msg }
    } finally { setLoading(false) }
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('sentinel_token')
    localStorage.removeItem('sentinel_user')
    window.location.href = '/login'
  }, [])

  return { isAuthenticated, user, loading, error, login, register, logout }
}
