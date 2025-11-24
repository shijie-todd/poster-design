<script setup lang="ts">
import { ref, computed } from 'vue'
import ElementWrapper from './ElementWrapper.vue'
import ImageElement from '../elements/ImageElement.vue'
import TextElement from '../elements/TextElement.vue'
import TableElement from '../elements/TableElement.vue'
import RectangleElement from '../elements/RectangleElement.vue'
import ChartElement from '../elements/ChartElement.vue'
import { usePosterStore } from '../../composables/usePosterStore'
import { ElementType } from '../../types/poster'
import type { PosterElement } from '../../types/poster'

interface Props {
  data?: Record<string, any>
}

const props = withDefaults(defineProps<Props>(), {
  data: () => ({})
})

const canvasRef = ref<HTMLElement | null>(null)
const store = usePosterStore()

// 画布样式
const canvasStyle = computed(() => ({
  width: `${store.canvasConfig.value.width}px`,
  height: `${store.canvasConfig.value.height}px`,
  backgroundColor: store.canvasConfig.value.backgroundColor,
  position: 'relative',
  overflow: 'hidden'
}))

// 处理元素更新
function handleElementUpdate(id: string, updates: Partial<PosterElement>) {
  store.updateElement(id, updates)
}

// 处理元素选中
function handleElementSelect(id: string) {
  store.selectElement(id)
}

// 处理画布点击（取消选中）
function handleCanvasClick(event: MouseEvent) {
  // 只有点击画布本身时才取消选中
  if (event.target === canvasRef.value) {
    store.selectElement(null)
  }
}

// 处理文本内容更新
function handleTextUpdate(id: string, content: string) {
  store.updateElement(id, { content } as any)
}

// 处理表格单元格更新
function handleTableCellUpdate(id: string, row: number, col: number, value: string) {
  const element = store.elements.value.find(el => el.id === id)
  if (element && element.type === ElementType.TABLE) {
    const newData = [...element.data]
    if (!newData[row]) {
      newData[row] = []
    }
    newData[row][col] = value
    store.updateElement(id, { data: newData } as any)
  }
}

// 获取元素组件
function getElementComponent(type: ElementType) {
  switch (type) {
    case ElementType.IMAGE:
      return ImageElement
    case ElementType.TEXT:
      return TextElement
    case ElementType.TABLE:
      return TableElement
    case ElementType.RECTANGLE:
      return RectangleElement
    case ElementType.CHART:
      return ChartElement
    default:
      return null
  }
}

// 暴露canvas引用供外部使用（导出图片时）
defineExpose({
  canvasRef
})
</script>

<template>
  <div class="canvas-container">
    <div
      ref="canvasRef"
      class="canvas"
      :style="canvasStyle"
      @click="handleCanvasClick"
    >
      <!-- 背景网格（可选） -->
      <div class="grid-background" />

      <!-- 渲染所有元素 -->
      <ElementWrapper
        v-for="element in store.elements.value"
        :key="element.id"
        :element="element"
        :is-selected="element.id === store.selectedElementId.value"
        @update="handleElementUpdate"
        @select="handleElementSelect"
      >
        <component
          :is="getElementComponent(element.type)"
          :element="element"
          :data="props.data"
          @update="(content: string) => handleTextUpdate(element.id, content)"
          @update-cell="(row: number, col: number, value: string) => handleTableCellUpdate(element.id, row, col, value)"
        />
      </ElementWrapper>
    </div>
  </div>
</template>

<style scoped>
.canvas-container {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 20px;
  background-color: transparent;
  min-height: 100%;
  min-width: 100%;
  width: max-content; /* 确保容器宽度适应内容 */
}

.canvas {
  position: relative;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  background-color: white;
  flex-shrink: 0; /* 防止画布被压缩 */
}

.grid-background {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: 
    linear-gradient(to right, #e5e7eb 1px, transparent 1px),
    linear-gradient(to bottom, #e5e7eb 1px, transparent 1px);
  background-size: 20px 20px;
  opacity: 0.3;
  pointer-events: none;
}
</style>

