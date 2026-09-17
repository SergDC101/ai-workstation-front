<script setup lang="ts">
import { ref } from 'vue'
import { NForm, NFormItem, NInput, NSelect, NButton, NSpace, useMessage } from 'naive-ui'
import { useAgentsStore } from '@/stores/agents'

const emit = defineEmits<{
  (e: 'created'): void
  (e: 'cancel'): void
}>()

const store = useAgentsStore()
const message = useMessage()

const form = ref({
  name: '',
  provider: 'Yandex',
})

const loading = ref(false)

const providerOptions = [
  { label: 'Yandex', value: 'Yandex' },
  { label: 'OpenAI', value: 'OpenAI' },
  { label: 'Anthropic', value: 'Anthropic' },
]

async function handleSubmit() {
  if (!form.value.name.trim()) {
    message.warning('Введите имя агента')
    return
  }

  loading.value = true
  try {
    await store.create({
      name: form.value.name.trim(),
      provider: form.value.provider,
    })
    message.success('Агент создан')
    emit('created')
  } catch (e: any) {
    message.error(e?.response?.data?.detail ?? 'Не удалось создать агента')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <n-form @submit.prevent="handleSubmit">
    <n-form-item label="Название">
      <n-input
        v-model:value="form.name"
        placeholder="Например, Support Assistant"
        autofocus
      />
    </n-form-item>

    <n-form-item label="Провайдер">
      <n-select v-model:value="form.provider" :options="providerOptions" />
    </n-form-item>

    <n-space justify="end">
      <n-button @click="emit('cancel')">Отмена</n-button>
      <n-button type="primary" :loading="loading" @click="handleSubmit">
        Создать
      </n-button>
    </n-space>
  </n-form>
</template>