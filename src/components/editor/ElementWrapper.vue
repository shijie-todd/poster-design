<script setup lang="ts">
import { computed } from 'vue'
import type { PosterElement } from '../../types/poster'
import { ElementType } from '../../types/poster'

interface Props {
  element: PosterElement
  isSelected: boolean
  canvasScale?: number
}

const props = withDefaults(defineProps<Props>(), {
  canvasScale: 1
})

const emit = defineEmits<{
  update: [id: string, updates: Partial<PosterElement>]
  select: [id: string]
}>()

// 元素样式
const elementStyle = computed(() => {
  const baseStyle: Record<string, any> = {
    position: 'absolute',
    left: `${props.element.position.x}px`,
    top: `${props.element.position.y}px`,
    width: `${props.element.size.width}px`,
    height: `${props.element.size.height}px`,
    zIndex: props.element.zIndex
  }
  
  // 对于矩形元素，不将 styles 应用到 wrapper，因为矩形元素内部会处理所有样式
  // 对于其他元素，可以应用一些通用样式（如 opacity）
  if (props.element.type !== ElementType.RECTANGLE) {
    // 只应用某些不影响布局的样式到 wrapper
    if (props.element.styles.opacity !== undefined) {
      baseStyle.opacity = props.element.styles.opacity
    }
  }
  
  return baseStyle
})

// 处理点击选中
function handleClick(event: MouseEvent) {
  event.stopPropagation()
  emit('select', props.element.id)
}
</script>

<template>
  <div
    class="element-wrapper"
    :class="{ selected: isSelected }"
    :style="elementStyle"
    @click="handleClick"
  >
    <!-- 元素内容插槽 -->
    <slot />

    <!-- 选中边框 -->
    <template v-if="isSelected">
      <div class="selection-border" />
    </template>
  </div>
</template>

<style scoped>
.element-wrapper {
  box-sizing: border-box;
  user-select: none;
}

.element-wrapper.selected {
  outline: 2px solid #409eff;
  outline-offset: -1px;
}

.selection-border {
  position: absolute;
  top: -1px;
  left: -1px;
  right: -1px;
  bottom: -1px;
  border: 2px solid #409eff;
  pointer-events: none;
}
</style>

