import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080'

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Attach JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('repmate_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // A failed sign-in is also a 401: let the form show it instead of reloading.
    if (error.response?.status === 401 && !error.config.url.includes('/auth/')) {
      localStorage.removeItem('repmate_token')
      localStorage.removeItem('repmate_user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api
