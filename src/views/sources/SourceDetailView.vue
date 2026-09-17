<script setup lang="ts">
import { onMounted, computed, ref, h } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  NButton, NIcon, NEmpty, NSpin, NAlert, NDataTable, NTag,
} from 'naive-ui'
import type { DataTableColumns } from 'naive-ui'
import { AddOutline, ArrowBackOutline, DocumentTextOutline } from '@vicons/ionicons5'
import { storeToRefs } from 'pinia'
import { useDocumentsStore } from '@/stores/documents'
import { useSourcesStore } from '@/stores/sources'
import type { DocumentItem } from '@/types/document'
import DocumentUploadModal from '@/components/sources/DocumentUploadModal.vue'

const route = useRoute()
const router = useRouter()
const sourceUuid = computed(() => String(route.params.uuid))

const documentsStore = useDocumentsStore()
const sourcesStore = useSourcesStore()

const { loading, error } = storeToRefs(documentsStore)
const docs = computed(() => documentsStore.bySource[sourceUuid.value] ?? [])

// Название коллекции берём из уже загруженного списка (если есть)
const source = computed(() =>
  sourcesStore.items.find((s) => s.uuid === sourceUuid.value),
)

const showUpload = ref(false)

onMounted(async () => {
  // Если пользователь зашёл напрямую — sources мог не загрузиться
  if (sourcesStore.items.length === 0) {
    await sourcesStore.fetchAll().catch(() => {})
  }
  await documentsStore.fetchAll(sourceUuid.value).catch(() => {})
})

// ---- Колонки таблицы ----
const columns: DataTableColumns<DocumentItem> = [
  {
    title: 'Название',
    key: 'name',
    ellipsis: { tooltip: true },
    render(row) {
      return h('div', { class: 'doc-name' }, [
        h(NIcon, { size: 18, color: '#6366f1' }, { default: () => h(DocumentTextOutline) }),
        h('span', row.name),
      ])
    },
  },
  {
    title: 'Страниц',
    key: 'total_pages',
    width: 120,
    align: 'center',
    render(row) {
      return h(NTag, { size: 'small', round: true, type: 'info' }, {
        default: () => String(row.total_pages),
      })
    },
  },
]

// ---- Клик по строке → детальная документа ----
function rowProps(row: DocumentItem) {
  return {
    style: 'cursor: pointer;',
    onClick: () => {
      router.push({ name: 'document-detail', params: { groupId: row.group_id } })
    },
  }
}

const goBack = () => router.push('/sources')
</script>

<template>
  <div class="source-detail">
    <div class="source-detail__header">
      <n-button quaternary size="small" @click="goBack">
        <template #icon>
          <n-icon><ArrowBackOutline /></n-icon>
        </template>
        К коллекциям
      </n-button>

      <div class="source-detail__title-row">
        <h2 class="source-detail__title">
          {{ source?.name ?? 'Коллекция' }}
        </h2>
        <n-button type="primary" @click="showUpload = true">
          <template #icon>
            <n-icon><AddOutline /></n-icon>
          </template>
          Создать документ
        </n-button>
      </div>

      <div v-if="source" class="source-detail__subtitle">
        {{ source.provider }} · {{ source.model }}
      </div>
    </div>

    <n-alert v-if="error" type="error">
      {{ error }}
    </n-alert>

    <div v-if="loading" class="source-detail__loader">
      <n-spin size="large" />
    </div>

    <n-empty
      v-else-if="docs.length === 0"
      description="В коллекции пока нет документов"
      class="source-detail__empty"
    >
      <template #extra>
        <n-button size="small" @click="showUpload = true">
          Загрузить первый документ
        </n-button>
      </template>
    </n-empty>

    <n-data-table
      v-else
      :columns="columns"
      :data="docs"
      :bordered="false"
      :row-key="(row: DocumentItem) => row.group_id"
      :row-props="rowProps"
      size="medium"
    />

    <DocumentUploadModal
      v-if="sourceUuid"
      v-model:show="showUpload"
      :source-uuid="sourceUuid"
    />
  </div>
</template>

<style scoped>
.source-detail {
  display: flex;
  flex-direction: column;
  gap: 20px;
  height: 100%;
}

.source-detail__header {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.source-detail__title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.source-detail__title {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  color: #111827;
  letter-spacing: -0.01em;
}

.source-detail__subtitle {
  font-size: 13px;
  color: #6b7280;
}

.source-detail__loader {
  display: flex;
  justify-content: center;
  padding: 60px 0;
}

.source-detail__empty {
  padding: 60px 0;
}

:deep(.doc-name) {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>