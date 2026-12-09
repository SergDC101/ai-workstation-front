<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import { NSpin, NAlert, NIcon, NButton, useMessage } from 'naive-ui'
import { AddOutline } from '@vicons/ionicons5'
import { usePermissionsStore } from '@/stores/permissions'
import { useAgentsStore } from '@/stores/agents'
import { useClientsStore } from '@/stores/clients'
import type { Permission } from '@/types/permission'
import PermissionTable from '@/components/permissions/PermissionTable.vue'
import PermissionCreateModal from '@/components/permissions/PermissionCreateModal.vue'

const message = useMessage()
const permissionsStore = usePermissionsStore()
const agentsStore = useAgentsStore()
const clientsStore = useClientsStore()

const selection = ref<Record<string, string | null>>({})
const originalSelection = ref<Record<string, string | null>>({})

const showCreate = ref(false)
const applying = ref<string | null>(null)

onMounted(async () => {
  await Promise.all([
    permissionsStore.fetchAll().catch(() => {}),
    agentsStore.items.length === 0
      ? agentsStore.fetchAll().catch(() => {})
      : Promise.resolve(),
    clientsStore.items.length === 0
      ? clientsStore.fetchAll().catch(() => {})
      : Promise.resolve(),
  ])
  initSelection()
})

function getCurrentAgentId(perm: Permission): string | null {
  return perm.available_workstations[0]?.agent_id ?? null
}

function getExternalToken(perm: Permission): string | null {
  return perm.available_workstations[0]?.external_token ?? null
}

function initSelection() {
  const all = [...permissionsStore.chatwoot, ...permissionsStore.other]
  const sel: Record<string, string | null> = {}
  for (const perm of all) {
    sel[perm.name] = getCurrentAgentId(perm)
  }
  selection.value = { ...sel }
  originalSelection.value = { ...sel }
}

const agentOptions = computed(() =>
  agentsStore.items.map((a) => ({ label: a.name, value: a.uuid })),
)

const clientOptions = computed(() =>
  clientsStore.items.map((c) => ({ label: c.name, value: c.uuid })),
)

/**
 * Применить изменение агента.
 * — есть external_token → PATCH
 * — нет → POST с chatwoot_token (chatwoot) или без доп. параметров (other)
 */
async function handleApply(perm: Permission, variant: 'chatwoot' | 'other') {
  const agentId = selection.value[perm.name]
  if (!agentId) {
    message.warning('Выберите агента')
    return
  }

  const existingToken = getExternalToken(perm)
  applying.value = perm.name

  try {
    if (existingToken) {
      const res = await permissionsStore.update(agentId, existingToken)
      message.success(res.message || 'Разрешение обновлено')
    } else {
      if (variant === 'chatwoot') {
        if (!perm.token_chatwoot) {
          message.error('У сервиса нет chatwoot_token')
          return
        }
        const res = await permissionsStore.create(
          perm.name,
          agentId,
          {
            chatwootToken: perm.token_chatwoot,
            clientId: perm.client_uuid ?? perm.client_id ?? undefined,  // ← добавить
          },
        )
        message.success(res.message || 'Агент привязан к сервису')
      } else {
        // Other: клиент уже известен из самой записи, отправляем его id
        const clientId = perm.client_uuid ?? perm.client_id
        const res = await permissionsStore.create(
          perm.name,
          agentId,
          clientId ? { clientId } : undefined,
        )
        message.success(res.message || 'Разрешение создано')
      }
    }
    initSelection()
  } catch (e: any) {
    message.error(e?.response?.data?.detail ?? 'Не удалось сохранить изменения')
  } finally {
    applying.value = null
  }
}

function handleCreated() {
  initSelection()
}

async function handleRemove(perm: Permission) {
  const token = getExternalToken(perm)
  if (!token) {
    message.warning('Не удалось определить токен для удаления')
    return
  }
  try {
    const res = await permissionsStore.remove(token)
    message.success(res.message || 'Разрешение удалено')
    initSelection()
  } catch (e: any) {
    message.error(e?.response?.data?.detail ?? 'Не удалось удалить')
  }
}

function openCreateOther() {
  showCreate.value = true
}
</script>

<template>
  <div class="permissions-view">
    <div class="permissions-view__header">
      <h2 class="permissions-view__title">Доступы</h2>
      <p class="permissions-view__subtitle">
        Управление привязкой агентов к внешним сервисам
      </p>
    </div>

    <n-alert v-if="permissionsStore.error" type="error">
      {{ permissionsStore.error }}
    </n-alert>

    <div v-if="permissionsStore.loading" class="permissions-view__loader">
      <n-spin size="large" />
    </div>

    <template v-else>
      <!-- === Chatwoot === -->
      <PermissionTable
        title="Chatwoot"
        variant="primary"
        :items="permissionsStore.chatwoot"
        :agents="agentOptions"
        :show-token="true"
        :applying="applying"
        :selection="selection"
        :original-selection="originalSelection"
        @update:selection="(v) => (selection = v)"
        @apply="(p) => handleApply(p, 'chatwoot')"
        @remove="handleRemove"
      />

      <!-- === Другие === -->
      <PermissionTable
        title="Другие"
        variant="neutral"
        :items="permissionsStore.other"
        :agents="agentOptions"
        :show-token="false"
        :applying="applying"
        :selection="selection"
        :original-selection="originalSelection"
        @update:selection="(v) => (selection = v)"
        @apply="(p) => handleApply(p, 'other')"
        @remove="handleRemove"
      >
        <template #actions>
          <n-button size="small" type="primary" @click="openCreateOther">
            <template #icon>
              <n-icon><AddOutline /></n-icon>
            </template>
            Добавить сервис
          </n-button>
        </template>
      </PermissionTable>
    </template>

    <!-- Модалка создания (только для «Другие») -->
    <PermissionCreateModal
      v-model:show="showCreate"
      :agents="agentOptions"
      :clients="clientOptions"
      @created="handleCreated"
    />
  </div>
</template>

<style scoped>
.permissions-view {
  display: flex;
  flex-direction: column;
  gap: 28px;
  height: 100%;
  min-height: 0;
}

.permissions-view__header {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.permissions-view__title {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  color: #111827;
  letter-spacing: -0.01em;
}

.permissions-view__subtitle {
  margin: 0;
  font-size: 14px;
  color: #6b7280;
}

.permissions-view__loader {
  display: flex;
  justify-content: center;
  padding: 60px 0;
}
</style>