import { createRouter, createWebHistory } from 'vue-router'
import DashboardLayout from '@/layouts/DashboardLayout.vue'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // Публичный роут
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/auth/LoginView.vue'),
      meta: { public: true },
    },

    // Приватный layout
    {
      path: '/',
      component: DashboardLayout,
      children: [
        {
          path: '',
          name: 'home',
          component: () => import('@/views/HomeView.vue'),
        },
        {
          path: 'agents',
          name: 'agents',
          component: () => import('@/views/agents/AgentsListView.vue'),
        },
        {
          path: 'agents/new',
          name: 'agent-create',
          component: () => import('@/views/agents/AgentCreateView.vue'),
        },
        {
          path: 'agents/:uuid',
          name: 'agent-detail',
          component: () => import('@/views/agents/AgentDetailView.vue'),
        },
        {
          path: 'sources',
          name: 'sources',
          component: () => import('@/views/sources/SourceListView.vue'),
        },
        {
          path: 'sources/:uuid',
          name: 'source-detail',
          component: () => import('@/views/sources/SourceDetailView.vue'),
        },
        {
          path: 'documents/:groupId',
          name: 'document-detail',
          component: () => import('@/views/documents/DocumentDetailView.vue'),
        },
        {
          path: 'permissions',
          name: 'permissions',
          component: () => import('@/views/permissions/PermissionListView.vue'),
        },
        {
          path: 'mcp',
          name: 'mcp',
          component: () => import('@/views/mcp/McpListView.vue'),
        },
        {
          path: 'mcp/:uuid',
          name: 'mcp-detail',
          component: () => import('@/views/mcp/McpDetailView.vue'),
        },
        {
          path: 'clients',
          name: 'clients',
          component: () => import('@/views/clients/ClientListView.vue'),
        },
      ],
    },

    // 404
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/NotFoundView.vue'),
    },
  ],
})

// Глобальный guard
router.beforeEach((to) => {
  const auth = useAuthStore()

  // Если роут публичный — пропускаем
  if (to.meta.public) {
    // Уже залогинен? → на главную
    if (auth.isAuthenticated() && to.name === 'login') {
      return { path: '/' }
    }
    return true
  }

  // Приватный роут и нет токена → на логин с redirect
  if (!auth.isAuthenticated()) {
    return {
      name: 'login',
      query: { redirect: to.fullPath },
    }
  }

  return true
})

export default router