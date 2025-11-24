<script setup lang="ts">
import { computed, ref, nextTick } from 'vue'
import type { TextElement } from '../../types/poster'
import { replaceTemplateVariables } from '../../utils/templateVariable'
import { usePosterStore } from '../../composables/usePosterStore'

interface Props {
  element: TextElement
  editable?: boolean
  data?: Record<string, any>
}

const props = withDefaults(defineProps<Props>(), {
  editable: true,
  data: () => ({})
})

const store = usePosterStore()

const emit = defineEmits<{
  update: [content: string]
}>()

// 计算字体家族：如果为 'inherit'，则使用全局字体配置
const computedFontFamily = computed(() => {
  const fontFamily = props.element.styles.fontFamily
  if (fontFamily === 'inherit' || !fontFamily) {
    return store.canvasConfig.value.defaultFontFamily || 'Arial, sans-serif'
  }
  return fontFamily
})

const textStyle = computed(() => ({
  width: '100%',
  height: '100%',
  fontSize: `${props.element.styles.fontSize || 16}px`,
  color: props.element.styles.color || '#000000',
  fontWeight: props.element.styles.fontWeight || 'normal',
  textAlign: props.element.styles.textAlign || 'left',
  lineHeight: props.element.styles.lineHeight || 1.5,
  fontFamily: computedFontFamily.value,
  textDecoration: props.element.styles.textDecoration || 'none',
  padding: '8px',
  boxSizing: 'border-box',
  border: 'none',
  outline: 'none',
  resize: 'none',
  overflow: 'hidden',
  whiteSpace: 'pre-wrap',
  wordWrap: 'break-word'
}))

function handleInput(event: Event) {
  const target = event.target as HTMLTextAreaElement
  emit('update', target.value)
}

// 获取显示内容（替换变量）
const displayContent = computed(() => {
  // 确保 data 是对象而不是 ref
  const dataObj = props.data && typeof props.data === 'object' ? props.data : {}
  const result = replaceTemplateVariables(props.element.content || '', dataObj)
  
  // 调试信息
  if (props.element.content && props.element.content.includes('$[')) {
    console.log('TextElement 变量替换:', {
      content: props.element.content,
      data: dataObj,
      result: result
    })
  }
  
  return result
})

// 获取显示内容的 HTML（支持换行）
const displayContentHtml = computed(() => {
  // 将换行符转换为 <br>
  return displayContent.value.replace(/\n/g, '<br>')
})

// 处理 textarea 的 mousedown 事件
// 允许拖拽，但如果是双击或点击文本区域，则允许编辑
let mousedownTime = 0
let clickCount = 0

function handleTextareaMouseDown(event: MouseEvent) {
  const now = Date.now()
  const timeSinceLastClick = now - mousedownTime
  
  // 检测双击（用于编辑文本）
  if (timeSinceLastClick < 300) {
    clickCount++
    if (clickCount >= 2) {
      // 双击时允许编辑，不阻止事件
      clickCount = 0
      return
    }
  } else {
    clickCount = 1
  }
  
  mousedownTime = now
  
  // 单次点击时，允许拖拽（不阻止事件冒泡）
  // 但如果是点击在文本内容区域，延迟一下再判断是否是拖拽
  const target = event.target as HTMLTextAreaElement
  const isTextSelected = target.selectionStart !== target.selectionEnd
  
  // 如果有文本被选中，允许编辑
  if (isTextSelected) {
    return
  }
  
  // 否则允许事件冒泡，触发拖拽
  // 不调用 stopPropagation，让事件冒泡到 ElementWrapper
}

const textareaRef = ref<HTMLTextAreaElement | null>(null)
const isEditing = ref(false)

function handleFocus(event: FocusEvent) {
  // 聚焦时允许编辑，显示原始内容
  isEditing.value = true
  // 确保显示原始内容（包含 $[key]）
  if (textareaRef.value) {
    textareaRef.value.value = props.element.content
  }
}

function handleTextareaBlur(event: FocusEvent) {
  // 失焦时保存内容并切换到显示模式
  if (textareaRef.value) {
    emit('update', textareaRef.value.value)
  }
  // 延迟切换，确保内容已保存
  nextTick(() => {
    isEditing.value = false
  })
}

function handleDisplayClick() {
  // 点击显示区域时，切换到编辑模式
  isEditing.value = true
  nextTick(() => {
    if (textareaRef.value) {
      textareaRef.value.focus()
    }
  })
}
</script>

<template>
  <div class="text-element">
    <!-- 编辑模式：聚焦时显示原始内容，失焦时显示替换后的内容 -->
    <template v-if="editable">
      <textarea
        v-if="isEditing"
        ref="textareaRef"
        :value="element.content"
        :style="textStyle"
        @input="handleInput"
        @mousedown="handleTextareaMouseDown"
        @focus="handleFocus"
        @blur="handleTextareaBlur"
      />
      <div
        v-else
        :style="textStyle"
        v-html="displayContentHtml"
        @click="handleDisplayClick"
      ></div>
    </template>
    <!-- 非编辑模式：显示替换后的内容 -->
    <div v-else :style="textStyle" v-html="displayContentHtml"></div>
  </div>
</template>

<style scoped>
.text-element {
  width: 100%;
  height: 100%;
}

textarea {
  background: transparent;
}
</style>

