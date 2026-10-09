<script setup lang="ts">
import { onMounted } from 'vue'
import {
  NConfigProvider, NMessageProvider, NDialogProvider,
  NNotificationProvider, ruRU, dateRuRU,
  type GlobalThemeOverrides,
} from 'naive-ui'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()

onMounted(() => {
  if (auth.isAuthenticated() && !auth.user) {
    auth.fetchMe().catch(() => {})
  }
})

const themeOverrides: GlobalThemeOverrides = {
  common: {
    // Primary — оранжевый
    primaryColor: '#F97316',
    primaryColorHover: '#EA580C',
    primaryColorPressed: '#C2410C',
    primaryColorSuppl: '#FB923C',

    // Info — тёмно-синий
    infoColor: '#1E40AF',
    infoColorHover: '#1D4ED8',
    infoColorPressed: '#1E3A8A',
    infoColorSuppl: '#3B82F6',

    // Статусы
    successColor: '#10B981',
    warningColor: '#F59E0B',
    errorColor: '#EF4444',
  },
}
</script>

<template>
  <n-config-provider
    :locale="ruRU"
    :date-locale="dateRuRU"
    :theme-overrides="themeOverrides"
  >
    <n-message-provider>
      <n-dialog-provider>
        <n-notification-provider>
          <router-view />
        </n-notification-provider>
      </n-dialog-provider>
    </n-message-provider>
  </n-config-provider>
</template>