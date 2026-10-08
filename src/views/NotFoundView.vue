<script setup lang="ts">
import { useRouter } from 'vue-router'
import { NButton, NResult } from 'naive-ui'

const router = useRouter()
</script>

<template>
  <div class="not-found">
    <n-result
      status="404"
      title="Страница не найдена"
      description="Возможно, ссылка устарела или введена неверно."
    >
      <template #footer>
        <n-button type="primary" @click="router.push('/')">
          На главную
        </n-button>
      </template>
    </n-result>
  </div>
</template>

<style scoped>
.not-found {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 24px;
}
</style>