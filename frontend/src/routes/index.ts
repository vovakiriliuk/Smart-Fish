import { createRouter, createWebHistory } from 'vue-router'
import { routes } from './routes'
import PostPage from '../pages/PostPage.vue'
import { useAuthStore } from '../stores/auth'
import { decodeJwtPayload } from '../utils/jwt'

export const router = createRouter({
  history: createWebHistory(),
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    }

    const feedPaths = [routes.HOME, routes.FOLLOWING]
    const isStayingOnFeed = feedPaths.includes(to.path) && feedPaths.includes(from.path)

    if (to.path === from.path || isStayingOnFeed) {
      return false
    }

    return { top: 0 }
  },
  routes: [
    {
      path: routes.HOME,
      name: 'Home',
      component: () => import('../pages/HomePage.vue'),
    },
    {
      path: routes.FOLLOWING,
      name: 'Following',
      component: () => import('../pages/HomePage.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: routes.LOGIN,
      name: 'Login',
      component: () => import('../pages/LoginPage.vue'),
    },
    {
      path: routes.REGISTER,
      name: 'Register',
      component: () => import('../pages/RegisterPage.vue'),
    },
    {
      path: '/post',
      redirect: routes.CREATE_POST,
    },
    {
      path: routes.CREATE_POST,
      name: 'CreatePost',
      component: () => import('../pages/CreatePostPage.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/post/:id',
      name: 'PostDetails',
      component: PostPage,
    },
    {
      path: '/post/:id/edit',
      name: 'EditPost',
      component: () => import('../pages/EditPostPage.vue'),
      meta: { requiresAuth: true },
      beforeEnter: () => {
        return localStorage.getItem('token') ? true : '/login'
      },
    },
    {
      path: routes.PROFILE,
      name: 'Profile',
      component: () => import('../pages/ProfilePage.vue'),
    },
    {
      path: routes.SAVED_POSTS,
      name: 'SavedPosts',
      component: () => import('../pages/SavedPosts.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: routes.SEARCH,
      name: 'Search',
      component: () => import('../pages/SearchPage.vue'),
    },
    {
      path: routes.ABOUT,
      name: 'About',
      component: () => import('../pages/AboutPage.vue'),
    },
    {
      path: routes.CONTACT,
      name: 'Contact',
      component: () => import('../pages/ContactPage.vue'),
    },
    {
      path: routes.TERMS,
      name: 'Terms',
      component: () => import('../pages/TermsPage.vue'),
    },
    {
      path: routes.PRIVACY,
      name: 'Privacy',
      component: () => import('../pages/PrivacyPage.vue'),
    },
    {
      path: routes.NOTIFICATIONS,
      name: 'Notifications',
      component: () => import('../pages/NotificationsPage.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: routes.TAG_FEED,
      name: 'TagFeed',
      component: () => import('../pages/TagFeedPage.vue'),
    },
    {
      path: routes.ADMIN,
      name: 'AdminDashboard',
      component: () => import('../pages/AdminDashboardPage.vue'),
      meta: { requiresAdmin: true },
    },
    {
      path: routes.ADMIN_USERS,
      name: 'AdminUsers',
      component: () => import('../pages/AdminUsersPage.vue'),
      meta: { requiresAdmin: true },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'NotFound',
      component: () => import('../pages/NotFoundPage.vue'),
    },
  ],
})

router.beforeEach((to) => {
  if (to.meta.requiresAuth && !localStorage.getItem('token')) {
    return {
      path: routes.LOGIN,
      query: { redirect: to.fullPath },
    }
  }

  if (to.meta.requiresAdmin) {
    const token = localStorage.getItem('token')
    if (!token) {
      return {
        path: routes.LOGIN,
        query: { redirect: to.fullPath },
      }
    }

    const authStore = useAuthStore()
    const role = authStore.user?.role ?? decodeJwtPayload(token)?.role

    if (role !== 'admin') return routes.HOME
  }

  return true
})
