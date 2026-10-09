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
}

.dashboard-body {
  position: relative;
  flex: 1;
  display: flex;
  gap: 16px;
  padding: 16px;
  min-height: 0;
  overflow: hidden;

  background-color: #fffbf6;
  background-image:
    radial-gradient(circle at 10% 10%, rgba(249, 115, 22, 0.10) 0%, transparent 42%),
    radial-gradient(circle at 90% 15%, rgba(234, 88, 12, 0.07) 0%, transparent 45%),
    radial-gradient(circle at 80% 90%, rgba(251, 146, 60, 0.09) 0%, transparent 45%),
    radial-gradient(circle at 15% 90%, rgba(253, 186, 116, 0.12) 0%, transparent 42%);
}

.dashboard-body::before {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  background-image:
    radial-gradient(rgba(249, 115, 22, 0.14) 1px, transparent 1px);
  background-size: 22px 22px;
}

.dashboard-sidebar,
.dashboard-content {
  position: relative;
  z-index: 1;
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
  background: rgba(255, 255, 255, 0.75);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border-radius: 12px;
  padding: 24px;
  overflow-y: auto;
  min-width: 0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.6);
}
</style>