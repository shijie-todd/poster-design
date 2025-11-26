<script setup lang="ts">
import { ref } from 'vue'
import PosterEditor from './views/PosterEditor.vue'

const data = ref({
  userName: '郭凯凯',
  date: '2025-11-24',
  chartData: [
    {
      name: '业务需求',
      count: 11,
      time: 1.5,
      color: '#3aaeff'
    },
    {
      name: 'AI探索',
      count: 8,
      time: 3,
      color: '#fdc02d'
    },
    {
      name: '其他',
      count: 3,
      time: 0.5,
      color: '#a5cd6c'
    }
  ]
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
