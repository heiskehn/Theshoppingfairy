import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
})

// Attach token on every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('tsf_admin_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  // Debug: log every outgoing request
  console.log(`[API] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`, config.data || '')
  return config
})

api.interceptors.response.use(
  res => {
    console.log(`[API] ✅ ${res.status}`, res.config.url, res.data)
    return res
  },
  err => {
    const status = err.response?.status
    const url = err.config?.url

    console.error(`[API] ❌ ${status}`, url, err.response?.data)

    // Only auto-redirect to login on 401 if it's NOT the login endpoint itself
    if (status === 401 && url !== '/auth/login') {
      localStorage.removeItem('tsf_admin_token')
      localStorage.removeItem('tsf_admin_user')
      window.location.href = '/login'
    }

    return Promise.reject(err)
  }
)

export default api
