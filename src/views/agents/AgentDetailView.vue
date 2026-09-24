<script setup lang="ts">
import { onMounted, computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  NButton, NIcon, NSpin, NAlert, NSelect, NInput, NSlider,
  NCard, NTag, NPopconfirm, NSpace, NCheckbox, NEmpty,
  useMessage,
} from 'naive-ui'
import {
  ArrowBackOutline, CheckmarkOutline, RefreshOutline, TrashOutline,
  FolderOpenOutline, LinkOutline, CheckmarkCircleOutline, ServerOutline,
} from '@vicons/ionicons5'
import { useAgentsStore } from '@/stores/agents'
import { useSourcesStore } from '@/stores/sources'
import { useMcpStore } from '@/stores/mcp'
import { providersApi } from '@/api/providers'
import { agentsApi } from '@/api/agents'
import { mcpApi } from '@/api/mcp'
import type { ModelRef } from '@/types/agent'

const route = useRoute()
const router = useRouter()
const message = useMessage()
const agentsStore = useAgentsStore()
const sourcesStore = useSourcesStore()
const mcpStore = useMcpStore()

const agentUuid = computed(() => String(route.params.uuid))
const detail = computed(() => agentsStore.details[agentUuid.value] ?? null)

const loading = ref(false)
const error = ref<string | null>(null)
const saving = ref(false)
const deleting = ref(false)

// ---- Форма редактирования ----
const form = ref({
  name: '',
  modelId: null as string | null,
  systemPrompt: '',
  maxTokens: 1000,
  temperature: 0.5,
})

const models = ref<ModelRef[]>([])
const modelsLoading = ref(false)

// ---- Привязка источников ----
const selectedNewSourceIds = ref<string[]>([])
const linking = ref(false)
const unlinking = ref(false)

const linkedSourceIds = computed(() =>
  (detail.value?.sources ?? []).map((s) => s.uuid),
)

const compatibleSources = computed(() => {
  if (!detail.value) return []
  return sourcesStore.items.filter(
    (s) => s.provider === detail.value!.provider,
  )
})

const linkedSources = computed(() =>
  compatibleSources.value.filter((s) => linkedSourceIds.value.includes(s.uuid)),
)

const availableSources = computed(() =>
  compatibleSources.value.filter((s) => !linkedSourceIds.value.includes(s.uuid)),
)

// ---- Привязка MCP ----
const selectedNewMcpIds = ref<string[]>([])
const linkingMcp = ref(false)
const unlinkingMcp = ref(false)

const linkedMcpIds = computed(() =>
  (detail.value?.mcp_servers ?? []).map((m) => m.uuid),
)

const allMcp = computed(() => mcpStore.items)

const linkedMcp = computed(() =>
  allMcp.value.filter((m) => linkedMcpIds.value.includes(m.uuid)),
)

const availableMcp = computed(() =>
  allMcp.value.filter((m) => !linkedMcpIds.value.includes(m.uuid)),
)

// ---- Загрузка детальной ----
onMounted(async () => {
  loading.value = true
  error.value = null
  try {
    const d = await agentsStore.fetchDetail(agentUuid.value)
    form.value.name = d.name
    form.value.systemPrompt = d.system_prompt
    form.value.maxTokens = d.max_tokens
    form.value.temperature = d.temperature

    await Promise.all([
      loadModelsForProvider(),
      sourcesStore.items.length === 0
        ? sourcesStore.fetchAll().catch(() => {})
        : Promise.resolve(),
      mcpStore.items.length === 0
        ? mcpStore.fetchAll().catch(() => {})
        : Promise.resolve(),
    ])
  } catch (e: any) {
    error.value = e?.response?.data?.detail ?? 'Не удалось загрузить агента'
  } finally {
    loading.value = false
  }
})

async function loadModelsForProvider() {
  if (!detail.value) return
  modelsLoading.value = true
  try {
    const providers = await providersApi.list()
    const provider = providers.find((p) => p.name === detail.value!.provider)
    if (!provider) {
      message.warning('Провайдер агента не найден в списке доступных')
      models.value = []
      return
    }
    const res = await providersApi.models(provider.uuid)
    models.value = res.chat ?? []
    const current = models.value.find((m) => m.name === detail.value!.model)
    form.value.modelId = current?.uuid ?? null
  } catch (e: any) {
    message.error('Не удалось загрузить модели провайдера')
  } finally {
    modelsLoading.value = false
  }
}

const modelOptions = computed(() =>
  models.value.map((m) => ({ label: m.name, value: m.uuid })),
)

// ---- Отслеживание изменений формы ----
const isDirty = computed(() => {
  if (!detail.value) return false
  const d = detail.value
  return (
    form.value.name.trim() !== d.name ||
    form.value.systemPrompt.trim() !== d.system_prompt ||
    form.value.maxTokens !== d.max_tokens ||
    form.value.temperature !== d.temperature ||
    (form.value.modelId !== null &&
      models.value.find((m) => m.uuid === form.value.modelId)?.name !== d.model)
  )
})

const canSave = computed(
  () =>
    isDirty.value &&
    form.value.name.trim().length > 0 &&
    form.value.systemPrompt.trim().length > 0 &&
    form.value.modelId !== null &&
    !saving.value,
)

// ---- Сохранение ----
async function handleSave() {
  if (!canSave.value || !form.value.modelId) return
  saving.value = true
  try {
    const res = await agentsStore.update(agentUuid.value, {
      name: form.value.name.trim(),
      model_id: form.value.modelId,
      system_prompt: form.value.systemPrompt.trim(),
      max_tokens: form.value.maxTokens,
      temperature: form.value.temperature,
    })
    message.success(res.message || 'Агент обновлён')
  } catch (e: any) {
    message.error(e?.response?.data?.detail ?? 'Не удалось сохранить изменения')
  } finally {
    saving.value = false
  }
}

function handleReset() {
  if (!detail.value) return
  const d = detail.value
  form.value.name = d.name
  form.value.systemPrompt = d.system_prompt
  form.value.maxTokens = d.max_tokens
  form.value.temperature = d.temperature
  const current = models.value.find((m) => m.name === d.model)
  form.value.modelId = current?.uuid ?? null
}

// ---- Удаление агента ----
async function handleDelete() {
  deleting.value = true
  try {
    const res = await agentsStore.remove(agentUuid.value)
    message.success(res.message || 'Агент удалён')
    router.push('/agents')
  } catch (e: any) {
    message.error(e?.response?.data?.detail ?? 'Не удалось удалить агента')
  } finally {
    deleting.value = false
  }
}

// ---- Привязка коллекций ----
function toggleNewSource(uuid: string, checked: boolean) {
  if (checked) {
    if (!selectedNewSourceIds.value.includes(uuid)) {
      selectedNewSourceIds.value.push(uuid)
    }
  } else {
    selectedNewSourceIds.value = selectedNewSourceIds.value.filter((id) => id !== uuid)
  }
}

async function handleLinkSources() {
  if (selectedNewSourceIds.value.length === 0) {
    message.warning('Выберите хотя бы одну коллекцию')
    return
  }
  linking.value = true
  try {
    const res = await agentsApi.linkSources(
      agentUuid.value,
      selectedNewSourceIds.value,
    )
    message.success(res.message || 'Коллекции привязаны')
    selectedNewSourceIds.value = []
    await agentsStore.fetchDetail(agentUuid.value).catch(() => {})
  } catch (e: any) {
    message.error(e?.response?.data?.detail ?? 'Не удалось привязать коллекции')
  } finally {
    linking.value = false
  }
}

async function handleUnlinkSource(sourceUuid: string) {
  unlinking.value = true
  try {
    const res = await agentsApi.unlinkSources(agentUuid.value, [sourceUuid])
    if (res.removed_count > 0) {
      message.success(res.message || 'Коллекция отвязана')
    } else if (res.not_linked.length > 0) {
      message.warning('Эта коллекция не была привязана')
    }
    await agentsStore.fetchDetail(agentUuid.value).catch(() => {})
  } catch (e: any) {
    message.error(e?.response?.data?.detail ?? 'Не удалось отвязать коллекцию')
  } finally {
    unlinking.value = false
  }
}

// ---- Привязка MCP ----
function toggleNewMcp(uuid: string, checked: boolean) {
  if (checked) {
    if (!selectedNewMcpIds.value.includes(uuid)) {
      selectedNewMcpIds.value.push(uuid)
    }
  } else {
    selectedNewMcpIds.value = selectedNewMcpIds.value.filter((id) => id !== uuid)
  }
}

async function handleLinkMcp() {
  if (selectedNewMcpIds.value.length === 0) {
    message.warning('Выберите хотя бы один MCP-сервер')
    return
  }
  linkingMcp.value = true
  try {
    const res = await mcpApi.linkToAgent(agentUuid.value, selectedNewMcpIds.value)
    message.success(res.message || 'MCP-серверы привязаны')
    selectedNewMcpIds.value = []
    await agentsStore.fetchDetail(agentUuid.value).catch(() => {})
  } catch (e: any) {
    message.error(e?.response?.data?.detail ?? 'Не удалось привязать MCP')
  } finally {
    linkingMcp.value = false
  }
}

async function handleUnlinkMcp(mcpUuid: string) {
  unlinkingMcp.value = true
  try {
    const res = await mcpApi.unlinkFromAgent(agentUuid.value, [mcpUuid])
    if (res.removed_count > 0) {
      message.success(res.message || 'MCP-сервер отвязан')
    } else if (res.not_linked.length > 0) {
      message.warning('Этот MCP-сервер не был привязан')
    }
    await agentsStore.fetchDetail(agentUuid.value).catch(() => {})
  } catch (e: any) {
    message.error(e?.response?.data?.detail ?? 'Не удалось отвязать MCP')
  } finally {
    unlinkingMcp.value = false
  }
}

const goBack = () => router.push('/agents')
</script>

<template>
  <div class="agent-detail">
    <!-- Верхняя панель -->
    <div class="agent-detail__topbar">
      <n-button quaternary size="small" @click="goBack">
        <template #icon>
          <n-icon><ArrowBackOutline /></n-icon>
        </template>
        К списку агентов
      </n-button>

      <n-space>
        <n-popconfirm
          v-if="detail"
          @positive-click="handleDelete"
        >
          <template #trigger>
            <n-button
              type="error"
              ghost
              :loading="deleting"
              :disabled="saving"
            >
              <template #icon>
                <n-icon><TrashOutline /></n-icon>
              </template>
              Удалить
            </n-button>
          </template>
          Удалить агента «{{ detail.name }}»? Действие необратимо.
        </n-popconfirm>

        <n-button
          v-if="isDirty"
          :disabled="saving || deleting"
          @click="handleReset"
        >
          <template #icon>
            <n-icon><RefreshOutline /></n-icon>
          </template>
          Сбросить
        </n-button>

        <n-button
          type="primary"
          :loading="saving"
          :disabled="!canSave || deleting"
          @click="handleSave"
        >
          <template #icon>
            <n-icon><CheckmarkOutline /></n-icon>
          </template>
          Сохранить
        </n-button>
      </n-space>
    </div>

    <!-- Ошибка -->
    <n-alert v-if="error" type="error">{{ error }}</n-alert>

    <!-- Загрузка -->
    <div v-if="loading" class="agent-detail__loader">
      <n-spin size="large" />
    </div>

    <!-- Контент -->
    <template v-else-if="detail">
      <!-- Инфо-карточка -->
      <n-card class="agent-detail__info" size="small">
        <div class="agent-detail__meta">
          <h2 class="agent-detail__name">{{ detail.name }}</h2>
          <div class="agent-detail__tags">
            <n-tag size="small" round type="info">{{ detail.provider }}</n-tag>
            <n-tag size="small" round>{{ detail.model }}</n-tag>
          </div>
        </div>
      </n-card>

      <!-- Двухколоночный layout: слева форма, справа коллекции + MCP -->
      <div class="agent-detail__body">
        <!-- ЛЕВАЯ: Форма -->
        <div class="agent-detail__form">
          <div class="field">
            <label class="field-label">Название</label>
            <n-input
              v-model:value="form.name"
              placeholder="Например, ИИ Менеджер"
              size="large"
            />
          </div>

          <div class="field">
            <label class="field-label">Провайдер</label>
            <n-input
              :value="detail.provider"
              disabled
              size="large"
            />
            <div class="field-hint">
              Провайдер нельзя изменить после создания агента
            </div>
          </div>

          <div class="field">
            <label class="field-label">Модель</label>
            <n-select
              v-model:value="form.modelId"
              :options="modelOptions"
              :loading="modelsLoading"
              placeholder="Выберите chat-модель"
              filterable
              size="large"
            />
          </div>

          <div class="field">
            <label class="field-label">Системный промпт</label>
            <n-input
              v-model:value="form.systemPrompt"
              type="textarea"
              placeholder="Ты менеджер по продажам..."
              :autosize="{ minRows: 5, maxRows: 14 }"
            />
          </div>

          <div class="field">
            <label class="field-label">
              Max tokens: <b>{{ form.maxTokens }}</b>
            </label>
            <n-slider
              v-model:value="form.maxTokens"
              :min="64"
              :max="16000"
              :step="64"
            />
          </div>

          <div class="field">
            <label class="field-label">
              Temperature: <b>{{ form.temperature.toFixed(2) }}</b>
            </label>
            <n-slider
              v-model:value="form.temperature"
              :min="0"
              :max="2"
              :step="0.05"
            />
          </div>
        </div>

        <!-- ПРАВАЯ: Коллекции + MCP -->
        <div class="agent-detail__right">
          <!-- Секция: Коллекции документов -->
          <div class="agent-detail__section">
            <div class="section-header">
              <div>
                <h3 class="section-title">Коллекции документов</h3>
                <p class="section-subtitle">
                  Агент может использовать коллекции только от своего провайдера
                  ({{ detail.provider }})
                </p>
              </div>
            </div>

            <div class="section-actions">
              <n-button
                type="primary"
                block
                :loading="linking"
                :disabled="selectedNewSourceIds.length === 0 || unlinking"
                @click="handleLinkSources"
              >
                <template #icon>
                  <n-icon><LinkOutline /></n-icon>
                </template>
                Привязать выбранные ({{ selectedNewSourceIds.length }})
              </n-button>
            </div>

            <div v-if="sourcesStore.loading" class="section-loader">
              <n-spin />
            </div>

            <n-empty
              v-else-if="compatibleSources.length === 0"
              description="Нет коллекций с подходящим провайдером"
            >
              <template #icon>
                <n-icon><FolderOpenOutline /></n-icon>
              </template>
            </n-empty>

            <template v-else>
              <div v-if="linkedSources.length > 0" class="sources-group">
                <div class="sources-group__title">
                  Привязанные
                  <n-tag size="tiny" round type="success">{{ linkedSources.length }}</n-tag>
                </div>
                <div class="sources-list">
                  <div
                    v-for="src in linkedSources"
                    :key="src.uuid"
                    class="source-row source-row--linked"
                  >
                    <n-icon :size="18" color="#10b981"><CheckmarkCircleOutline /></n-icon>
                    <n-icon :size="18" color="#6366f1"><FolderOpenOutline /></n-icon>
                    <div class="source-row__meta">
                      <div class="source-row__name">{{ src.name }}</div>
                      <div class="source-row__sub">{{ src.provider }} · {{ src.model }}</div>
                    </div>
                    <n-popconfirm @positive-click="() => handleUnlinkSource(src.uuid)">
                      <template #trigger>
                        <n-button
                          quaternary
                          size="small"
                          type="error"
                          :disabled="unlinking || linking"
                        >
                          <template #icon>
                            <n-icon><TrashOutline /></n-icon>
                          </template>
                        </n-button>
                      </template>
                      Отвязать коллекцию «{{ src.name }}» от агента?
                    </n-popconfirm>
                  </div>
                </div>
              </div>

              <div v-if="availableSources.length > 0" class="sources-group">
                <div class="sources-group__title">
                  Доступные для привязки
                  <n-tag size="tiny" round>{{ availableSources.length }}</n-tag>
                </div>
                <div class="sources-list">
                  <label
                    v-for="src in availableSources"
                    :key="src.uuid"
                    class="source-row"
                    :class="{ 'source-row--selected': selectedNewSourceIds.includes(src.uuid) }"
                  >
                    <n-checkbox
                      :checked="selectedNewSourceIds.includes(src.uuid)"
                      @update:checked="(v: boolean) => toggleNewSource(src.uuid, v)"
                    />
                    <n-icon :size="18" color="#6366f1"><FolderOpenOutline /></n-icon>
                    <div class="source-row__meta">
                      <div class="source-row__name">{{ src.name }}</div>
                      <div class="source-row__sub">{{ src.provider }} · {{ src.model }}</div>
                    </div>
                  </label>
                </div>
              </div>

              <n-empty
                v-if="availableSources.length === 0 && linkedSources.length > 0"
                description="Все совместимые коллекции уже привязаны"
                size="small"
              />
            </template>
          </div>

          <!-- Секция: MCP-серверы -->
          <div class="agent-detail__section">
            <div class="section-header">
              <div>
                <h3 class="section-title">MCP-серверы</h3>
                <p class="section-subtitle">
                  Инструменты, доступные агенту через MCP
                </p>
              </div>
            </div>

            <div class="section-actions">
              <n-button
                type="primary"
                block
                :loading="linkingMcp"
                :disabled="selectedNewMcpIds.length === 0 || unlinkingMcp"
                @click="handleLinkMcp"
              >
                <template #icon>
                  <n-icon><LinkOutline /></n-icon>
                </template>
                Привязать выбранные ({{ selectedNewMcpIds.length }})
              </n-button>
            </div>

            <div v-if="mcpStore.loading" class="section-loader">
              <n-spin />
            </div>

            <n-empty
              v-else-if="allMcp.length === 0"
              description="Нет доступных MCP-серверов"
            >
              <template #icon>
                <n-icon><ServerOutline /></n-icon>
              </template>
            </n-empty>

            <template v-else>
              <div v-if="linkedMcp.length > 0" class="sources-group">
                <div class="sources-group__title">
                  Привязанные
                  <n-tag size="tiny" round type="success">{{ linkedMcp.length }}</n-tag>
                </div>
                <div class="sources-list">
                  <div
                    v-for="mcp in linkedMcp"
                    :key="mcp.uuid"
                    class="source-row source-row--linked"
                  >
                    <n-icon :size="18" color="#10b981"><CheckmarkCircleOutline /></n-icon>
                    <n-icon :size="18" color="#6366f1"><ServerOutline /></n-icon>
                    <div class="source-row__meta">
                      <div class="source-row__name">{{ mcp.name }}</div>
                      <div class="source-row__sub">{{ mcp.url }}</div>
                    </div>
                    <n-popconfirm @positive-click="() => handleUnlinkMcp(mcp.uuid)">
                      <template #trigger>
                        <n-button
                          quaternary
                          size="small"
                          type="error"
                          :disabled="unlinkingMcp || linkingMcp"
                        >
                          <template #icon>
                            <n-icon><TrashOutline /></n-icon>
                          </template>
                        </n-button>
                      </template>
                      Отвязать MCP «{{ mcp.name }}» от агента?
                    </n-popconfirm>
                  </div>
                </div>
              </div>

              <div v-if="availableMcp.length > 0" class="sources-group">
                <div class="sources-group__title">
                  Доступные для привязки
                  <n-tag size="tiny" round>{{ availableMcp.length }}</n-tag>
                </div>
                <div class="sources-list">
                  <label
                    v-for="mcp in availableMcp"
                    :key="mcp.uuid"
                    class="source-row"
                    :class="{ 'source-row--selected': selectedNewMcpIds.includes(mcp.uuid) }"
                  >
                    <n-checkbox
                      :checked="selectedNewMcpIds.includes(mcp.uuid)"
                      @update:checked="(v: boolean) => toggleNewMcp(mcp.uuid, v)"
                    />
                    <n-icon :size="18" color="#6366f1"><ServerOutline /></n-icon>
                    <div class="source-row__meta">
                      <div class="source-row__name">{{ mcp.name }}</div>
                      <div class="source-row__sub">{{ mcp.url }}</div>
                    </div>
                  </label>
                </div>
              </div>

              <n-empty
                v-if="availableMcp.length === 0 && linkedMcp.length > 0"
                description="Все MCP-серверы уже привязаны"
                size="small"
              />
            </template>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.agent-detail {
  display: flex;
  flex-direction: column;
  gap: 20px;
  height: 100%;
  min-height: 0;
}

.agent-detail__topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.agent-detail__loader {
  display: flex;
  justify-content: center;
  padding: 60px 0;
}

/* ---- Инфо ---- */
.agent-detail__info {
  border-radius: 12px;
}

.agent-detail__meta {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.agent-detail__name {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: #111827;
  letter-spacing: -0.01em;
}

.agent-detail__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

/* ---- Двухколоночный layout ---- */
.agent-detail__body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 32px;
  align-items: start;
}

/* Левая колонка — форма */
.agent-detail__form {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field-label {
  font-size: 14px;
  font-weight: 600;
  color: #374151;
}

.field-hint {
  font-size: 12px;
  color: #9ca3af;
}

/* Правая колонка — стек секций */
.agent-detail__right {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

.agent-detail__section {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
  padding: 16px;
  background: #fafafa;
  border-radius: 12px;
  border: 1px solid #f3f4f6;
}

.section-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.section-actions {
  display: flex;
  gap: 8px;
}

.section-title {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: #111827;
  letter-spacing: -0.01em;
}

.section-subtitle {
  margin: 4px 0 0;
  font-size: 13px;
  color: #6b7280;
}

.section-loader {
  display: flex;
  justify-content: center;
  padding: 24px 0;
}

/* Группы */
.sources-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sources-group__title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.sources-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.source-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  background: #ffffff;
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s;
}

.source-row:hover {
  border-color: #c7d2fe;
  background: #fafaff;
}

.source-row--selected {
  border-color: #4f46e5;
  background: #eef2ff;
}

.source-row--linked {
  background: #f0fdf4;
  border-color: #bbf7d0;
  cursor: default;
}

.source-row--linked:hover {
  border-color: #bbf7d0;
  background: #f0fdf4;
}

.source-row__meta {
  flex: 1;
  min-width: 0;
}

.source-row__name {
  font-size: 14px;
  font-weight: 600;
  color: #111827;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.source-row__sub {
  font-size: 12px;
  color: #6b7280;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Адаптив */
@media (max-width: 1024px) {
  .agent-detail__body {
    grid-template-columns: 1fr;
    gap: 24px;
  }
}
</style>