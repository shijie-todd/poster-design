<script setup lang="ts">
import { computed } from 'vue'
import type { ImageElement } from '../../types/poster'

interface Props {
  element: ImageElement
}

const props = defineProps<Props>()

const imageStyle = computed(() => ({
  width: '100%',
  height: '100%',
  objectFit: props.element.objectFit || 'cover',
  display: 'block'
}))
</script>

<template>
  <div class="image-element">
    <img
      v-if="element.src"
      :src="element.src"
      :alt="element.alt || '图片'"
      :style="imageStyle"
    />
    <div v-else class="image-placeholder">
      <el-icon :size="32"><Picture /></el-icon>
      <p>图片</p>
    </div>
  </div>
</template>

<style scoped>
.image-element {
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.image-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: #f5f7fa;
  color: #909399;
}

.image-placeholder p {
  margin: 8px 0 0 0;
  font-size: 12px;
}
</style>

