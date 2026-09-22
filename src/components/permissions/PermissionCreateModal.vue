<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  NModal, NForm, NFormItem, NInput, NSelect, NButton, NSpace, useMessage,
} from 'naive-ui'
import { usePermissionsStore } from '@/stores/permissions'

interface AgentOption {
  label: string
  value: string
}

const show = defineModel<boolean>('show', { required: true })

const props = defineProps<{
  agents: AgentOption[]
}>()

const emit = defineEmits<{
  (e: 'created'): void
}>()

const message = useMessage()
const store = usePermissionsStore()

const form = ref({
  name: '',
  agentId: null as string | null,
})

const submitting = ref(false)

// Сброс при открытии
watch(show, (val) => {
  if (val) {
    form.value = { name: '', agentId: null }
    submitting.value = false
  }
})

const canSubmit = computed(
  () => form.value.name.trim().length > 0 && form.value.agentId !== null,
)

async function handleSubmit() {
  if (!canSubmit.value || !form.value.agentId) return
  submitting.value = true
  try {
    const res = await store.create(
      form.value.name.trim(),
      form.value.agentId,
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
          placeholder="Например, Telegram Bot"
          autofocus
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