import { createRouter, createWebHistory } from 'vue-router'
import { routes } from './routes'
import PostPage from '../pages/PostPage.vue'
import { useAuthStore } from '../stores/auth'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: routes.HOME,
      name: 'Home',
      component: () => import('../pages/HomePage.vue')
    },
    {
      path: routes.FOLLOWING,
      name: 'Following',
      component: () => import('../pages/HomePage.vue'),
      meta: { requiresAuth: true }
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
      component: () => import('../pages/CreatePostPage.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/post/:id',
      name: 'PostDetails',
      component: PostPage
    },
    {
      path: '/post/:id/edit',
      name: 'EditPost',
      component: () => import('../pages/EditPostPage.vue'),
      meta: { requiresAuth: true },
      beforeEnter: () => {
        return localStorage.getItem('token') ? true : '/login'
      }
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
    ,{ path: routes.ADMIN, name: 'AdminDashboard', component: () => import('../pages/AdminDashboardPage.vue'), meta: { requiresAdmin: true } }
    ,{ path: routes.ADMIN_USERS, name: 'AdminUsers', component: () => import('../pages/AdminUsersPage.vue'), meta: { requiresAdmin: true } }
  ]
})

router.beforeEach((to) => {
  if (to.meta.requiresAuth && !localStorage.getItem('token')) return '/login'
  if (to.meta.requiresAdmin) {
    const user = useAuthStore().user as any
    if (!localStorage.getItem('token')) return '/login'
    if (user?.role !== 'admin') return '/'
  }
  return true
})
