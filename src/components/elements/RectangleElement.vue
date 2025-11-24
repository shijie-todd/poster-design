<script setup lang="ts">
import { computed } from 'vue'
import type { RectangleElement } from '../../types/poster'

interface Props {
  element: RectangleElement
}

const props = defineProps<Props>()

const rectangleStyle = computed(() => ({
  width: '100%',
  height: '100%',
  backgroundColor: props.element.styles.backgroundColor || '#409eff',
  borderColor: props.element.styles.borderColor || 'transparent',
  borderWidth: `${props.element.styles.borderWidth || 0}px`,
  borderStyle: 'solid',
  borderRadius: `${props.element.styles.borderRadius || 0}px`,
  opacity: props.element.styles.opacity !== undefined ? props.element.styles.opacity : 1,
  transform: `rotate(${props.element.rotate || 0}deg)`,
  transformOrigin: 'center center'
}))
</script>

<template>
  <div class="rectangle-element" :style="rectangleStyle"></div>
</template>

<style scoped>
.rectangle-element {
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}
</style>

