<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  NModal, NForm, NFormItem, NInput, NButton, NSpace, useMessage,
} from 'naive-ui'
import { useMcpStore } from '@/stores/mcp'

const show = defineModel<boolean>('show', { required: true })

const emit = defineEmits<{
  (e: 'created'): void
}>()

const message = useMessage()
const store = useMcpStore()

const form = ref({
  name: '',
  url: '',
})

const submitting = ref(false)

watch(show, (val) => {
  if (val) {
    form.value = { name: '', url: '' }
    submitting.value = false
  }
})

const canSubmit = computed(() => {
  const name = form.value.name.trim()
  const url = form.value.url.trim()
  return name.length > 0 && url.length > 0
})

async function handleSubmit() {
  if (!canSubmit.value) return
  submitting.value = true
  try {
    const res = await store.create({
      name: form.value.name.trim(),
      url: form.value.url.trim(),
    })
    message.success(res.message || 'MCP-сервер создан')
    emit('created')
    show.value = false
  } catch (e: any) {
    message.error(e?.response?.data?.detail ?? 'Не удалось создать MCP-сервер')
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
    title="Добавить MCP-сервер"
    style="max-width: 460px; width: 92vw;"
    :bordered="false"
    :mask-closable="!submitting"
    :close-on-esc="!submitting"
  >
    <n-form @submit.prevent="handleSubmit">
      <n-form-item label="Название">
        <n-input
          v-model:value="form.name"
          placeholder="Например, Погода"
          autofocus
        />
      </n-form-item>

      <n-form-item label="URL">
        <n-input
          v-model:value="form.url"
          placeholder="http://127.0.0.1:8022/mcp"
        />
      </n-form-item>

      <n-space justify="end">
        <n-button :disabled="submitting" @click="handleCancel">
          Отмена
        </n-button>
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