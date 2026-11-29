import { createContext, useContext, useState, useEffect } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('tsf_admin_token')
    const stored = localStorage.getItem('tsf_admin_user')
    console.log('[Auth] Init — token:', token ? 'found' : 'none', '| user:', stored || 'none')
    if (token && stored) {
      try {
        const parsed = JSON.parse(stored)
        setAdmin(parsed)
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`
        console.log('[Auth] Restored session for:', parsed.email)
      } catch (e) {
        console.warn('[Auth] Failed to parse stored user, clearing')
        localStorage.removeItem('tsf_admin_token')
        localStorage.removeItem('tsf_admin_user')
      }
    }
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    console.log('[Auth] Attempting login for:', email)
    const res = await api.post('/auth/login', { email, password })
    console.log('[Auth] Login response:', res.data)

    const { token, admin: user } = res.data.data
    localStorage.setItem('tsf_admin_token', token)
    localStorage.setItem('tsf_admin_user', JSON.stringify(user))
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`
    setAdmin(user)
    console.log('[Auth] Login success, admin set:', user)
    return user
  }

  const logout = () => {
    localStorage.removeItem('tsf_admin_token')
    localStorage.removeItem('tsf_admin_user')
    delete api.defaults.headers.common['Authorization']
    setAdmin(null)
  }

  return (
    <AuthContext.Provider value={{ admin, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
