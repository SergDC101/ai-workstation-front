<script setup lang="ts">
import { computed } from 'vue'
import { getCardColor, getGradientId, getCardPattern } from '@/utils/cardStyle'

const props = defineProps<{
  seed: string           // uuid карточки — детерминирует цвет и паттерн
  prefix: string         // 'agent', 'source', 'mcp' — для уникальных id
  height?: number        // viewBox height, по умолчанию 120
}>()

const color = computed(() => getCardColor(props.seed))
const gradientId = computed(() => getGradientId(props.prefix, props.seed))
const pattern = computed(() => getCardPattern(props.seed))
</script>

<template>
  <svg
    class="card-pattern"
    :viewBox="`0 0 200 ${height ?? 120}`"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
  >
    <defs>
      <linearGradient :id="gradientId" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" :stop-color="color.from" />
        <stop offset="100%" :stop-color="color.to" />
      </linearGradient>
    </defs>

    <!-- Фон-градиент -->
    <rect width="200" :height="height ?? 120" :fill="`url(#${gradientId})`" />

    <!-- ==== Паттерны ==== -->
    <template v-if="pattern === 'circles'">
      <circle cx="30" cy="20" r="45" fill="#ffffff" fill-opacity="0.10" />
      <circle cx="175" cy="105" r="60" fill="#ffffff" fill-opacity="0.08" />
      <circle cx="150" cy="20" r="22" fill="#ffffff" fill-opacity="0.12" />
      <circle cx="60" cy="90" r="3" fill="#ffffff" fill-opacity="0.6" />
      <circle cx="180" cy="40" r="3" fill="#ffffff" fill-opacity="0.6" />
    </template>

    <template v-else-if="pattern === 'diagonals'">
      <polygon points="0,120 70,0 120,0 50,120" fill="#ffffff" fill-opacity="0.08" />
      <polygon points="100,120 170,0 200,0 130,120" fill="#ffffff" fill-opacity="0.06" />
      <circle cx="175" cy="25" r="35" fill="#ffffff" fill-opacity="0.10" />
      <rect x="15" y="15" width="12" height="12" rx="2" fill="#ffffff" fill-opacity="0.35" />
    </template>

    <template v-else-if="pattern === 'hexagon'">
      <polygon
        points="100,10 170,45 170,115 100,150 30,115 30,45"
        fill="none" stroke="#ffffff" stroke-opacity="0.20" stroke-width="1.5"
      />
      <circle cx="100" cy="60" r="30" fill="#ffffff" fill-opacity="0.10" />
      <circle cx="30" cy="30" r="3" fill="#ffffff" fill-opacity="0.5" />
      <circle cx="170" cy="90" r="3" fill="#ffffff" fill-opacity="0.5" />
      <circle cx="170" cy="30" r="3" fill="#ffffff" fill-opacity="0.5" />
      <circle cx="30" cy="90" r="3" fill="#ffffff" fill-opacity="0.5" />
    </template>

    <template v-else-if="pattern === 'dots'">
      <circle cx="20" cy="20" r="2.5" fill="#ffffff" fill-opacity="0.4" />
      <circle cx="50" cy="20" r="2.5" fill="#ffffff" fill-opacity="0.4" />
      <circle cx="80" cy="20" r="2.5" fill="#ffffff" fill-opacity="0.4" />
      <circle cx="110" cy="20" r="2.5" fill="#ffffff" fill-opacity="0.4" />
      <circle cx="140" cy="20" r="2.5" fill="#ffffff" fill-opacity="0.4" />
      <circle cx="170" cy="20" r="2.5" fill="#ffffff" fill-opacity="0.4" />
      <circle cx="20" cy="50" r="2.5" fill="#ffffff" fill-opacity="0.4" />
      <circle cx="50" cy="50" r="2.5" fill="#ffffff" fill-opacity="0.4" />
      <circle cx="80" cy="50" r="2.5" fill="#ffffff" fill-opacity="0.4" />
      <circle cx="110" cy="50" r="2.5" fill="#ffffff" fill-opacity="0.4" />
      <circle cx="140" cy="50" r="2.5" fill="#ffffff" fill-opacity="0.4" />
      <circle cx="170" cy="50" r="2.5" fill="#ffffff" fill-opacity="0.4" />
      <circle cx="35" cy="80" r="2.5" fill="#ffffff" fill-opacity="0.4" />
      <circle cx="65" cy="80" r="2.5" fill="#ffffff" fill-opacity="0.4" />
      <circle cx="95" cy="80" r="2.5" fill="#ffffff" fill-opacity="0.4" />
      <circle cx="125" cy="80" r="2.5" fill="#ffffff" fill-opacity="0.4" />
      <circle cx="155" cy="80" r="2.5" fill="#ffffff" fill-opacity="0.4" />
      <circle cx="185" cy="80" r="2.5" fill="#ffffff" fill-opacity="0.4" />
      <circle cx="20" cy="110" r="2.5" fill="#ffffff" fill-opacity="0.4" />
      <circle cx="50" cy="110" r="2.5" fill="#ffffff" fill-opacity="0.4" />
      <circle cx="80" cy="110" r="2.5" fill="#ffffff" fill-opacity="0.4" />
    </template>

    <template v-else>
      <!-- waves -->
      <path
        d="M0,60 Q50,20 100,60 T200,60 L200,120 L0,120 Z"
        fill="#ffffff" fill-opacity="0.08"
      />
      <path
        d="M0,90 Q50,50 100,90 T200,90 L200,120 L0,120 Z"
        fill="#ffffff" fill-opacity="0.10"
      />
      <circle cx="160" cy="30" r="20" fill="#ffffff" fill-opacity="0.12" />
    </template>
  </svg>
</template>

<style scoped>
.card-pattern {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
</style>