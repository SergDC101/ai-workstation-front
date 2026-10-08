<script setup lang="ts">
import { onMounted } from 'vue'
import {
  NConfigProvider, NMessageProvider, NDialogProvider,
  NNotificationProvider, ruRU, dateRuRU,
} from 'naive-ui'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()

onMounted(() => {
  // Если есть токен, но нет данных юзера — подгружаем
  if (auth.isAuthenticated() && !auth.user) {
    auth.fetchMe().catch(() => {})
  }
})
</script>

<template>
  <n-config-provider :locale="ruRU" :date-locale="dateRuRU">
    <n-message-provider>
      <n-dialog-provider>
        <n-notification-provider>
          <router-view />
        </n-notification-provider>
      </n-dialog-provider>
    </n-message-provider>
  </n-config-provider>
</template>