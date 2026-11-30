import { defineStore } from 'pinia'
import { AuthService } from '../services/AuthService'
import type { User } from '../types/interfaces/user.interface'
import type { LoginFormData, RegisterFormData } from '../types/types/auth.type'
import { decodeJwtPayload } from '../utils/jwt'

interface AuthState {
  user: User | null
  token: string | null
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => {
    let savedUser: User | null = null
    try {
      const item = localStorage.getItem('user')
      if (item) savedUser = JSON.parse(item)
    } catch {
      savedUser = null
    }

    return {
      user: savedUser,
      token: localStorage.getItem('token'),
    }
  },
  getters: {
    isAdmin(state): boolean {
      if (!state.token) return false
      if (state.user?.role === 'admin') return true
      return decodeJwtPayload(state.token)?.role === 'admin'
    },
  },
  actions: {
    syncUserFromToken(token: string | null) {
      if (!token) return
      const payload = decodeJwtPayload(token)
      if (!payload) return
      this.user = {
        ...(this.user || { username: '', displayName: '', email: '' }),
        id: payload.sub,
        role: payload.role,
      }
      localStorage.setItem('user', JSON.stringify(this.user))
    },
    async login(credentials: LoginFormData) {
      const response = await AuthService.login(credentials)
      this.user = response.data.user
      this.token = response.data.accessToken || response.data.token

      if (this.token) localStorage.setItem('token', this.token)
      if (this.user) localStorage.setItem('user', JSON.stringify(this.user))
      this.syncUserFromToken(this.token)
    },
    async register(userData: RegisterFormData) {
      const response = await AuthService.register(userData)
      this.user = response.data.user
      this.token = response.data.accessToken || response.data.token

      if (this.token) localStorage.setItem('token', this.token)
      if (this.user) localStorage.setItem('user', JSON.stringify(this.user))
      this.syncUserFromToken(this.token)
    },
    setToken(token: string) {
      this.token = token
      localStorage.setItem('token', token)
      this.syncUserFromToken(token)
    },
    clearSession() {
      this.user = null
      this.token = null
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    },
    async logout() {
      try {
        if (this.token) {
          await AuthService.logout()
        }
      } catch {
      } finally {
        this.clearSession()
      }
    },
    async fetchCurrentUser() {
      if (!this.token) return

      try {
        const response = await AuthService.getMe()
        const user = response.data.user ?? response.data
        this.user = user
        localStorage.setItem('user', JSON.stringify(user))
      } catch (error: any) {
        const status = error?.response?.status
        if (status === 401 || status === 403) {
          this.clearSession()
        }
      }
    },
  },
})
