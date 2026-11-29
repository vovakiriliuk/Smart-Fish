import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean
}

export const AxiosService = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  withCredentials: true,
})

const refreshClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  withCredentials: true,
})

let onTokenRefreshed: ((token: string) => void) | null = null
let onAuthFailed: (() => void) | null = null

export function registerAuthHandlers(handlers: {
  onTokenRefreshed: (token: string) => void
  onAuthFailed: () => void
}) {
  onTokenRefreshed = handlers.onTokenRefreshed
  onAuthFailed = handlers.onAuthFailed
}

AxiosService.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

let isRefreshing = false;
let failedQueue: Array<{ resolve: (token: string) => void; reject: (error: unknown) => void }> = [];


const processQueue = (error?: unknown, token: string | null = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error || !token) {
      reject(error);
    } else {
      resolve(token);
    }
  });
  failedQueue = [];
}

const AUTH_SKIP_URLS = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout']

AxiosService.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined

    if (
      !originalRequest ||
      error.response?.status !== 401 ||
      originalRequest._retry ||
      AUTH_SKIP_URLS.some((url) => originalRequest.url?.includes(url))
    ) {
      return Promise.reject(error)
    }

    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        failedQueue.push({ resolve, reject })
      }).then((newToken) => {
        originalRequest.headers.Authorization = `Bearer ${newToken}`
        return AxiosService(originalRequest)
      })
    }

    originalRequest._retry = true
    isRefreshing = true

    try {
      const { data } = await refreshClient.post<{ accessToken: string }>('/auth/refresh')
      const newToken = data.accessToken

      localStorage.setItem('token', newToken)
      onTokenRefreshed?.(newToken)

      processQueue(null, newToken)

      originalRequest.headers.Authorization = `Bearer ${newToken}`
      return AxiosService(originalRequest)
    } catch (refreshError) {
      processQueue(refreshError, null)

      localStorage.removeItem('token')
      localStorage.removeItem('user')
      onAuthFailed?.()

      return Promise.reject(refreshError)
    } finally {
      isRefreshing = false
    }
  }
)
