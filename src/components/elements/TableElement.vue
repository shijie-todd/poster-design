<script setup lang="ts">
import { computed, ref, nextTick, watch } from 'vue'
import type { TableElement } from '../../types/poster'
import { replaceTemplateVariables } from '../../utils/templateVariable'

interface Props {
  element: TableElement
  editable?: boolean
  data?: Record<string, any>
}

const props = withDefaults(defineProps<Props>(), {
  editable: true,
  data: () => ({})
})

const emit = defineEmits<{
  updateCell: [row: number, col: number, value: string]
}>()

const tableStyle = computed(() => ({
  width: '100%',
  height: '100%',
  borderCollapse: 'collapse',
  tableLayout: 'fixed'
}))

// 计算每列的宽度（百分比转像素）
function getColWidth(colIndex: number): string {
  if (props.element.colWidths && props.element.colWidths[colIndex] !== undefined) {
    const percentage = props.element.colWidths[colIndex]
    return `${percentage}%`
  }
  return 'auto'
}

// 计算每行的高度（百分比转像素）
function getRowHeight(rowIndex: number): string {
  if (props.element.rowHeights && props.element.rowHeights[rowIndex] !== undefined) {
    const percentage = props.element.rowHeights[rowIndex]
    return `${percentage}%`
  }
  return 'auto'
}

const cellStyle = computed(() => ({
  backgroundColor: props.element.cellStyles.backgroundColor || 'transparent',
  color: props.element.cellStyles.color || '#000000',
  fontSize: `${props.element.cellStyles.fontSize || 14}px`,
  textAlign: props.element.cellStyles.textAlign || 'left',
  padding: `${props.element.cellStyles.padding || 8}px`,
  border: `${props.element.cellStyles.borderWidth || 1}px solid ${props.element.cellStyles.borderColor || '#dcdfe6'}`
}))

function handleCellInput(event: Event, row: number, col: number) {
  const target = event.target as HTMLElement
  // 保存原始内容（可能包含 $[key]）
  emit('updateCell', row, col, target.textContent || '')
}

// 存储每个单元格的编辑状态
const cellEditingState = ref<Record<string, boolean>>({})

// 获取单元格的编辑状态 key
function getCellKey(row: number, col: number): string {
  return `${row}-${col}`
}

// 处理单元格聚焦（编辑时显示原始内容）
function handleCellFocus(event: FocusEvent, row: number, col: number) {
  const target = event.target as HTMLElement
  const cellKey = getCellKey(row, col)
  cellEditingState.value[cellKey] = true
  
  // 聚焦时，恢复为原始内容（包含 $[key]）
  const originalContent = getCellContent(row, col)
  // 立即设置原始内容，让用户可以编辑
  nextTick(() => {
    if (target.textContent !== originalContent) {
      target.textContent = originalContent
    }
  })
}

// 处理单元格失焦（保存原始内容并显示替换后的内容）
function handleCellBlur(event: FocusEvent, row: number, col: number) {
  const target = event.target as HTMLElement
  const cellKey = getCellKey(row, col)
  
  // 失焦时保存原始内容（用户可能编辑了，包含 $[key]）
  const newContent = target.textContent || ''
  emit('updateCell', row, col, newContent)
  
  // 延迟切换到显示模式，显示替换后的内容
  nextTick(() => {
    cellEditingState.value[cellKey] = false
    // 更新显示内容
    const displayContent = getCellDisplayContent(row, col)
    if (target.textContent !== displayContent) {
      target.textContent = displayContent
    }
  })
}

// 获取单元格原始内容
function getCellContent(row: number, col: number): string {
  return props.element.data[row]?.[col] || ''
}

// 获取单元格显示内容（替换变量）
function getCellDisplayContent(row: number, col: number): string {
  const content = getCellContent(row, col)
  // 确保 data 是对象而不是 ref
  const dataObj = props.data && typeof props.data === 'object' ? props.data : {}
  const result = replaceTemplateVariables(content, dataObj)
  
  // 调试信息
  if (content && content.includes('$[')) {
    console.log('TableElement 变量替换:', {
      content: content,
      data: dataObj,
      result: result,
      row,
      col
    })
  }
  
  return result
}

// 检查单元格是否正在编辑
function isCellEditing(row: number, col: number): boolean {
  return cellEditingState.value[getCellKey(row, col)] === true
}

// 存储单元格引用
const cellRefs = ref<Record<string, HTMLElement>>({})

function setCellRef(el: any, row: number, col: number) {
  if (el) {
    const cellKey = getCellKey(row, col)
    cellRefs.value[cellKey] = el as HTMLElement
    // 初始化显示内容（如果不是编辑状态，显示替换后的内容）
    nextTick(() => {
      if (!isCellEditing(row, col)) {
        const displayContent = getCellDisplayContent(row, col)
        el.textContent = displayContent
      } else {
        // 如果是编辑状态，显示原始内容
        const originalContent = getCellContent(row, col)
        el.textContent = originalContent
      }
    })
  }
}

// 监听数据变化，更新非编辑状态的单元格显示
watch(() => props.data, () => {
  // 当 data 变化时，更新所有非编辑状态的单元格
  nextTick(() => {
    for (let row = 0; row < props.element.rows; row++) {
      for (let col = 0; col < props.element.cols; col++) {
        const cellKey = getCellKey(row, col)
        if (!cellEditingState.value[cellKey] && cellRefs.value[cellKey]) {
          const displayContent = getCellDisplayContent(row, col)
          cellRefs.value[cellKey].textContent = displayContent
        }
      }
    }
  })
}, { deep: true })

// 监听元素内容变化，更新非编辑状态的单元格显示
watch(() => props.element.data, () => {
  // 当单元格内容变化时，更新所有非编辑状态的单元格显示
  nextTick(() => {
    for (let row = 0; row < props.element.rows; row++) {
      for (let col = 0; col < props.element.cols; col++) {
        const cellKey = getCellKey(row, col)
        if (!cellEditingState.value[cellKey] && cellRefs.value[cellKey]) {
          const displayContent = getCellDisplayContent(row, col)
          cellRefs.value[cellKey].textContent = displayContent
        }
      }
    }
  })
}, { deep: true })

// 处理单元格的 mousedown 事件
// 允许拖拽，但如果是双击或点击文本区域，则允许编辑
let cellMousedownTime = 0
let cellClickCount = 0

function handleCellMouseDown(event: MouseEvent) {
  const now = Date.now()
  const timeSinceLastClick = now - cellMousedownTime
  
  // 检测双击（用于编辑单元格）
  if (timeSinceLastClick < 300) {
    cellClickCount++
    if (cellClickCount >= 2) {
      // 双击时允许编辑，不阻止事件
      cellClickCount = 0
      return
    }
  } else {
    cellClickCount = 1
  }
  
  cellMousedownTime = now
  
  // 单次点击时，允许拖拽（不阻止事件冒泡）
  // 检查是否有文本被选中
  const selection = window.getSelection()
  const isTextSelected = selection && selection.toString().length > 0
  
  // 如果有文本被选中，允许编辑
  if (isTextSelected) {
    return
  }
  
  // 否则允许事件冒泡，触发拖拽
  // 不调用 stopPropagation，让事件冒泡到 ElementWrapper
}
</script>

<template>
  <div class="table-element">
    <table :style="tableStyle">
      <colgroup>
        <col
          v-for="(col, colIndex) in element.cols"
          :key="colIndex"
          :style="{ width: getColWidth(colIndex) }"
        />
      </colgroup>
      <tbody>
        <tr
          v-for="(row, rowIndex) in element.rows"
          :key="rowIndex"
          :style="{ height: getRowHeight(rowIndex) }"
        >
          <td
            v-for="(col, colIndex) in element.cols"
            :key="`${rowIndex}-${colIndex}`"
            :style="cellStyle"
            :contenteditable="editable"
            :data-row="rowIndex"
            :data-col="colIndex"
            @input="(e) => handleCellInput(e, rowIndex, colIndex)"
            @focus="(e) => handleCellFocus(e, rowIndex, colIndex)"
            @blur="(e) => handleCellBlur(e, rowIndex, colIndex)"
            @mousedown="handleCellMouseDown"
            :ref="(el) => setCellRef(el, rowIndex, colIndex)"
          ></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.table-element {
  width: 100%;
  height: 100%;
  overflow: auto;
}

td[contenteditable="true"]:focus {
  outline: 2px solid #409eff;
  outline-offset: -2px;
}
</style>

