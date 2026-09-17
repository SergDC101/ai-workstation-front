<script setup lang="ts">
</script>

<template>
  <div class="home-view">
    <div class="home-view__hero">
      <h1 class="home-view__title">Добро пожаловать в AiWorkstation 👋</h1>
      <p class="home-view__subtitle">
        Выберите раздел в левом меню, чтобы начать работу:
      </p>
      <ul class="home-view__list">
        <li><b>Агенты</b> — создание и настройка AI-агентов</li>
        <li><b>Права</b> — управление доступом и ролями</li>
        <li><b>Документы</b> — коллекции документов и баз знаний</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.home-view {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.home-view__hero {
  max-width: 560px;
  text-align: left;
}

.home-view__title {
  font-size: 28px;
  font-weight: 700;
  color: #111827;
  margin: 0 0 12px;
  letter-spacing: -0.02em;
}

.home-view__subtitle {
  font-size: 16px;
  color: #6b7280;
  margin: 0 0 20px;
}

.home-view__list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.home-view__list li {
  padding: 12px 16px;
  background: #f9fafb;
  border-radius: 8px;
  color: #374151;
  font-size: 15px;
}
</style>