<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  NModal, NForm, NFormItem, NInput, NButton, NSpace, useMessage,
} from 'naive-ui'
import { useClientsStore } from '@/stores/clients'

const show = defineModel<boolean>('show', { required: true })

const emit = defineEmits<{
  (e: 'created'): void
}>()

const message = useMessage()
const store = useClientsStore()

const form = ref({ name: '' })
const submitting = ref(false)

watch(show, (val) => {
  if (val) {
    form.value = { name: '' }
    submitting.value = false
  }
})

const canSubmit = computed(() => form.value.name.trim().length > 0)

async function handleSubmit() {
  if (!canSubmit.value) return
  submitting.value = true
  try {
    const res = await store.create({ name: form.value.name.trim() })
    message.success(res.message || 'Клиент создан')
    emit('created')
    show.value = false
  } catch (e: any) {
    message.error(e?.response?.data?.detail ?? 'Не удалось создать клиента')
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
    title="Новый клиент"
    style="max-width: 440px; width: 92vw;"
    :bordered="false"
    :mask-closable="!submitting"
    :close-on-esc="!submitting"
  >
    <n-form @submit.prevent="handleSubmit">
      <n-form-item label="Имя клиента">
        <n-input
          v-model:value="form.name"
          placeholder="Например, Test3"
          autofocus
          @keyup.enter="handleSubmit"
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