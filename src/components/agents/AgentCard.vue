<script setup lang="ts">
import type { Agent } from '@/types/agent'
import { SparklesOutline } from '@vicons/ionicons5'
import { NIcon } from 'naive-ui'
import CardPattern from '@/components/ui/CardPattern.vue'

defineProps<{
  agent: Agent
}>()

defineEmits<{
  (e: 'click'): void
}>()
</script>

<template>
  <div class="agent-card" @click="$emit('click')">
    <div class="agent-card__image">
      <CardPattern :seed="agent.uuid" prefix="agent" />
      <n-icon :size="48" color="#ffffff" class="agent-card__icon">
        <SparklesOutline />
      </n-icon>
    </div>

    <div class="agent-card__body">
      <div class="agent-card__name" :title="agent.name">{{ agent.name }}</div>
      <div class="agent-card__provider">{{ agent.provider }}</div>
    </div>
  </div>
</template>

<style scoped>
.agent-card {
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.15s, box-shadow 0.15s, border-color 0.15s;
}

.agent-card:hover {
  transform: translateY(-3px);
  border-color: #c7d2fe;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.12);
}

.agent-card__image {
  position: relative;
  aspect-ratio: 16 / 10;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.agent-card__icon {
  position: relative;
  z-index: 1;
  filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.2));
}

.agent-card__body {
  padding: 12px 14px 14px;
}

.agent-card__name {
  font-size: 15px;
  font-weight: 600;
  color: #111827;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.agent-card__provider {
  margin-top: 2px;
  font-size: 13px;
  color: #6b7280;
}
</style>