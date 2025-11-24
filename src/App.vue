<script setup lang="ts">
import { ref } from 'vue'
import PosterEditor from './views/PosterEditor.vue'

const data = ref({
  userName: 'toddshi',
  date: '2025-11-24',
})
</script>

<template>
  <PosterEditor :data="data" />
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  width: 100%;
  height: 100%;
  overflow: hidden;
}

#app {
  width: 100%;
  height: 100%;
}
</style>
