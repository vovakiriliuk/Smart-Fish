import { createRouter, createWebHistory } from 'vue-router'
import { routes } from './routes'
import PostPage from '../pages/PostPage.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: routes.HOME,
      name: 'Home',
      component: () => import('../pages/HomePage.vue')
    },
    {
      path: routes.LOGIN,
      name: 'Login',
      component: () => import('../pages/LoginPage.vue')
    },
    {
      path: routes.REGISTER,
      name: 'Register',
      component: () => import('../pages/RegisterPage.vue')
    },
    {
      path: routes.CREATE_POST,
      name: 'CreatePost',
      component: () => import('../pages/CreatePostPage.vue')
    },
    {
      path: '/post/:id',
      name: 'PostDetails',
      component: PostPage
    },
    {
      path: routes.PROFILE,
      name: 'Profile',
      component: () => import('../pages/ProfilePage.vue')
    },
    {
      path: routes.SAVED_POSTS,
      name: 'SavedPosts',
      component: () => import('../pages/SavedPosts.vue'),
      meta: { requiresAuth: true }
}
  ]
})