<script setup lang="ts">
import { NLayout, NLayoutSider, NLayoutContent } from 'naive-ui'
import SidebarNav from '@/components/layout/SidebarNav.vue'
import UserCard from '@/components/layout/UserCard.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
</script>

<template>
  <div class="dashboard-layout">
    <AppHeader />

    <div class="dashboard-body">
      <!-- Левая колонка: навигация + карточка юзера -->
      <aside class="dashboard-sidebar">
        <SidebarNav class="dashboard-sidebar__nav" />
        <UserCard class="dashboard-sidebar__user" />
      </aside>

      <!-- Правая колонка: контент -->
      <main class="dashboard-content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<style scoped>
.dashboard-layout {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f5f6fa;
}

.dashboard-body {
  flex: 1;
  display: flex;
  gap: 16px;
  padding: 16px;
  min-height: 0; /* важно для внутреннего скролла */
}

.dashboard-sidebar {
  width: 25%;
  min-width: 240px;
  max-width: 320px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-height: 0;
}

.dashboard-sidebar__nav {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}

.dashboard-sidebar__user {
  flex-shrink: 0;
}

.dashboard-content {
  flex: 1;
  background: #ffffff;
  border-radius: 12px;
  padding: 24px;
  overflow-y: auto;
  min-width: 0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}
</style>