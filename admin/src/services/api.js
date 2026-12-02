import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
})

// Attach token on every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('tsf_admin_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  res => res,
  err => {
    const status = err.response?.status
    const url = err.config?.url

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
