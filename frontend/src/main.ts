import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import { createPinia } from 'pinia'
import { router } from './routes/index.ts'
import { registerAuthHandlers } from './services/AxiosService.ts'
import { useAuthStore } from './stores/auth.ts'
import { useNotificationStore } from './stores/notifications.ts'

const pinia = createPinia()
const app = createApp(App)

app.use(pinia).use(router)

const authStore = useAuthStore()
const notificationStore = useNotificationStore()

registerAuthHandlers({
  onTokenRefreshed: (token) => authStore.setToken(token),
  onAuthFailed: () => {
    notificationStore.reset()
    authStore.clearSession()
    if (router.currentRoute.value.meta.requiresAuth) {
      router.push('/login')
    }
  },
})

if (authStore.token) {
  authStore.fetchCurrentUser()
  notificationStore.startPolling()
}

app.mount('#app')
