import { ref } from 'vue'
import type { Position } from '../types/poster'

interface DragState {
  isDragging: boolean
  startX: number
  startY: number
  initialPosition: Position
}

/**
 * 元素拖拽逻辑
 */
export function useElementDrag(
  onUpdate: (position: Position) => void,
  canvasScale: number = 1
) {
  const dragState = ref<DragState>({
    isDragging: false,
    startX: 0,
    startY: 0,
    initialPosition: { x: 0, y: 0 }
  })

  /**
   * 开始拖拽
   */
  function onDragStart(event: MouseEvent, currentPosition: Position): void {
    event.preventDefault()
    event.stopPropagation()
    
    dragState.value = {
      isDragging: true,
      startX: event.clientX,
      startY: event.clientY,
      initialPosition: { ...currentPosition }
    }

    document.addEventListener('mousemove', onDragMove)
    document.addEventListener('mouseup', onDragEnd)
  }

  /**
   * 拖拽移动
   */
  function onDragMove(event: MouseEvent): void {
    if (!dragState.value.isDragging) return

    const deltaX = (event.clientX - dragState.value.startX) / canvasScale
    const deltaY = (event.clientY - dragState.value.startY) / canvasScale

    const newPosition: Position = {
      x: dragState.value.initialPosition.x + deltaX,
      y: dragState.value.initialPosition.y + deltaY
    }

    onUpdate(newPosition)
  }

  /**
   * 结束拖拽
   */
  function onDragEnd(): void {
    dragState.value.isDragging = false
    document.removeEventListener('mousemove', onDragMove)
    document.removeEventListener('mouseup', onDragEnd)
  }

  return {
    dragState,
    onDragStart,
    onDragMove,
    onDragEnd
  }
}

/**
 * 元素缩放逻辑
 */
export function useElementResize(
  onUpdate: (position: Position, size: { width: number; height: number }) => void,
  canvasScale: number = 1
) {
  const resizeState = ref({
    isResizing: false,
    direction: '',
    startX: 0,
    startY: 0,
    initialPosition: { x: 0, y: 0 },
    initialSize: { width: 0, height: 0 }
  })

  /**
   * 开始缩放
   */
  function onResizeStart(
    event: MouseEvent,
    direction: string,
    currentPosition: Position,
    currentSize: { width: number; height: number }
  ): void {
    event.preventDefault()
    event.stopPropagation()

    resizeState.value = {
      isResizing: true,
      direction,
      startX: event.clientX,
      startY: event.clientY,
      initialPosition: { ...currentPosition },
      initialSize: { ...currentSize }
    }

    document.addEventListener('mousemove', onResizeMove)
    document.addEventListener('mouseup', onResizeEnd)
  }

  /**
   * 缩放移动
   */
  function onResizeMove(event: MouseEvent): void {
    if (!resizeState.value.isResizing) return

    const deltaX = (event.clientX - resizeState.value.startX) / canvasScale
    const deltaY = (event.clientY - resizeState.value.startY) / canvasScale

    const { direction, initialPosition, initialSize } = resizeState.value
    let newPosition = { ...initialPosition }
    let newSize = { ...initialSize }

    // 根据方向计算新的位置和尺寸
    switch (direction) {
      case 'top-left':
        newPosition.x = initialPosition.x + deltaX
        newPosition.y = initialPosition.y + deltaY
        newSize.width = Math.max(20, initialSize.width - deltaX)
        newSize.height = Math.max(20, initialSize.height - deltaY)
        break
      case 'top':
        newPosition.y = initialPosition.y + deltaY
        newSize.height = Math.max(20, initialSize.height - deltaY)
        break
      case 'top-right':
        newPosition.y = initialPosition.y + deltaY
        newSize.width = Math.max(20, initialSize.width + deltaX)
        newSize.height = Math.max(20, initialSize.height - deltaY)
        break
      case 'right':
        newSize.width = Math.max(20, initialSize.width + deltaX)
        break
      case 'bottom-right':
        newSize.width = Math.max(20, initialSize.width + deltaX)
        newSize.height = Math.max(20, initialSize.height + deltaY)
        break
      case 'bottom':
        newSize.height = Math.max(20, initialSize.height + deltaY)
        break
      case 'bottom-left':
        newPosition.x = initialPosition.x + deltaX
        newSize.width = Math.max(20, initialSize.width - deltaX)
        newSize.height = Math.max(20, initialSize.height + deltaY)
        break
      case 'left':
        newPosition.x = initialPosition.x + deltaX
        newSize.width = Math.max(20, initialSize.width - deltaX)
        break
    }

    onUpdate(newPosition, newSize)
  }

  /**
   * 结束缩放
   */
  function onResizeEnd(): void {
    resizeState.value.isResizing = false
    document.removeEventListener('mousemove', onResizeMove)
    document.removeEventListener('mouseup', onResizeEnd)
  }

  return {
    resizeState,
    onResizeStart,
    onResizeMove,
    onResizeEnd
  }
}

