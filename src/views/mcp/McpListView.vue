<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  NButton, NIcon, NSpin, NAlert, NEmpty, NTag,
} from 'naive-ui'
import { AddOutline, ServerOutline } from '@vicons/ionicons5'
import { useMcpStore } from '@/stores/mcp'
import { storeToRefs } from 'pinia'
import McpCreateModal from '@/components/mcp/McpCreateModal.vue'
import CardPattern from '@/components/ui/CardPattern.vue'

const router = useRouter()
const store = useMcpStore()
const { items, loading, error } = storeToRefs(store)

const showCreate = ref(false)

onMounted(() => {
  store.fetchAll().catch(() => {})
})

function openMcp(uuid: string) {
  router.push({ name: 'mcp-detail', params: { uuid } })
}
</script>

<template>
  <div class="mcp-view">
    <div class="mcp-view__header">
      <h2 class="mcp-view__title">MCP-серверы</h2>
      <n-button type="primary" @click="showCreate = true">
        <template #icon>
          <n-icon><AddOutline /></n-icon>
        </template>
        Добавить MCP
      </n-button>
    </div>

    <n-alert v-if="error" type="error">{{ error }}</n-alert>

    <div v-if="loading" class="mcp-view__loader">
      <n-spin size="large" />
    </div>

    <n-empty
      v-else-if="items.length === 0"
      description="Пока нет MCP-серверов"
      class="mcp-view__empty"
    >
      <template #extra>
        <n-button size="small" @click="showCreate = true">
          Добавить первый MCP
        </n-button>
      </template>
    </n-empty>

    <div v-else class="mcp-grid">
      <div
        v-for="mcp in items"
        :key="mcp.uuid"
        class="mcp-card"
        @click="openMcp(mcp.uuid)"
      >
        <div class="mcp-card__icon">
          <CardPattern :seed="mcp.uuid" prefix="mcp" :height="48" />
          <n-icon :size="26" color="#ffffff" class="mcp-card__icon-glyph">
            <ServerOutline />
          </n-icon>
        </div>

        <div class="mcp-card__body">
          <div class="mcp-card__name" :title="mcp.name">{{ mcp.name }}</div>
          <div class="mcp-card__url">
            <n-tag size="small" round class="url-tag">
              <span class="url-text" :title="mcp.url">{{ mcp.url }}</span>
            </n-tag>
          </div>
        </div>
      </div>
    </div>

    <McpCreateModal v-model:show="showCreate" />
  </div>
</template>

<style scoped>
.mcp-view {
  display: flex;
  flex-direction: column;
  gap: 20px;
  height: 100%;
  min-height: 0;
}

.mcp-view__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.mcp-view__title {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  color: #111827;
  letter-spacing: -0.01em;
}

.mcp-view__loader {
  display: flex;
  justify-content: center;
  padding: 60px 0;
}

.mcp-view__empty {
  padding: 60px 0;
}

/* Сетка карточек */
.mcp-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
}

.mcp-card {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 16px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  cursor: pointer;
  transition: border-color 0.15s, box-shadow 0.15s, transform 0.15s;
}

.mcp-card:hover {
  border-color: #c7d2fe;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.10);
  transform: translateY(-2px);
}

/* Иконка с динамическим градиентом */
.mcp-card__icon {
  position: relative;
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  overflow: hidden;
}

.mcp-card__icon-glyph {
  position: relative;
  z-index: 1;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2));
}

.mcp-card__body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.mcp-card__name {
  font-size: 15px;
  font-weight: 600;
  color: #111827;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mcp-card__url {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.url-tag {
  max-width: 100%;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
}

.url-text {
  display: inline-block;
  max-width: 180px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  vertical-align: bottom;
}
</style>