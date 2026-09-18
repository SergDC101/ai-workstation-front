<script setup lang="ts">
import { onMounted, computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  NButton, NIcon, NSpin, NAlert, NSelect, NInput, NSlider,
  NCard, NTag, useMessage,
} from 'naive-ui'
import {
  ArrowBackOutline, CheckmarkOutline, RefreshOutline,
} from '@vicons/ionicons5'
import { useAgentsStore } from '@/stores/agents'
import { providersApi } from '@/api/providers'
import type { ModelRef } from '@/types/agent'

const route = useRoute()
const router = useRouter()
const message = useMessage()
const agentsStore = useAgentsStore()

const agentUuid = computed(() => String(route.params.uuid))
const detail = computed(() => agentsStore.details[agentUuid.value] ?? null)

const loading = ref(false)
const error = ref<string | null>(null)
const saving = ref(false)

// ---- Форма редактирования ----
const form = ref({
  name: '',
  modelId: null as string | null,   // uuid модели
  systemPrompt: '',
  maxTokens: 1000,
  temperature: 0.5,
})

// Модели текущего провайдера (только chat)
const models = ref<ModelRef[]>([])
const modelsLoading = ref(false)

// Загружаем детальную
onMounted(async () => {
  loading.value = true
  error.value = null
  try {
    const d = await agentsStore.fetchDetail(agentUuid.value)
    // Заполняем форму
    form.value.name = d.name
    form.value.systemPrompt = d.system_prompt
    form.value.maxTokens = d.max_tokens
    form.value.temperature = d.temperature
    // Модель подгрузим отдельно — нужно найти её uuid по имени
    await loadModelsForProvider()
  } catch (e: any) {
    error.value = e?.response?.data?.detail ?? 'Не удалось загрузить агента'
  } finally {
    loading.value = false
  }
})

// Найти провайдера по имени и загрузить его chat-модели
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

    // Находим модель по имени и подставляем в форму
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

// ---- Отслеживание изменений ----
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
        <n-button
          v-if="isDirty"
          :disabled="saving"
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
          :disabled="!canSave"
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

      <!-- Форма -->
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

/* ---- Форма ---- */
.agent-detail__form {
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-width: 640px;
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
</style>