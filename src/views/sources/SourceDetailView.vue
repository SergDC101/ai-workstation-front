<script setup lang="ts">
import { onMounted, computed, ref, h } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  NButton, NIcon, NEmpty, NSpin, NAlert, NDataTable, NTag,
  NPopconfirm, NSpace, useMessage,
} from 'naive-ui'
import type { DataTableColumns } from 'naive-ui'
import {
  AddOutline, ArrowBackOutline, DocumentTextOutline, TrashOutline,
} from '@vicons/ionicons5'
import { storeToRefs } from 'pinia'
import { useDocumentsStore } from '@/stores/documents'
import { useSourcesStore } from '@/stores/sources'
import type { DocumentItem } from '@/types/document'
import DocumentUploadModal from '@/components/sources/DocumentUploadModal.vue'

const route = useRoute()
const router = useRouter()
const message = useMessage()
const sourceUuid = computed(() => String(route.params.uuid))

const documentsStore = useDocumentsStore()
const sourcesStore = useSourcesStore()

const { loading, error } = storeToRefs(documentsStore)
const docs = computed(() => documentsStore.bySource[sourceUuid.value] ?? [])

// Название коллекции берём из уже загруженного списка
const source = computed(() =>
  sourcesStore.items.find((s) => s.uuid === sourceUuid.value),
)

const showUpload = ref(false)
const deleting = ref(false)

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
        h(NIcon, { size: 18, color: '#fb923c' }, { default: () => h(DocumentTextOutline) }),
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

// ---- Удаление коллекции ----
async function handleDeleteSource() {
  deleting.value = true
  try {
    const res = await sourcesStore.remove(sourceUuid.value)
    message.success(res.message || 'Коллекция удалена')
    router.push('/sources')
  } catch (e: any) {
    message.error(e?.response?.data?.detail ?? 'Не удалось удалить коллекцию')
  } finally {
    deleting.value = false
  }
}

const goBack = () => router.push('/sources')
</script>

<template>
  <div class="source-detail">
    <!-- Верхняя панель -->
    <div class="source-detail__topbar">
      <n-button quaternary size="small" @click="goBack">
        <template #icon>
          <n-icon><ArrowBackOutline /></n-icon>
        </template>
        К коллекциям
      </n-button>

      <n-space>
        <n-popconfirm
          v-if="source"
          @positive-click="handleDeleteSource"
        >
          <template #trigger>
            <n-button
              type="error"
              ghost
              :loading="deleting"
            >
              <template #icon>
                <n-icon><TrashOutline /></n-icon>
              </template>
              Удалить коллекцию
            </n-button>
          </template>
          Удалить коллекцию «{{ source.name }}»? Действие необратимо.
        </n-popconfirm>
      </n-space>
    </div>

    <!-- Заголовок и кнопка создания документа -->
    <div class="source-detail__header">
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

    <!-- Ошибка -->
    <n-alert v-if="error" type="error">
      {{ error }}
    </n-alert>

    <!-- Загрузка -->
    <div v-if="loading" class="source-detail__loader">
      <n-spin size="large" />
    </div>

    <!-- Пусто -->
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

    <!-- Таблица документов -->
    <n-data-table
      v-else
      :columns="columns"
      :data="docs"
      :bordered="false"
      :row-key="(row: DocumentItem) => row.group_id"
      :row-props="rowProps"
      size="medium"
    />

    <!-- Модалка загрузки документа -->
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

/* Верхняя панель */
.source-detail__topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

/* Заголовок */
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