<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { NButton, NIcon, NEmpty, NSpin, NAlert } from 'naive-ui'
import { AddOutline } from '@vicons/ionicons5'
import { storeToRefs } from 'pinia'
import { useSourcesStore } from '@/stores/sources'
import SourceCard from '@/components/sources/SourceCard.vue'
import SourceCreateModal from '@/components/sources/SourceCreateModal.vue'

const router = useRouter()
const store = useSourcesStore()
const { items, loading, error } = storeToRefs(store)

const showCreate = ref(false)

onMounted(() => {
  store.fetchAll().catch(() => {})
})

const openSource = (uuid: string) => {
  router.push(`/sources/${uuid}`)     
}
</script>

<template>
  <div class="source-list">
    <div class="source-list__header">
      <h2 class="source-list__title">Коллекции документов</h2>
      <n-button type="primary" @click="showCreate = true">
        <template #icon>
          <n-icon><AddOutline /></n-icon>
        </template>
        Создать коллекцию
      </n-button>
    </div>

    <n-alert v-if="error" type="error" class="source-list__alert">
      {{ error }}
    </n-alert>

    <div v-if="loading" class="source-list__loader">
      <n-spin size="large" />
    </div>

    <n-empty
      v-else-if="items.length === 0"
      description="Пока нет ни одной коллекции"
      class="source-list__empty"
    >
      <template #extra>
        <n-button size="small" @click="showCreate = true">
          Создать первую коллекцию
        </n-button>
      </template>
    </n-empty>

    <div v-else class="source-list__grid">
      <SourceCard
        v-for="source in items"
        :key="source.uuid"
        :source="source"
        @click="openSource(source.uuid)"
      />
    </div>

    <SourceCreateModal v-model:show="showCreate" />
  </div>
</template>

<style scoped>
.source-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
  height: 100%;
}

.source-list__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.source-list__title {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  color: #111827;
  letter-spacing: -0.01em;
}

.source-list__loader {
  display: flex;
  justify-content: center;
  padding: 60px 0;
}

.source-list__empty {
  padding: 60px 0;
}

.source-list__grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

@media (max-width: 1400px) {
  .source-list__grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (max-width: 1024px) {
  .source-list__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 640px) {
  .source-list__grid { grid-template-columns: 1fr; }
}
</style>