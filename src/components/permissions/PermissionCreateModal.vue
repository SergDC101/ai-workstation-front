<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  NModal, NForm, NFormItem, NInput, NSelect, NButton, NSpace, useMessage,
} from 'naive-ui'
import type { SelectOption } from 'naive-ui'
import { usePermissionsStore } from '@/stores/permissions'

const show = defineModel<boolean>('show', { required: true })

const props = defineProps<{
  agents: SelectOption[]
  clients: SelectOption[]
}>()

const emit = defineEmits<{
  (e: 'created'): void
}>()

const message = useMessage()
const store = usePermissionsStore()

const form = ref({
  name: '',
  agentId: null as string | null,
  clientId: null as string | null,
})

const submitting = ref(false)

watch(show, (val) => {
  if (val) {
    form.value = { name: '', agentId: null, clientId: null }
    submitting.value = false
  }
})

const canSubmit = computed(
  () =>
    form.value.name.trim().length > 0 &&
    form.value.agentId !== null &&
    form.value.clientId !== null,
)

async function handleSubmit() {
  if (!canSubmit.value || !form.value.agentId || !form.value.clientId) return
  submitting.value = true
  try {
    const res = await store.create(
      form.value.name.trim(),
      form.value.agentId,
      { clientId: form.value.clientId },
    )
    message.success(res.message || 'Сервис добавлен')
    emit('created')
    show.value = false
  } catch (e: any) {
    message.error(e?.response?.data?.detail ?? 'Не удалось создать сервис')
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
    title="Добавить сторонний сервис"
    style="max-width: 460px; width: 92vw;"
    :bordered="false"
    :mask-closable="!submitting"
    :close-on-esc="!submitting"
  >
    <n-form @submit.prevent="handleSubmit">
      <n-form-item label="Название сервиса">
        <n-input
          v-model:value="form.name"
          placeholder="Например, nacta_survey"
          autofocus
        />
      </n-form-item>

      <n-form-item label="Клиент">
        <n-select
          v-model:value="form.clientId"
          :options="props.clients"
          placeholder="Выберите клиента"
          filterable
        />
      </n-form-item>

      <n-form-item label="Агент">
        <n-select
          v-model:value="form.agentId"
          :options="props.agents"
          placeholder="Выберите агента"
          filterable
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