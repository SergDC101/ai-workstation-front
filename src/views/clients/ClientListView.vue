<script setup lang="ts">
import { onMounted, ref, reactive, h } from 'vue'
import {
  NButton, NIcon, NSpin, NAlert, NDataTable, NPopconfirm,
  useMessage,
} from 'naive-ui'
import type { DataTableColumns } from 'naive-ui'
import {
  AddOutline, TrashOutline, RefreshOutline, EyeOutline, EyeOffOutline,
} from '@vicons/ionicons5'
import { storeToRefs } from 'pinia'
import { useClientsStore } from '@/stores/clients'
import type { Client } from '@/types/client'
import ClientCreateModal from '@/components/clients/ClientCreateModal.vue'

const message = useMessage()
const store = useClientsStore()
const { items, loading, error } = storeToRefs(store)

const showCreate = ref(false)

// Какие токены раскрыты (Set из uuid)
const visibleTokens = reactive(new Set<string>())

// Какой токен сейчас перегенерируется
const regenerating = ref<string | null>(null)

onMounted(() => {
  store.fetchAll().catch(() => {})
})

function toggleToken(uuid: string) {
  if (visibleTokens.has(uuid)) {
    visibleTokens.delete(uuid)
  } else {
    visibleTokens.add(uuid)
  }
}

async function handleRegenerate(uuid: string) {
  regenerating.value = uuid
  try {
    const res = await store.regenerateToken(uuid)
    message.success(res.message || 'Токен перегенерирован')
  } catch (e: any) {
    message.error(e?.response?.data?.detail ?? 'Не удалось перегенерировать токен')
  } finally {
    regenerating.value = null
  }
}

async function handleDelete(uuid: string) {
  try {
    const res = await store.remove(uuid)
    message.success(res.message || 'Клиент удалён')
  } catch (e: any) {
    message.error(e?.response?.data?.detail ?? 'Не удалось удалить клиента')
  }
}

async function copyToken(token: string) {
  try {
    await navigator.clipboard.writeText(token)
    message.success('Токен скопирован')
  } catch {
    message.error('Не удалось скопировать')
  }
}

function formatDate(date: string | null): string {
  if (!date) return '—'
  try {
    return new Date(date).toLocaleString('ru-RU', {
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit',
    })
  } catch {
    return date
  }
}

// ---- Колонки ----
const columns: DataTableColumns<Client> = [
  {
    title: 'Имя',
    key: 'name',
    ellipsis: { tooltip: true },
    minWidth: 180,
  },
  {
    title: 'Auth token',
    key: 'auth_token',
    minWidth: 340,
    render(row) {
      const visible = visibleTokens.has(row.uuid)
      const display = visible ? row.auth_token : '•'.repeat(28)
      return h('div', { class: 'token-cell' }, [
        h('span', { class: 'token-text' }, display),
        h(
          NButton,
          {
            quaternary: true,
            size: 'tiny',
            onClick: () => toggleToken(row.uuid),
          },
          {
            icon: () => h(NIcon, null, {
              default: () => h(visible ? EyeOffOutline : EyeOutline),
            }),
          },
        ),
        h(
          NButton,
          {
            quaternary: true,
            size: 'tiny',
            onClick: () => copyToken(row.auth_token),
          },
          { default: () => 'Копировать' },
        ),
      ])
    },
  },
  {
    title: 'Обновлён',
    key: 'date_update',
    width: 180,
    render(row) {
      return h('span', { class: 'date-cell' }, formatDate(row.date_update))
    },
  },
  {
    title: 'Действия',
    key: 'actions',
    width: 220,
    align: 'right',
    render(row) {
      return h('div', { class: 'actions-cell' }, [
        h(
          NPopconfirm,
          {
            onPositiveClick: () => handleRegenerate(row.uuid),
          },
          {
            trigger: () => h(
              NButton,
              {
                size: 'small',
                type: 'warning',
                ghost: true,
                loading: regenerating.value === row.uuid,
                disabled: !!regenerating.value && regenerating.value !== row.uuid,
              },
              {
                icon: () => h(NIcon, null, { default: () => h(RefreshOutline) }),
                default: () => 'Токен',
              },
            ),
            default: () =>
              `Перегенерировать токен для «${row.name}»? Старый перестанет работать.`,
          },
        ),
        h(
          NPopconfirm,
          {
            onPositiveClick: () => handleDelete(row.uuid),
          },
          {
            trigger: () => h(
              NButton,
              { size: 'small', type: 'error', ghost: true },
              {
                icon: () => h(NIcon, null, { default: () => h(TrashOutline) }),
              },
            ),
            default: () => `Удалить клиента «${row.name}»?`,
          },
        ),
      ])
    },
  },
]
</script>

<template>
  <div class="clients-view">
    <div class="clients-view__header">
      <h2 class="clients-view__title">Клиенты</h2>
      <n-button type="primary" @click="showCreate = true">
        <template #icon>
          <n-icon><AddOutline /></n-icon>
        </template>
        Создать клиента
      </n-button>
    </div>

    <n-alert v-if="error" type="error">{{ error }}</n-alert>

    <div v-if="loading" class="clients-view__loader">
      <n-spin size="large" />
    </div>

    <n-data-table
      v-else
      :columns="columns"
      :data="items"
      :bordered="false"
      :row-key="(row: Client) => row.uuid"
      size="medium"
    />

    <ClientCreateModal v-model:show="showCreate" />
  </div>
</template>

<style scoped>
.clients-view {
  display: flex;
  flex-direction: column;
  gap: 20px;
  height: 100%;
  min-height: 0;
}

.clients-view__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.clients-view__title {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  color: #111827;
  letter-spacing: -0.01em;
}

.clients-view__loader {
  display: flex;
  justify-content: center;
  padding: 60px 0;
}

:deep(.token-cell) {
  display: flex;
  align-items: center;
  gap: 6px;
}

:deep(.token-text) {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  color: #374151;
  letter-spacing: 0.02em;
}

:deep(.date-cell) {
  font-size: 13px;
  color: #6b7280;
}

:deep(.actions-cell) {
  display: flex;
  gap: 6px;
  justify-content: flex-end;
}
</style>