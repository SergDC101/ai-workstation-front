<script setup lang="ts">
import { computed } from 'vue'
import { NAvatar, NIcon, NButton, NTooltip } from 'naive-ui'
import { SettingsOutline, LogOutOutline } from '@vicons/ionicons5'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()

const displayName = computed(() => {
  const email = auth.user?.email
  if (email) {
    const name = email.split('@')[0]
    if (name) return name
  }
  return 'Пользователь'
})

const avatarText = computed(() => {
  const name = displayName.value ?? 'П'
  return name.charAt(0).toUpperCase()
})

const handleLogout = () => {
  auth.logout()
  router.push('/login')
}
</script>

<template>
  <div class="user-card">
    <div class="user-card__info">
      <n-avatar round :size="40">
        {{ avatarText }}
      </n-avatar>
      <div class="user-card__name" :title="displayName">
        {{ displayName }}
      </div>
    </div>

    <div class="user-card__actions">
      <n-tooltip trigger="hover">
        <template #trigger>
          <n-button quaternary circle size="small" @click="router.push('/settings')">
            <template #icon>
              <n-icon :size="18"><SettingsOutline /></n-icon>
            </template>
          </n-button>
        </template>
        Настройки
      </n-tooltip>

      <n-tooltip trigger="hover">
        <template #trigger>
          <n-button quaternary circle size="small" @click="handleLogout">
            <template #icon>
              <n-icon :size="18"><LogOutOutline /></n-icon>
            </template>
          </n-button>
        </template>
        Выйти
      </n-tooltip>
    </div>
  </div>
</template>

<style scoped>
.user-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  background: #ffffff;
  border-radius: 12px;
  padding: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.user-card__info {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.user-card__name {
  font-size: 14px;
  font-weight: 600;
  color: #111827;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-card__actions {
  display: flex;
  gap: 4px;
  flex-shrink: 0;
}
</style>