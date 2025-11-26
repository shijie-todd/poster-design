<script setup lang="ts">
import { computed } from 'vue'
import { ElMessage } from 'element-plus'
import { usePosterStore } from '../../composables/usePosterStore'
import { ElementType } from '../../types/poster'
import type { PosterElement } from '../../types/poster'

const store = usePosterStore()

// 获取元素类型图标和名称
function getElementInfo(element: PosterElement) {
  switch (element.type) {
    case ElementType.IMAGE:
      return { icon: 'Picture', name: '图片', color: '#409eff' }
    case ElementType.TEXT:
      return { icon: 'EditPen', name: '文本', color: '#67c23a' }
    case ElementType.TABLE:
      return { icon: 'Grid', name: '表格', color: '#e6a23c' }
    case ElementType.RECTANGLE:
      return { icon: 'Box', name: '矩形', color: '#f56c6c' }
    case ElementType.CHART:
      return { icon: 'PieChart', name: '图表', color: '#9c27b0' }
    default:
      return { icon: 'Document', name: '元素', color: '#909399' }
  }
}

// 按 zIndex 排序的元素列表（从上到下）
const sortedElements = computed(() => {
  return [...store.elements.value].sort((a, b) => b.zIndex - a.zIndex)
})

// 选中元素
function selectElement(id: string) {
  store.selectElement(id)
}

// 删除元素
function deleteElement(event: Event, id: string) {
  event.stopPropagation()
  store.deleteElement(id)
  ElMessage.success('元素已删除')
}


// 切换元素可见性（这里可以扩展）
function toggleVisibility(event: Event, element: PosterElement) {
  event.stopPropagation()
  // 可以扩展一个 visible 属性到类型定义中
  ElMessage.info('可见性切换功能待实现')
}

// 获取元素预览信息
function getElementPreview(element: PosterElement): string {
  switch (element.type) {
    case ElementType.TEXT:
      return (element as any).content?.substring(0, 20) || '空文本'
    case ElementType.TABLE:
      return `${(element as any).rows}×${(element as any).cols}`
    case ElementType.IMAGE:
      return (element as any).src ? '已上传' : '未上传'
    case ElementType.CHART:
      return (element as any).optionFunction ? '已配置' : '未配置'
    default:
      return ''
  }
}
</script>

<template>
  <div class="element-list">
    <div class="list-header">
      <h3>图层列表</h3>
      <el-badge :value="store.elements.value.length" type="primary">
        <el-icon><List /></el-icon>
      </el-badge>
    </div>

    <div v-if="store.elements.value.length === 0" class="empty-state">
      <el-icon :size="40"><DocumentAdd /></el-icon>
      <p>暂无元素</p>
      <p class="hint">点击工具栏添加元素</p>
    </div>

    <div v-else class="element-items">
      <div
        v-for="(element, index) in sortedElements"
        :key="element.id"
        class="element-item"
        :class="{ 
          selected: element.id === store.selectedElementId.value
        }"
        @click="selectElement(element.id)"
      >
        <div class="element-info">
          <el-icon 
            :size="20" 
            :color="getElementInfo(element).color"
            class="element-icon"
          >
            <component :is="getElementInfo(element).icon" />
          </el-icon>
          
          <div class="element-details">
            <div class="element-name">
              {{ getElementInfo(element).name }}
              <span class="element-id">#{{ element.id.split('_')[1]?.substring(0, 4) }}</span>
            </div>
            <div class="element-preview">
              {{ getElementPreview(element) }}
            </div>
          </div>
        </div>

        <div class="element-actions">
          <el-tooltip content="删除" placement="top">
            <el-button
              size="small"
              circle
              text
              type="danger"
              @click="(e) => deleteElement(e, element.id)"
            >
              <el-icon><Delete /></el-icon>
            </el-button>
          </el-tooltip>
        </div>
      </div>
    </div>

    <div class="list-footer">
      <div class="layer-info">
        <el-icon><InfoFilled /></el-icon>
        <span>层级从上到下排列</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.element-list {
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: #ffffff;
  border-bottom: 1px solid #e4e7ed;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #e4e7ed;
  background-color: #fafafa;
}

.list-header h3 {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.empty-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #909399;
  padding: 20px;
  text-align: center;
}

.empty-state p {
  margin: 8px 0 0;
  font-size: 14px;
}

.empty-state .hint {
  font-size: 12px;
  color: #c0c4cc;
}

.element-items {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.element-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  margin-bottom: 6px;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  background-color: #ffffff;
}

.element-item:hover {
  background-color: #f5f7fa;
  border-color: #c0c4cc;
}

.element-item.selected {
  background-color: #ecf5ff;
  border-color: #409eff;
}


.element-info {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  min-width: 0;
}

.element-icon {
  flex-shrink: 0;
}

.element-details {
  flex: 1;
  min-width: 0;
}

.element-name {
  font-size: 13px;
  font-weight: 500;
  color: #303133;
  display: flex;
  align-items: center;
  gap: 6px;
}

.element-id {
  font-size: 11px;
  color: #909399;
  font-weight: normal;
}

.element-preview {
  font-size: 11px;
  color: #606266;
  margin-top: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.element-actions {
  display: flex;
  gap: 2px;
  opacity: 0;
  transition: opacity 0.2s;
}

.element-item:hover .element-actions,
.element-item.selected .element-actions {
  opacity: 1;
}

.list-footer {
  padding: 12px 16px;
  border-top: 1px solid #e4e7ed;
  background-color: #fafafa;
}

.layer-info {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #909399;
}

/* 滚动条样式 */
.element-items::-webkit-scrollbar {
  width: 6px;
}

.element-items::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.element-items::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.element-items::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>

