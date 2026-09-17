<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  NButton, NIcon, NSelect, NInput, NSlider, NInputNumber,
  NSpace, NFormItem, NSpin, NCard, useMessage,
} from 'naive-ui'
import { ArrowBackOutline, ArrowForwardOutline, CheckmarkOutline } from '@vicons/ionicons5'
import { providersApi } from '@/api/providers'
import { useAgentsStore } from '@/stores/agents'
import type { Provider, ModelRef } from '@/types/agent'

const router = useRouter()
const message = useMessage()
const agentsStore = useAgentsStore()

// ---- Состояние формы ----
const step = ref<1 | 2 | 3>(1)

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

const submitting = ref(false)

// ---- Загрузка провайдеров при монтировании ----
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

// ---- Селект-опции ----
const providerOptions = computed(() =>
  providers.value.map((p) => ({ label: p.name, value: p.uuid })),
)

const modelOptions = computed(() =>
  models.value.map((m) => ({ label: m.name, value: m.uuid })),
)

// ---- Реакция на смену провайдера ----
watch(
  () => form.value.providerId,
  async (providerId, prev) => {
    if (!providerId) return
    // Сброс модели при смене провайдера
    if (prev && providerId !== prev) form.value.modelId = null

    modelsLoading.value = true
    models.value = []
    try {
      const res = await providersApi.models(providerId)
      models.value = res.chat ?? [] // только chat-модели
    } catch {
      message.error('Не удалось загрузить модели')
    } finally {
      modelsLoading.value = false
    }
  },
)

// ---- Автопереход на шаг 2 после выбора провайдера ----
watch(
  () => form.value.providerId,
  (id) => {
    if (id && step.value === 1) step.value = 2
  },
)

// Автопереход на шаг 3 после выбора модели
watch(
  () => form.value.modelId,
  (id) => {
    if (id && step.value === 2) step.value = 3
  },
)

// ---- Навигация по шагам ----
const canGoBack = computed(() => step.value > 1 && !submitting.value)
const canSubmit = computed(() => {
  return (
    form.value.name.trim().length > 0 &&
    form.value.modelId !== null &&
    form.value.systemPrompt.trim().length > 0
  )
})

function goBack() {
  if (step.value > 1) step.value = (step.value - 1) as 1 | 2 | 3
}

// ---- Отправка ----
async function handleSubmit() {
  if (!canSubmit.value || !form.value.modelId) return
  submitting.value = true
  try {
    const res = await agentsStore.create({
      name: form.value.name.trim(),
      model_id: form.value.modelId,
      system_prompt: form.value.systemPrompt.trim(),
      max_tokens: form.value.maxTokens,
      temperature: form.value.temperature,
    })
    message.success(res.message || 'Агент успешно создан')
    router.push(`/agents/${res.uuid}`)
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
    </div>

    <!-- Футер -->
    <div class="agent-create__footer">
      <n-button v-if="canGoBack" @click="goBack">
        <template #icon>
          <n-icon><ArrowBackOutline /></n-icon>
        </template>
        Назад
      </n-button>

      <div class="agent-create__footer-spacer" />

      <n-button @click="handleCancel">Отмена</n-button>

      <n-button
        v-if="step === 3"
        type="primary"
        :loading="submitting"
        :disabled="!canSubmit"
        @click="handleSubmit"
      >
        <template #icon>
          <n-icon><CheckmarkOutline /></n-icon>
        </template>
        Создать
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