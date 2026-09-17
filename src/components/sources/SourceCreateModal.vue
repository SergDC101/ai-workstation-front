<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  NModal, NForm, NFormItem, NInput, NSelect, NButton, NSpace, useMessage,
} from 'naive-ui'
import { providersApi } from '@/api/providers'
import { useSourcesStore } from '@/stores/sources'
import type { Provider, ModelRef } from '@/types/agent'

const show = defineModel<boolean>('show', { required: true })

const emit = defineEmits<{
  (e: 'created'): void
}>()

const message = useMessage()
const store = useSourcesStore()

// ---- Состояние формы ----
const form = ref({
  name: '',
  providerId: null as string | null,
  modelId: null as string | null,
})

const providers = ref<Provider[]>([])
const providersLoading = ref(false)

const models = ref<ModelRef[]>([])
const modelsLoading = ref(false)

const submitting = ref(false)

// ---- Опции для селектов ----
const providerOptions = computed(() =>
  providers.value.map((p) => ({ label: p.name, value: p.uuid })),
)
const modelOptions = computed(() =>
  models.value.map((m) => ({ label: m.name, value: m.uuid })),
)

// ---- Сброс и загрузка провайдеров при открытии ----
watch(show, async (val) => {
  if (!val) return
  resetForm()
  if (providers.value.length === 0) {
    providersLoading.value = true
    try {
      providers.value = await providersApi.list()
    } catch {
      message.error('Не удалось загрузить провайдеров')
    } finally {
      providersLoading.value = false
    }
  }
})

function resetForm() {
  form.value = { name: '', providerId: null, modelId: null }
  models.value = []
}

// ---- Реакция на смену провайдера: подгружаем embedding-модели ----
watch(
  () => form.value.providerId,
  async (providerId, prev) => {
    if (!providerId) return
    if (prev && providerId !== prev) form.value.modelId = null

    modelsLoading.value = true
    models.value = []
    try {
      const res = await providersApi.models(providerId)
      models.value = res.embedding ?? [] // ТОЛЬКО embedding-модели
    } catch {
      message.error('Не удалось загрузить модели')
    } finally {
      modelsLoading.value = false
    }
  },
)

// ---- Сабмит ----
const canSubmit = computed(() =>
  form.value.name.trim().length > 0 &&
  form.value.modelId !== null,
)

async function handleSubmit() {
  if (!canSubmit.value || !form.value.modelId) return
  submitting.value = true
  try {
    await store.create({
      name: form.value.name.trim(),
      model_id: form.value.modelId,
    })
    message.success('Коллекция создана')
    emit('created')
    show.value = false
  } catch (e: any) {
    message.error(e?.response?.data?.detail ?? 'Не удалось создать коллекцию')
  } finally {
    submitting.value = false
  }
}

function handleCancel() {
  show.value = false
}
</script>

<template>
  <n-modal
    v-model:show="show"
    preset="card"
    title="Новая коллекция"
    style="max-width: 480px; width: 90vw;"
    :bordered="false"
    :mask-closable="!submitting"
    :close-on-esc="!submitting"
  >
    <n-form @submit.prevent="handleSubmit">
      <n-form-item label="Название">
        <n-input
          v-model:value="form.name"
          placeholder="Например, База знаний клиентов"
          autofocus
        />
      </n-form-item>

      <n-form-item label="Провайдер">
        <n-select
          v-model:value="form.providerId"
          :options="providerOptions"
          :loading="providersLoading"
          placeholder="Выберите провайдера"
          filterable
        />
      </n-form-item>

      <n-form-item label="Embedding-модель">
        <n-select
          v-model:value="form.modelId"
          :options="modelOptions"
          :loading="modelsLoading"
          :disabled="!form.providerId"
          placeholder="Выберите модель"
          filterable
        />
      </n-form-item>

      <n-space justify="end">
        <n-button :disabled="submitting" @click="handleCancel">Отмена</n-button>
        <n-button
          type="primary"
          :loading="submitting"
          :disabled="!canSubmit"
          @click="handleSubmit"
        >
          Создать
        </n-button>
      </n-space>
    </n-form>
  </n-modal>
</template>