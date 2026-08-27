<template>
  <div id="app-root">
    <router-view />
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { initTheme } from './services/auth.js';

onMounted(() => {
  initTheme();
});
</script>

<style>
#app-root {
  min-height: 100vh;
}
</style>
