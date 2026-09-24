import { createRouter, createWebHistory } from 'vue-router'
import DashboardLayout from '@/layouts/DashboardLayout.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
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
          path: 'permissions',
          name: 'permissions',
          component: () => import('@/views/permissions/PermissionListView.vue'),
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
          path: 'mcp',
          name: 'mcp',
          component: () => import('@/views/mcp/McpListView.vue'),
        },
        {
          path: 'mcp/:uuid',
          name: 'mcp-detail',
          component: () => import('@/views/mcp/McpDetailView.vue'),
        },
      ],
    },
  ],
})

export default router