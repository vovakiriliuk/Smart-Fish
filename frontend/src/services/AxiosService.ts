import axios from 'axios'

export const AxiosService = axios.create({
  baseURL: 'http://localhost:3000/api'
})