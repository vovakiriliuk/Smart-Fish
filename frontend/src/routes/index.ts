import { createRouter, createWebHistory } from 'vue-router'
import { routes } from './routes'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: routes.HOME,
      name: 'Home',
      component: () => import('../pages/HomePage.vue')
    },
  ]
})