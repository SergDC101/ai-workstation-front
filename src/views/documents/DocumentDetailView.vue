<script setup lang="ts">
import { onMounted, computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  NButton, NIcon, NSpin, NAlert, NTag, NCard, NScrollbar,
  NPopconfirm, NSpace, useMessage,
} from 'naive-ui'
import {
  ArrowBackOutline, TrashOutline, DocumentTextOutline,
} from '@vicons/ionicons5'
import { useDocumentsStore } from '@/stores/documents'

const route = useRoute()
const router = useRouter()
const message = useMessage()
const store = useDocumentsStore()

const groupId = computed(() => String(route.params.groupId))

const detail = computed(() => store.details[groupId.value] ?? null)
const loading = ref(false)
const error = ref<string | null>(null)
const deleting = ref(false)

onMounted(async () => {
  loading.value = true
  error.value = null
  try {
    await store.fetchDetail(groupId.value)
  } catch (e: any) {
    error.value = e?.response?.data?.detail ?? 'Не удалось загрузить документ'
  } finally {
    loading.value = false
  }
})

const goBack = () => {
  // Возвращаемся к коллекции, откуда пришли
  if (detail.value?.source_id) {
    router.push(`/sources/${detail.value.source_id}`)
  } else {
    router.push('/sources')
  }
}

async function handleDelete() {
  deleting.value = true
  try {
    const res = await store.remove(groupId.value)
    message.success(res.message || 'Документ удалён')
    // Возвращаемся к коллекции
    if (detail.value?.source_id) {
      router.push(`/sources/${detail.value.source_id}`)
    } else {
      router.push('/sources')
    }
  } catch (e: any) {
    message.error(e?.response?.data?.detail ?? 'Не удалось удалить документ')
  } finally {
    deleting.value = false
  }
}

// Заголовок для страницы нарезки
const splitLabel = computed(() => {
  const m = detail.value?.split_type
  if (!m) return ''
  const map: Record<string, string> = {
    none: 'Без нарезки',
    page: 'По страницам',
    headers: 'По заголовкам',
    chunks: 'По чанкам',
  }
  return map[m] ?? m
})
</script>

<template>
  <div class="doc-detail">
    <!-- Верхняя панель -->
    <div class="doc-detail__topbar">
      <n-button quaternary size="small" @click="goBack">
        <template #icon>
          <n-icon><ArrowBackOutline /></n-icon>
        </template>
        К коллекции
      </n-button>

      <n-popconfirm
        v-if="detail"
        @positive-click="handleDelete"
      >
        <template #trigger>
          <n-button type="error" ghost :loading="deleting">
            <template #icon>
              <n-icon><TrashOutline /></n-icon>
            </template>
            Удалить документ
          </n-button>
        </template>
        Удалить документ «{{ detail.name }}»? Действие необратимо.
      </n-popconfirm>
    </div>

    <!-- Ошибка -->
    <n-alert v-if="error" type="error">{{ error }}</n-alert>

    <!-- Загрузка -->
    <div v-if="loading" class="doc-detail__loader">
      <n-spin size="large" />
    </div>

    <!-- Контент -->
    <template v-else-if="detail">
      <!-- Информация -->
      <n-card class="doc-detail__info" size="small">
        <div class="doc-detail__header">
          <n-icon :size="28" color="#F97316"><DocumentTextOutline /></n-icon>
          <div>
            <h2 class="doc-detail__name">{{ detail.name }}</h2>
            <div class="doc-detail__tags">
              <n-tag size="small" round type="info">{{ splitLabel }}</n-tag>
              <n-tag
                v-if="detail.split_type === 'chunks'"
                size="small"
                round
              >
                chunk: {{ detail.chunk_size }} / overlap: {{ detail.chunk_overlap }}
              </n-tag>
              <n-tag size="small" round>
                {{ detail.total_pages }}
                {{ detail.total_pages === 1 ? 'чанк' : 'чанков' }}
              </n-tag>
            </div>
          </div>
        </div>
      </n-card>

      <!-- Чанки -->
      <div class="doc-detail__chunks-wrap">
        <div class="doc-detail__chunks-header">
          <h4 class="panel-title">Содержимое</h4>
          <span class="panel-subtitle">
            {{ detail.pages.length }}
            {{ detail.pages.length === 1 ? 'блок' : 'блоков' }}
          </span>
        </div>

        <n-scrollbar style="max-height: 60vh;">
          <div class="chunks">
            <div
              v-for="(page, i) in detail.pages"
              :key="page.uuid"
              class="chunk"
            >
              <div class="chunk__header">
                <span>Блок #{{ i + 1 }}</span>
                <span class="chunk__meta">
                  стр. {{ page.page }} · {{ page.text.length }} симв.
                </span>
              </div>
              <div class="chunk__body">{{ page.text }}</div>
            </div>
          </div>
        </n-scrollbar>
      </div>
    </template>
  </div>
</template>

<style scoped>
.doc-detail {
  display: flex;
  flex-direction: column;
  gap: 20px;
  height: 100%;
  min-height: 0;
}

.doc-detail__topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.doc-detail__loader {
  display: flex;
  justify-content: center;
  padding: 60px 0;
}

/* ---- Информация ---- */
.doc-detail__info {
  border-radius: 12px;
}

.doc-detail__header {
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.doc-detail__name {
  margin: 0 0 8px;
  font-size: 18px;
  font-weight: 700;
  color: #111827;
  letter-spacing: -0.01em;
}

.doc-detail__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

/* ---- Чанки ---- */
.doc-detail__chunks-wrap {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 0;
  flex: 1;
}

.doc-detail__chunks-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.panel-title {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
  color: #111827;
}

.panel-subtitle {
  font-size: 13px;
  color: #6b7280;
}

.chunks {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-right: 8px;
}

.chunk {
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  overflow: hidden;
  background: #fff;
}

.chunk__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 12px;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
  font-size: 12px;
  font-weight: 700;
  color: #374151;
}

.chunk__meta {
  font-weight: 400;
  color: #9ca3af;
}

.chunk__body {
  padding: 12px 14px;
  font-size: 13px;
  color: #374151;
  line-height: 1.55;
  white-space: pre-wrap;
  word-break: break-word;
}
</style>