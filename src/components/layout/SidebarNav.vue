<script setup lang="ts">
import { useRoute } from 'vue-router'
import { NIcon } from 'naive-ui'
import {
  PeopleOutline,
  LockClosedOutline,
  DocumentTextOutline,
  ExtensionPuzzleOutline,
  PersonOutline,
} from '@vicons/ionicons5'

const route = useRoute()

const items = [
  { name: 'agents',      label: 'Агенты',    icon: PeopleOutline,           to: '/agents' },
  { name: 'permissions', label: 'Права',     icon: LockClosedOutline,       to: '/permissions' },
  { name: 'documents',   label: 'Документы', icon: DocumentTextOutline,     to: '/sources' },
  { name: 'mcp',         label: 'MCP',       icon: ExtensionPuzzleOutline,  to: '/mcp' },
  { name: 'clients',     label: 'Клиенты',   icon: PersonOutline,           to: '/clients' },
]

const isActive = (path: string) => route.path.startsWith(path)
</script>

<template>
  <nav class="sidebar-nav">
    <router-link
      v-for="item in items"
      :key="item.name"
      :to="item.to"
      class="sidebar-nav__item"
      :class="{ 'sidebar-nav__item--active': isActive(item.to) }"
    >
      <n-icon :size="20" class="sidebar-nav__icon">
        <component :is="item.icon" />
      </n-icon>
      <span class="sidebar-nav__label">{{ item.label }}</span>
    </router-link>
  </nav>
</template>

<style scoped>
.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
  background: #ffffff;
  border-radius: 12px;
  padding: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.sidebar-nav__item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 8px;
  color: #374151;
  text-decoration: none;
  font-size: 15px;
  font-weight: 500;
  transition: background 0.15s, color 0.15s;
}

.sidebar-nav__item:hover {
  background: #f3f4f6;
}

.sidebar-nav__item--active {
  background: #FFF7ED;
  color: #F97316;
}

.sidebar-nav__icon {
  display: flex;
  align-items: center;
}

.sidebar-nav__label {
  line-height: 1;
}
</style>