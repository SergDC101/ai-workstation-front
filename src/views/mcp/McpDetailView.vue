<script setup lang="ts">
import { onMounted, computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  NButton, NIcon, NSpin, NAlert, NCard, NTag, NEmpty, NCollapse,
  NCollapseItem, NPopconfirm, NSpace, useMessage,
} from 'naive-ui'
import {
  ArrowBackOutline, ServerOutline, ConstructOutline, TrashOutline,
} from '@vicons/ionicons5'
import { useMcpStore } from '@/stores/mcp'

const route = useRoute()
const router = useRouter()
const message = useMessage()
const store = useMcpStore()

const mcpUuid = computed(() => String(route.params.uuid))
const detail = computed(() => store.details[mcpUuid.value] ?? null)

const loading = ref(false)
const error = ref<string | null>(null)
const deleting = ref(false)

onMounted(async () => {
  loading.value = true
  error.value = null
  try {
    await store.fetchDetail(mcpUuid.value)
  } catch (e: any) {
    error.value = e?.response?.data?.detail ?? 'Не удалось загрузить MCP-сервер'
  } finally {
    loading.value = false
  }
})

async function handleDelete() {
  if (!detail.value) return
  deleting.value = true
  try {
    const res = await store.remove(mcpUuid.value)
    message.success(res.message || 'MCP-сервер удалён')
    router.push('/mcp')
  } catch (e: any) {
    message.error(e?.response?.data?.detail ?? 'Не удалось удалить MCP-сервер')
  } finally {
    deleting.value = false
  }
}

const goBack = () => router.push('/mcp')
</script>

<template>
  <div class="mcp-detail">
    <!-- Верхняя панель -->
    <div class="mcp-detail__topbar">
      <n-button quaternary size="small" @click="goBack">
        <template #icon>
          <n-icon><ArrowBackOutline /></n-icon>
        </template>
        К списку MCP
      </n-button>

      <n-space>
        <n-popconfirm
          v-if="detail"
          @positive-click="handleDelete"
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
              Удалить MCP
            </n-button>
          </template>
          Удалить MCP-сервер «{{ detail.name }}»? Действие необратимо.
        </n-popconfirm>
      </n-space>
    </div>

    <!-- Ошибка -->
    <n-alert v-if="error" type="error">{{ error }}</n-alert>

    <!-- Загрузка -->
    <div v-if="loading" class="mcp-detail__loader">
      <n-spin size="large" />
    </div>

    <!-- Контент -->
    <template v-else-if="detail">
      <!-- Инфо-карточка -->
      <n-card class="mcp-detail__info" size="small">
        <div class="mcp-detail__header">
          <div class="mcp-detail__icon">
            <n-icon :size="28" color="#4f46e5"><ServerOutline /></n-icon>
          </div>
          <div class="mcp-detail__meta">
            <h2 class="mcp-detail__name">{{ detail.name }}</h2>
            <n-tag size="small" round class="url-tag">
              <span class="url-text" :title="detail.url">{{ detail.url }}</span>
            </n-tag>
          </div>
          <n-tag size="small" round type="info" class="tools-count-tag">
            {{ detail.tools.length }}
            {{ detail.tools.length === 1 ? 'инструмент' : 'инструментов' }}
          </n-tag>
        </div>
      </n-card>

      <!-- Инструменты -->
      <div class="mcp-detail__tools">
        <div class="tools-header">
          <n-icon :size="20" color="#4f46e5"><ConstructOutline /></n-icon>
          <h3 class="tools-title">Инструменты</h3>
        </div>

        <n-empty
          v-if="detail.tools.length === 0"
          description="У сервера нет доступных инструментов"
        />

        <n-collapse v-else>
          <n-collapse-item
            v-for="tool in detail.tools"
            :key="tool.name"
            :name="tool.name"
          >
            <template #header>
              <div class="tool-header">
                <span class="tool-name">{{ tool.name }}</span>
                <span class="tool-desc">{{ tool.description }}</span>
              </div>
            </template>

            <div class="tool-body">
              <div v-if="tool.description" class="tool-section">
                <div class="tool-section__label">Описание</div>
                <div class="tool-section__content">{{ tool.description }}</div>
              </div>

              <div class="tool-section">
                <div class="tool-section__label">Input schema</div>
                <pre class="tool-code">{{ JSON.stringify(tool.input_schema, null, 2) }}</pre>
              </div>

              <div v-if="tool.output_schema" class="tool-section">
                <div class="tool-section__label">Output schema</div>
                <pre class="tool-code">{{ JSON.stringify(tool.output_schema, null, 2) }}</pre>
              </div>
            </div>
          </n-collapse-item>
        </n-collapse>
      </div>
    </template>
  </div>
</template>

<style scoped>
.mcp-detail {
  display: flex;
  flex-direction: column;
  gap: 20px;
  height: 100%;
  min-height: 0;
}

.mcp-detail__topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.mcp-detail__loader {
  display: flex;
  justify-content: center;
  padding: 60px 0;
}

/* Инфо-карточка */
.mcp-detail__info {
  border-radius: 12px;
}

.mcp-detail__header {
  display: flex;
  align-items: center;
  gap: 14px;
}

.mcp-detail__icon {
  flex-shrink: 0;
  width: 52px;
  height: 52px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #eef2ff 0%, #f5f3ff 100%);
  border-radius: 12px;
}

.mcp-detail__meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.mcp-detail__name {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: #111827;
  letter-spacing: -0.01em;
}

.url-tag {
  max-width: max-content;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
}

.url-text {
  display: inline-block;
  max-width: 500px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  vertical-align: bottom;
}

.tools-count-tag {
  flex-shrink: 0;
}

/* Инструменты */
.mcp-detail__tools {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.tools-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.tools-title {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: #111827;
  letter-spacing: -0.01em;
}

.tool-header {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.tool-name {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 14px;
  font-weight: 700;
  color: #4338ca;
}

.tool-desc {
  font-size: 13px;
  color: #6b7280;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tool-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-top: 4px;
}

.tool-section {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.tool-section__label {
  font-size: 12px;
  font-weight: 700;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.tool-section__content {
  font-size: 14px;
  color: #374151;
  line-height: 1.55;
}

.tool-code {
  margin: 0;
  padding: 12px 14px;
  background: #f9fafb;
  border: 1px solid #f3f4f6;
  border-radius: 10px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
  line-height: 1.5;
  color: #374151;
  overflow-x: auto;
  white-space: pre;
}
</style>