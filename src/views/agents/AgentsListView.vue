<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { NButton, NIcon, NEmpty, NSpin, NAlert } from 'naive-ui'
import { AddOutline } from '@vicons/ionicons5'
import { storeToRefs } from 'pinia'
import { useAgentsStore } from '@/stores/agents'
import AgentCard from '@/components/agents/AgentCard.vue'

const router = useRouter()
const store = useAgentsStore()
const { items, loading, error } = storeToRefs(store)

onMounted(() => {
  store.fetchAll().catch(() => {})
})

const openAgent = (uuid: string) => router.push(`/agents/${uuid}`)
const goCreate = () => router.push('/agents/new')
</script>

<template>
  <div class="agents-view">
    <div class="agents-view__header">
      <h2 class="agents-view__title">Агенты</h2>
      <n-button type="primary" @click="goCreate">
        <template #icon>
          <n-icon><AddOutline /></n-icon>
        </template>
        Создать агента
      </n-button>
    </div>

    <n-alert v-if="error" type="error" class="agents-view__alert">
      {{ error }}
    </n-alert>

    <div v-if="loading" class="agents-view__loader">
      <n-spin size="large" />
    </div>

    <n-empty
      v-else-if="items.length === 0"
      description="Пока нет ни одного агента"
      class="agents-view__empty"
    >
      <template #extra>
        <n-button size="small" @click="goCreate">
          Создать первого агента
        </n-button>
      </template>
    </n-empty>

    <div v-else class="agents-grid">
      <AgentCard
        v-for="agent in items"
        :key="agent.uuid"
        :agent="agent"
        @click="openAgent(agent.uuid)"
      />
    </div>
  </div>
</template>

<style scoped>
.agents-view {
  display: flex;
  flex-direction: column;
  gap: 20px;
  height: 100%;
}

.agents-view__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.agents-view__title {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  color: #111827;
  letter-spacing: -0.01em;
}

.agents-view__alert {
  margin: 0;
}

.agents-view__loader {
  display: flex;
  justify-content: center;
  padding: 60px 0;
}

.agents-view__empty {
  padding: 60px 0;
}

.agents-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

/* Адаптив */
@media (max-width: 1400px) {
  .agents-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
@media (max-width: 1024px) {
  .agents-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 640px) {
  .agents-grid {
    grid-template-columns: 1fr;
  }
}
</style>