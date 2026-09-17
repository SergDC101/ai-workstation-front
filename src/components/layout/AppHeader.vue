<script setup lang="ts">
// Здесь будет лого + название
</script>

<template>
  <header class="app-header">
    <div class="app-header__brand">
      <div class="app-header__logo">
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
          <rect width="32" height="32" rx="8" fill="#4F46E5" />
          <path
            d="M10 21V11h3l3 6 3-6h3v10h-2.4v-5.8l-2.6 5.2h-2l-2.6-5.2V21H10z"
            fill="#fff"
          />
        </svg>
      </div>
      <span class="app-header__title">AiWorkstation</span>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  display: flex;
  align-items: center;
  padding: 12px 24px;
  background: #ffffff;
  border-bottom: 1px solid #e5e7eb;
  flex-shrink: 0;
}

.app-header__brand {
  display: flex;
  align-items: center;
  gap: 12px;
}

.app-header__logo {
  display: flex;
  align-items: center;
  justify-content: center;
}

.app-header__title {
  font-size: 18px;
  font-weight: 700;
  color: #111827;
  letter-spacing: -0.01em;
}
</style>