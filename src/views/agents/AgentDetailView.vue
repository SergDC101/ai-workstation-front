<script setup lang="ts">
import { useRoute } from 'vue-router'
const route = useRoute()
</script>

<template>
  <div>
    <h2>Агент {{ route.params.uuid }}</h2>
    <p>Детальная страница в разработке.</p>
  </div>
</template>