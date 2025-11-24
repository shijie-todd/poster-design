import { ref, computed } from 'vue'
import type { 
  PosterElement, 
  CanvasConfig, 
  ImageElement, 
  TextElement, 
  TableElement,
  ElementType 
} from '../types/poster'

// 全局状态
const canvasConfig = ref<CanvasConfig>({
  width: 800,
  height: 1200,
  backgroundColor: '#ffffff',
  defaultFontFamily: 'Arial, sans-serif'
})

const elements = ref<PosterElement[]>([])
const selectedElementId = ref<string | null>(null)
const historyStack = ref<PosterElement[][]>([])
const historyIndex = ref(-1)

/**
 * 海报编辑器状态管理
 */
export function usePosterStore() {
  // 计算属性：获取选中的元素
  const selectedElement = computed(() => {
    if (!selectedElementId.value) return null
    return elements.value.find(el => el.id === selectedElementId.value) || null
  })

  /**
   * 生成唯一ID
   */
  function generateId(): string {
    return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  /**
   * 添加元素到画布
   */
  function addElement(element: Omit<PosterElement, 'id'>): string {
    const id = generateId()
    const newElement = { ...element, id } as PosterElement
    elements.value.push(newElement)
    selectedElementId.value = id
    saveHistory()
    return id
  }

  /**
   * 更新元素属性
   */
  function updateElement(id: string, updates: Partial<PosterElement>): void {
    const index = elements.value.findIndex(el => el.id === id)
    if (index >= 0) {
      elements.value[index] = { ...elements.value[index], ...updates }
      saveHistory()
    }
  }

  /**
   * 删除元素
   */
  function deleteElement(id: string): void {
    const index = elements.value.findIndex(el => el.id === id)
    if (index >= 0) {
      elements.value.splice(index, 1)
      if (selectedElementId.value === id) {
        selectedElementId.value = null
      }
      saveHistory()
    }
  }

  /**
   * 选中元素
   */
  function selectElement(id: string | null): void {
    selectedElementId.value = id
  }

  /**
   * 清空画布
   */
  function clearCanvas(): void {
    elements.value = []
    selectedElementId.value = null
    saveHistory()
  }

  /**
   * 更新画布配置
   */
  function updateCanvasConfig(config: Partial<CanvasConfig>): void {
    canvasConfig.value = { ...canvasConfig.value, ...config }
  }

  /**
   * 调整元素层级
   */
  function bringToFront(id: string): void {
    const element = elements.value.find(el => el.id === id)
    if (element) {
      const maxZIndex = Math.max(...elements.value.map(el => el.zIndex), 0)
      updateElement(id, { zIndex: maxZIndex + 1 })
    }
  }

  function sendToBack(id: string): void {
    const element = elements.value.find(el => el.id === id)
    if (element) {
      const minZIndex = Math.min(...elements.value.map(el => el.zIndex), 0)
      updateElement(id, { zIndex: minZIndex - 1 })
    }
  }

  /**
   * 保存历史记录
   */
  function saveHistory(): void {
    // 移除当前索引之后的历史
    historyStack.value = historyStack.value.slice(0, historyIndex.value + 1)
    // 添加新历史
    historyStack.value.push(JSON.parse(JSON.stringify(elements.value)))
    historyIndex.value++
    // 限制历史记录数量
    if (historyStack.value.length > 50) {
      historyStack.value.shift()
      historyIndex.value--
    }
  }

  /**
   * 撤销
   */
  function undo(): void {
    if (historyIndex.value > 0) {
      historyIndex.value--
      elements.value = JSON.parse(JSON.stringify(historyStack.value[historyIndex.value]))
    }
  }

  /**
   * 重做
   */
  function redo(): void {
    if (historyIndex.value < historyStack.value.length - 1) {
      historyIndex.value++
      elements.value = JSON.parse(JSON.stringify(historyStack.value[historyIndex.value]))
    }
  }

  /**
   * 加载模板数据
   */
  function loadTemplateData(config: CanvasConfig, templateElements: PosterElement[]): void {
    canvasConfig.value = config
    elements.value = JSON.parse(JSON.stringify(templateElements))
    selectedElementId.value = null
    historyStack.value = [JSON.parse(JSON.stringify(templateElements))]
    historyIndex.value = 0
  }

  /**
   * 获取当前编辑器状态（用于保存模板）
   */
  function getEditorState() {
    return {
      canvasConfig: { ...canvasConfig.value },
      elements: JSON.parse(JSON.stringify(elements.value))
    }
  }

  /**
   * 复制元素
   */
  function duplicateElement(id: string): void {
    const element = elements.value.find(el => el.id === id)
    if (element) {
      const newElement = JSON.parse(JSON.stringify(element))
      newElement.position.x += 20
      newElement.position.y += 20
      addElement(newElement)
    }
  }

  return {
    // 状态
    canvasConfig,
    elements,
    selectedElementId,
    selectedElement,
    
    // 方法
    addElement,
    updateElement,
    deleteElement,
    selectElement,
    clearCanvas,
    updateCanvasConfig,
    bringToFront,
    sendToBack,
    undo,
    redo,
    loadTemplateData,
    getEditorState,
    duplicateElement
  }
}

