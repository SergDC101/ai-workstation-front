<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  NButton, NIcon, NSelect, NInput, NSlider,
  useMessage, NCheckbox, NSpin, NEmpty,
} from 'naive-ui'
import {
  ArrowBackOutline, ArrowForwardOutline, CheckmarkOutline,
  FolderOpenOutline,
} from '@vicons/ionicons5'
import { providersApi } from '@/api/providers'
import { agentsApi } from '@/api/agents'
import { useAgentsStore } from '@/stores/agents'
import { useSourcesStore } from '@/stores/sources'
import type { Provider, ModelRef } from '@/types/agent'

const router = useRouter()
const message = useMessage()
const agentsStore = useAgentsStore()
const sourcesStore = useSourcesStore()

// ---- Состояние формы ----
const step = ref<1 | 2 | 3 | 4>(1)

const providers = ref<Provider[]>([])
const providersLoading = ref(false)

const models = ref<ModelRef[]>([])
const modelsLoading = ref(false)

const form = ref({
  providerId: null as string | null,
  modelId: null as string | null,
  name: '',
  systemPrompt: '',
  maxTokens: 1000,
  temperature: 0.5,
})

// Финализация (создание + привязка) идёт ТОЛЬКО на шаге 4 по кнопке «Завершить»
const submitting = ref(false)

const selectedSourceIds = ref<string[]>([])

// ---- Загрузка провайдеров ----
async function loadProviders() {
  providersLoading.value = true
  try {
    providers.value = await providersApi.list()
  } catch {
    message.error('Не удалось загрузить провайдеров')
  } finally {
    providersLoading.value = false
  }
}
loadProviders()

// ---- Загрузка коллекций для шага 4 ----
onMounted(async () => {
  if (sourcesStore.items.length === 0) {
    await sourcesStore.fetchAll().catch(() => {})
  }
})

// ---- Опции селектов ----
const providerOptions = computed(() =>
  providers.value.map((p) => ({ label: p.name, value: p.uuid })),
)
const modelOptions = computed(() =>
  models.value.map((m) => ({ label: m.name, value: m.uuid })),
)

// ---- Имя выбранного провайдера (для фильтра коллекций) ----
const selectedProviderName = computed(() => {
  if (!form.value.providerId) return null
  return providers.value.find((p) => p.uuid === form.value.providerId)?.name ?? null
})

// Коллекции, у которых провайдер совпадает с выбранным
const compatibleSources = computed(() => {
  if (!selectedProviderName.value) return []
  return sourcesStore.items.filter(
    (s) => s.provider === selectedProviderName.value,
  )
})

// ---- Реакция на смену провайдера ----
watch(
  () => form.value.providerId,
  async (providerId, prev) => {
    if (!providerId) return
    if (prev && providerId !== prev) form.value.modelId = null

    modelsLoading.value = true
    models.value = []
    try {
      const res = await providersApi.models(providerId)
      models.value = res.chat ?? []
    } catch {
      message.error('Не удалось загрузить модели')
    } finally {
      modelsLoading.value = false
    }
  },
)

watch(
  () => form.value.providerId,
  (id) => {
    if (id && step.value === 1) step.value = 2
  },
)
watch(
  () => form.value.modelId,
  (id) => {
    if (id && step.value === 2) step.value = 3
  },
)

// ---- Навигация ----
const canGoBack = computed(() => step.value > 1 && !submitting.value)

const canProceedStep3 = computed(() => {
  return (
    form.value.name.trim().length > 0 &&
    form.value.modelId !== null &&
    form.value.systemPrompt.trim().length > 0
  )
})

function goBack() {
  if (step.value > 1) step.value = (step.value - 1) as 1 | 2 | 3 | 4
}

// ---- Шаг 3 → просто переходим на шаг 4, ничего не создаём ----
function goToStep4() {
  if (!canProceedStep3.value) return
  step.value = 4
}

// ---- Шаг 4: финализация ----
function toggleSource(uuid: string, checked: boolean) {
  if (checked) {
    if (!selectedSourceIds.value.includes(uuid)) selectedSourceIds.value.push(uuid)
  } else {
    selectedSourceIds.value = selectedSourceIds.value.filter((id) => id !== uuid)
  }
}

/**
 * Единая точка создания агента.
 * 1) POST /agent/
 * 2) если выбраны коллекции → POST /agent/source/?agent_id=...
 * 3) редирект на /agents/:uuid
 */
async function handleFinish() {
  if (!form.value.modelId) return
  submitting.value = true
  try {
    // 1. Создаём агента
    const created = await agentsStore.create({
      name: form.value.name.trim(),
      model_id: form.value.modelId,
      system_prompt: form.value.systemPrompt.trim(),
      max_tokens: form.value.maxTokens,
      temperature: form.value.temperature,
    })
    message.success(created.message || 'Агент создан')

    // 2. Привязываем коллекции (если выбраны)
    if (selectedSourceIds.value.length > 0) {
      try {
        const linkRes = await agentsApi.linkSources(
          created.uuid,
          selectedSourceIds.value,
        )
        message.success(linkRes.message || 'Коллекции привязаны')
      } catch (e: any) {
        // Агент уже создан — не блокируем пользователя, просто предупреждаем
        message.warning(
          e?.response?.data?.detail ??
            'Агент создан, но привязать коллекции не удалось',
        )
      }
    }

    // 3. Редирект
    router.push(`/agents/${created.uuid}`)
  } catch (e: any) {
    message.error(e?.response?.data?.detail ?? 'Не удалось создать агента')
  } finally {
    submitting.value = false
  }
}

function handleCancel() {
  router.push('/agents')
}
</script>

<template>
  <div class="agent-create">
    <!-- Заголовок -->
    <div class="agent-create__header">
      <n-button quaternary size="small" @click="handleCancel">
        <template #icon>
          <n-icon><ArrowBackOutline /></n-icon>
        </template>
        Назад к списку
      </n-button>
      <h2 class="agent-create__title">Создание агента</h2>
    </div>

    <!-- Шаги -->
    <div class="agent-create__steps">
      <div :class="['step', step >= 1 && 'step--active']">
        <span class="step__num">1</span> Провайдер
      </div>
      <div class="step__line" :class="{ 'step__line--active': step >= 2 }" />
      <div :class="['step', step >= 2 && 'step--active']">
        <span class="step__num">2</span> Модель
      </div>
      <div class="step__line" :class="{ 'step__line--active': step >= 3 }" />
      <div :class="['step', step >= 3 && 'step--active']">
        <span class="step__num">3</span> Настройки
      </div>
      <div class="step__line" :class="{ 'step__line--active': step >= 4 }" />
      <div :class="['step', step >= 4 && 'step--active']">
        <span class="step__num">4</span> Коллекции
      </div>
    </div>

    <!-- Контент формы -->
    <div class="agent-create__body">
      <!-- Шаг 1: провайдер -->
      <div v-show="step === 1" class="agent-create__field">
        <label class="field-label">Провайдер</label>
        <n-select
          v-model:value="form.providerId"
          :options="providerOptions"
          :loading="providersLoading"
          placeholder="Выберите провайдера"
          filterable
          size="large"
        />
      </div>

      <!-- Шаг 2: модель -->
      <div v-show="step === 2" class="agent-create__field">
        <label class="field-label">Модель</label>
        <n-select
          v-model:value="form.modelId"
          :options="modelOptions"
          :loading="modelsLoading"
          placeholder="Выберите chat-модель"
          filterable
          size="large"
        />
        <div v-if="!modelsLoading && models.length === 0" class="field-hint">
          У выбранного провайдера нет chat-моделей.
        </div>
      </div>

      <!-- Шаг 3: всё остальное -->
      <div v-show="step === 3" class="agent-create__step3">
        <div class="agent-create__field">
          <label class="field-label">Название</label>
          <n-input
            v-model:value="form.name"
            placeholder="Например, ИИ Менеджер"
            size="large"
          />
        </div>

        <div class="agent-create__field">
          <label class="field-label">Системный промпт</label>
          <n-input
            v-model:value="form.systemPrompt"
            type="textarea"
            placeholder="Ты менеджер по продажам..."
            :autosize="{ minRows: 4, maxRows: 10 }"
          />
        </div>

        <div class="agent-create__field">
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

        <div class="agent-create__field">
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

      <!-- Шаг 4: коллекции -->
      <div v-show="step === 4" class="agent-create__step4">
        <p class="step4-hint">
          Агент будет создан при нажатии «Завершить». Выберите коллекции документов,
          которые он сможет использовать. Этот шаг можно пропустить.
        </p>

        <p v-if="selectedProviderName" class="step4-hint step4-hint--muted">
          Показаны только коллекции от провайдера <b>{{ selectedProviderName }}</b>
        </p>

        <div v-if="sourcesStore.loading" class="step4-loader">
          <n-spin size="large" />
        </div>

        <n-empty
          v-else-if="compatibleSources.length === 0"
          description="Нет коллекций с подходящим провайдером"
        >
          <template #icon>
            <n-icon><FolderOpenOutline /></n-icon>
          </template>
        </n-empty>

        <div v-else class="sources-list">
          <label
            v-for="src in compatibleSources"
            :key="src.uuid"
            class="source-row"
            :class="{ 'source-row--selected': selectedSourceIds.includes(src.uuid) }"
          >
            <n-checkbox
              :checked="selectedSourceIds.includes(src.uuid)"
              @update:checked="(v: boolean) => toggleSource(src.uuid, v)"
            />
            <n-icon :size="18" color="#6366f1"><FolderOpenOutline /></n-icon>
            <div class="source-row__meta">
              <div class="source-row__name">{{ src.name }}</div>
              <div class="source-row__sub">{{ src.provider }} · {{ src.model }}</div>
            </div>
          </label>
        </div>
      </div>
    </div>

    <!-- Футер -->
    <div class="agent-create__footer">
      <n-button v-if="canGoBack" :disabled="submitting" @click="goBack">
        <template #icon>
          <n-icon><ArrowBackOutline /></n-icon>
        </template>
        Назад
      </n-button>

      <div class="agent-create__footer-spacer" />

      <n-button :disabled="submitting" @click="handleCancel">
        Отмена
      </n-button>

      <!-- Шаг 3 → Далее → просто шаг 4 -->
      <n-button
        v-if="step === 3"
        type="primary"
        :disabled="!canProceedStep3"
        @click="goToStep4"
      >
        Далее
        <template #icon>
          <n-icon><ArrowForwardOutline /></n-icon>
        </template>
      </n-button>

      <!-- Шаг 4 → Завершить → создаём агента и привязываем коллекции -->
      <n-button
        v-if="step === 4"
        type="primary"
        :loading="submitting"
        @click="handleFinish"
      >
        <template #icon>
          <n-icon><CheckmarkOutline /></n-icon>
        </template>
        Завершить
      </n-button>
    </div>
  </div>
</template>

<style scoped>
.agent-create {
  display: flex;
  flex-direction: column;
  gap: 20px;
  height: 100%;
}

.agent-create__header {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.agent-create__title {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  color: #111827;
  letter-spacing: -0.01em;
}

/* ---- Шаги ---- */
.agent-create__steps {
  display: flex;
  align-items: center;
  gap: 12px;
}

.step {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #9ca3af;
  transition: color 0.2s;
  white-space: nowrap;
}

.step--active {
  color: #4f46e5;
}

.step__num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #e5e7eb;
  color: #6b7280;
  font-size: 12px;
  font-weight: 700;
  transition: background 0.2s, color 0.2s;
}

.step--active .step__num {
  background: #4f46e5;
  color: #fff;
}

.step__line {
  flex: 1;
  height: 2px;
  background: #e5e7eb;
  border-radius: 1px;
  transition: background 0.2s;
  min-width: 20px;
}
.step__line--active {
  background: #4f46e5;
}

/* ---- Тело ---- */
.agent-create__body {
  flex: 1;
  max-width: 560px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding-top: 8px;
  min-height: 0;
  overflow-y: auto;
}

.agent-create__field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.agent-create__step3 {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* ---- Шаг 4 ---- */
.agent-create__step4 {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.step4-hint {
  margin: 0;
  font-size: 14px;
  color: #6b7280;
  line-height: 1.5;
}

.step4-hint--muted {
  color: #9ca3af;
  font-size: 13px;
}

.step4-loader {
  display: flex;
  justify-content: center;
  padding: 40px 0;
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

.field-label {
  font-size: 14px;
  font-weight: 600;
  color: #374151;
}

.field-hint {
  font-size: 13px;
  color: #9ca3af;
}

/* ---- Футер ---- */
.agent-create__footer {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-top: 16px;
  border-top: 1px solid #f3f4f6;
}

.agent-create__footer-spacer {
  flex: 1;
}
</style>