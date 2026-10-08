<script setup lang="ts">
import { ref } from 'vue'
import {
  NButton, NIcon, NTag, NTooltip, NPopconfirm, NSelect, useMessage,
} from 'naive-ui'
import type { SelectOption } from 'naive-ui'
import {
  CheckmarkOutline, CopyOutline, TrashOutline,
} from '@vicons/ionicons5'
import type { Permission } from '@/types/permission'

const props = defineProps<{
  title: string
  items: Permission[]
  agents: SelectOption[]
  showToken?: boolean
  variant?: 'primary' | 'neutral'
  applying?: string | null
  selection: Record<string, string | null>
  originalSelection: Record<string, string | null>
}>()

const emit = defineEmits<{
  (e: 'update:selection', value: Record<string, string | null>): void
  (e: 'apply', perm: Permission): void
  (e: 'remove', perm: Permission): void
}>()

const message = useMessage()
const unlinking = ref(false)

function getExternalToken(perm: Permission): string | null {
  return perm.available_workstations[0]?.external_token ?? null
}

function isChanged(perm: Permission): boolean {
  return props.selection[perm.name] !== props.originalSelection[perm.name]
}

function setSelection(permName: string, value: string | null) {
  emit('update:selection', { ...props.selection, [permName]: value })
}

async function copyToken(token: string) {
  try {
    await navigator.clipboard.writeText(token)
    message.success('Токен скопирован')
  } catch {
    message.error('Не удалось скопировать')
  }
}
</script>

<template>
  <div class="perm-table">
    <!-- ==== Цветная шапка ==== -->
    <div
      class="perm-table__titlebar"
      :class="`perm-table__titlebar--${variant ?? 'neutral'}`"
    >
      <div class="perm-table__titlebar-left">
        <h3 class="perm-table__title">{{ title }}</h3>
        <n-tag
          size="small"
          round
          :type="variant === 'primary' ? 'info' : 'default'"
        >
          {{ items.length }}
        </n-tag>
      </div>

      <div class="perm-table__titlebar-actions">
        <slot name="actions" />
      </div>
    </div>

    <!-- ==== Тело таблицы ==== -->
    <div class="perm-table__body">
      <!-- Header -->
      <div class="row row--header">
        <div class="cell cell--name">Внешний сервис</div>
        <div class="cell cell--client">Клиент</div>
        <div class="cell cell--agent">Агент</div>
        <div class="cell cell--token">External token</div>
        <div class="cell cell--action"></div>
      </div>

      <!-- Rows -->
      <div
        v-for="perm in items"
        :key="perm.name"
        class="row"
      >
        <!-- Название -->
        <div class="cell cell--name">
          <span class="perm-name" :title="perm.name">{{ perm.name }}</span>
        </div>

        <!-- Клиент (только чтение) -->
        <div class="cell cell--client">
          <span class="client-name" :title="perm.client_name ?? '—'">
            {{ perm.client_name ?? '—' }}
          </span>
        </div>

        <!-- Агент -->
        <div class="cell cell--agent">
          <n-select
            :value="selection[perm.name] ?? null"
            :options="agents"
            :placeholder="perm.available_workstations.length === 0
              ? 'Агент не привязан'
              : 'Выберите агента'"
            clearable
            filterable
            size="small"
            @update:value="(v: string | null) => setSelection(perm.name, v)"
          />
        </div>

        <!-- External token -->
        <div class="cell cell--token">
          <template v-if="getExternalToken(perm)">
            <n-tag size="small" round class="token-tag">
              <span class="token-text" :title="getExternalToken(perm)!">
                {{ getExternalToken(perm) }}
              </span>
            </n-tag>
            <n-tooltip trigger="hover">
              <template #trigger>
                <n-button
                  quaternary
                  size="tiny"
                  @click="copyToken(getExternalToken(perm)!)"
                >
                  <template #icon>
                    <n-icon><CopyOutline /></n-icon>
                  </template>
                </n-button>
              </template>
              Скопировать токен
            </n-tooltip>
          </template>
          <span v-else class="token-empty">—</span>
        </div>

        <!-- Действия -->
        <div class="cell cell--action">
          <transition name="fade">
            <n-button
              v-if="isChanged(perm)"
              type="primary"
              size="small"
              :loading="applying === perm.name"
              :disabled="!!applying && applying !== perm.name"
              @click="emit('apply', perm)"
            >
              <template #icon>
                <n-icon><CheckmarkOutline /></n-icon>
              </template>
              Применить
            </n-button>
          </transition>

          <n-popconfirm
            v-if="getExternalToken(perm)"
            @positive-click="() => emit('remove', perm)"
          >
            <template #trigger>
              <n-button
                quaternary
                size="small"
                type="error"
                :disabled="unlinking"
              >
                <template #icon>
                  <n-icon><TrashOutline /></n-icon>
                </template>
              </n-button>
            </template>
            Удалить сервис «{{ perm.name }}»?
          </n-popconfirm>
        </div>
      </div>

      <!-- Пусто -->
      <div v-if="items.length === 0" class="perm-table__empty">
        Нет записей
      </div>
    </div>
  </div>
</template>

<style scoped>
.perm-table {
  display: flex;
  flex-direction: column;
}

/* ==== Цветная шапка ==== */
.perm-table__titlebar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 16px;
  border-radius: 12px 12px 0 0;
  border: 1px solid #e5e7eb;
  border-bottom: none;
}

.perm-table__titlebar-left {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.perm-table__titlebar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.perm-table__titlebar--primary {
  background: linear-gradient(90deg, #eef2ff 0%, #f5f3ff 100%);
  border-color: #c7d2fe;
}

.perm-table__titlebar--primary .perm-table__title {
  color: #4338ca;
}

.perm-table__titlebar--neutral {
  background: #f9fafb;
  border-color: #e5e7eb;
}

.perm-table__titlebar--neutral .perm-table__title {
  color: #374151;
}

.perm-table__title {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

/* ==== Тело ==== */
.perm-table__body {
  display: flex;
  flex-direction: column;
  border: 1px solid #e5e7eb;
  border-radius: 0 0 12px 12px;
  overflow: hidden;
  background: #ffffff;
}

.row {
  display: grid;
  grid-template-columns:
    minmax(180px, 1fr)
    minmax(160px, 1fr)
    minmax(200px, 1fr)
    minmax(220px, 1.2fr)
    160px;
  gap: 16px;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #f3f4f6;
  transition: background 0.15s;
}

.row:last-child {
  border-bottom: none;
}

.row:hover:not(.row--header) {
  background: #fafafa;
}

.row--header {
  background: #f9fafb;
  font-size: 12px;
  font-weight: 700;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  padding: 10px 16px;
}

.cell {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.cell--name {
  font-size: 15px;
  font-weight: 600;
  color: #111827;
}

.perm-name {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cell--client {
  font-size: 14px;
  color: #374151;
}

.client-name {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cell--token {
  font-size: 13px;
  color: #374151;
}

.token-tag {
  max-width: 200px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
}

.token-text {
  display: inline-block;
  max-width: 180px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  vertical-align: bottom;
}

.token-empty {
  color: #d1d5db;
  font-size: 14px;
}

.cell--action {
  justify-content: flex-end;
  gap: 6px;
}

.perm-table__empty {
  padding: 24px 16px;
  text-align: center;
  color: #9ca3af;
  font-size: 14px;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Адаптив */
@media (max-width: 1280px) {
  .row {
    grid-template-columns: 1fr 1fr;
    grid-template-areas:
      'name action'
      'client client'
      'agent agent'
      'token token';
    row-gap: 8px;
  }
  .row--header {
    display: none;
  }
  .cell--name { grid-area: name; }
  .cell--client { grid-area: client; }
  .cell--agent { grid-area: agent; }
  .cell--token { grid-area: token; }
  .cell--action { grid-area: action; }
}
</style>