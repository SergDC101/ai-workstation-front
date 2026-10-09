<script setup lang="ts">
import type { Source } from '@/types/source'
import { NIcon } from 'naive-ui'
import { FolderOpenOutline } from '@vicons/ionicons5'
import CardPattern from '@/components/ui/CardPattern.vue'

defineProps<{
  source: Source
}>()

defineEmits<{
  (e: 'click'): void
}>()
</script>

<template>
  <div class="source-card" @click="$emit('click')">
    <div class="source-card__image">
      <CardPattern :seed="source.uuid" prefix="source" />
      <n-icon :size="44" color="#ffffff" class="source-card__icon">
        <FolderOpenOutline />
      </n-icon>
    </div>

    <div class="source-card__body">
      <div class="source-card__name" :title="source.name">{{ source.name }}</div>
      <div class="source-card__meta">
        <span class="source-card__provider">{{ source.provider }}</span>
        <span class="source-card__dot">•</span>
        <span class="source-card__model" :title="source.model">{{ source.model }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.source-card {
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.15s, box-shadow 0.15s, border-color 0.15s;
}

.source-card:hover {
  transform: translateY(-3px);
  border-color: #c7d2fe;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.12);
}

.source-card__image {
  position: relative;
  aspect-ratio: 16 / 10;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.source-card__icon {
  position: relative;
  z-index: 1;
  filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.2));
}

.source-card__body {
  padding: 12px 14px 14px;
}

.source-card__name {
  font-size: 15px;
  font-weight: 600;
  color: #111827;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.source-card__meta {
  margin-top: 4px;
  font-size: 13px;
  color: #6b7280;
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.source-card__model {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.source-card__dot {
  color: #d1d5db;
}
</style>