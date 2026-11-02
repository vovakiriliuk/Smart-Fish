import axios from 'axios'

export const AxiosService = axios.create({
  baseURL: 'http://localhost:3000/api'
})

AxiosService.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})