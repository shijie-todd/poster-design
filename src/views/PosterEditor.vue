<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import Toolbar from '../components/editor/Toolbar.vue'
import Canvas from '../components/editor/Canvas.vue'
import PropertyPanel from '../components/editor/PropertyPanel.vue'
import TemplateList from '../components/templates/TemplateList.vue'
import ElementList from '../components/editor/ElementList.vue'
import CanvasSettings from '../components/editor/CanvasSettings.vue'
import { exportPosterAsImage } from '../utils/export'
import { usePosterStore } from '../composables/usePosterStore'

interface Props {
  data?: Record<string, any>
}

const props = withDefaults(defineProps<Props>(), {
  data: () => ({})
})

const canvasRef = ref<InstanceType<typeof Canvas> | null>(null)
const templateListRef = ref<InstanceType<typeof TemplateList> | null>(null)
const activeRightTab = ref('layers')
const store = usePosterStore()

// 处理导出
async function handleExport() {
  if (!canvasRef.value?.canvasRef) {
    ElMessage.error('画布未准备好')
    return
  }

  try {
    const loading = ElMessage({
      message: '正在导出图片...',
      type: 'info',
      duration: 0
    })

    await exportPosterAsImage(canvasRef.value.canvasRef, 'poster')
    
    loading.close()
    ElMessage.success('导出成功！')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败，请重试')
  }
}

// 处理键盘事件
function handleKeyDown(event: KeyboardEvent) {
  // 检查是否在输入框、文本域或可编辑元素中
  const target = event.target as HTMLElement
  const isEditing = target.tagName === 'INPUT' || 
                   target.tagName === 'TEXTAREA' || 
                   target.isContentEditable

  // 如果正在编辑，不处理快捷键
  if (isEditing) {
    return
  }

  // 可以添加其他快捷键
  // Delete 或 Backspace 键也可以删除元素
  if (event.key === 'Delete' || event.key === 'Backspace') {
    if (store.selectedElementId.value) {
      event.preventDefault() // 防止浏览器后退
      const elementId = store.selectedElementId.value
      store.deleteElement(elementId)
      ElMessage.success('元素已删除')
    }
  }
}

// 组件挂载时添加键盘事件监听
onMounted(() => {
  document.addEventListener('keydown', handleKeyDown)
})

// 组件卸载时移除键盘事件监听
onUnmounted(() => {
  document.removeEventListener('keydown', handleKeyDown)
})
</script>

<template>
  <el-container class="poster-editor">
    <!-- 头部工具栏 -->
    <el-header height="auto">
      <Toolbar @export="handleExport" />
    </el-header>

    <!-- 主要内容区域 -->
    <el-container class="editor-main">
      <!-- 左侧模板列表 -->
      <el-aside width="280px" class="template-aside">
        <TemplateList ref="templateListRef" />
      </el-aside>

      <!-- 中间画布区域 -->
      <el-main class="canvas-main">
        <Canvas ref="canvasRef" :data="props.data" />
      </el-main>

      <!-- 右侧面板 -->
      <el-aside width="340px" class="right-aside">
        <el-tabs v-model="activeRightTab" class="right-tabs">
          <el-tab-pane label="图层" name="layers">
            <template #label>
              <span class="tab-label">
                <el-icon><List /></el-icon>
                图层
              </span>
            </template>
            <ElementList />
          </el-tab-pane>
          
          <el-tab-pane label="画布" name="canvas">
            <template #label>
              <span class="tab-label">
                <el-icon><Setting /></el-icon>
                画布
              </span>
            </template>
            <CanvasSettings />
          </el-tab-pane>
          
          <el-tab-pane label="属性" name="property">
            <template #label>
              <span class="tab-label">
                <el-icon><Tools /></el-icon>
                属性
              </span>
            </template>
            <PropertyPanel />
          </el-tab-pane>
        </el-tabs>
      </el-aside>
    </el-container>
  </el-container>
</template>

<style scoped>
.poster-editor {
  width: 100%;
  height: 100vh;
  overflow: hidden;
  background-color: #f0f2f5;
  display: flex;
  flex-direction: column;
}

.el-header {
  padding: 0;
  height: auto;
  background-color: #ffffff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  z-index: 10;
  position: relative;
}

.editor-main {
  height: calc(100vh - 60px);
  flex: 1;
  display: flex;
  overflow: hidden;
}

.template-aside {
  overflow: hidden;
  border-right: 1px solid #e4e7ed;
  background-color: #ffffff;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.04);
  transition: all 0.3s ease;
}

.canvas-main {
  padding: 0;
  overflow-x: auto;
  overflow-y: auto;
  background: linear-gradient(135deg, #f5f7fa 0%, #e9ecef 100%);
  position: relative;
  flex: 1;
  min-width: 0; /* 确保 flex 子元素可以缩小 */
}

/* 画布区域的网格背景效果 */
.canvas-main::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: 
    linear-gradient(to right, rgba(0, 0, 0, 0.03) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(0, 0, 0, 0.03) 1px, transparent 1px);
  background-size: 20px 20px;
  pointer-events: none;
  z-index: 0;
}

.right-aside {
  overflow: hidden;
  border-left: 1px solid #e4e7ed;
  background-color: #ffffff;
  box-shadow: -2px 0 8px rgba(0, 0, 0, 0.04);
  transition: all 0.3s ease;
}

.right-tabs {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.tab-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 500;
  color: #606266;
  transition: color 0.2s ease;
}

:deep(.right-tabs .el-tabs__header) {
  margin: 0;
  border-bottom: 1px solid #e4e7ed;
  background: linear-gradient(to bottom, #fafbfc 0%, #ffffff 100%);
  padding: 0 16px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.02);
}

:deep(.right-tabs .el-tabs__nav-wrap::after) {
  display: none;
}

:deep(.right-tabs .el-tabs__item) {
  padding: 12px 16px;
  font-size: 13px;
  font-weight: 500;
  color: #606266;
  transition: all 0.2s ease;
  border-bottom: 2px solid transparent;
}

:deep(.right-tabs .el-tabs__item:hover) {
  color: #409eff;
  background-color: rgba(64, 158, 255, 0.06);
}

:deep(.right-tabs .el-tabs__item.is-active) {
  color: #409eff;
  border-bottom-color: #409eff;
  background-color: transparent;
}

:deep(.right-tabs .el-tabs__active-bar) {
  background-color: #409eff;
  height: 2px;
}

:deep(.right-tabs .el-tabs__content) {
  flex: 1;
  overflow: hidden;
  padding: 0;
  background-color: #ffffff;
}

:deep(.right-tabs .el-tab-pane) {
  height: 100%;
  overflow: hidden;
}

/* 滚动条样式优化 */
:deep(.el-aside) {
  overflow-y: auto;
  overflow-x: hidden;
}

:deep(.el-aside)::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

:deep(.el-aside)::-webkit-scrollbar-track {
  background: #f5f7fa;
  border-radius: 3px;
}

:deep(.el-aside)::-webkit-scrollbar-thumb {
  background: linear-gradient(180deg, #c1c1c1 0%, #a8a8a8 100%);
  border-radius: 3px;
  transition: background 0.2s ease;
}

:deep(.el-aside)::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(180deg, #a8a8a8 0%, #909090 100%);
}

/* 画布区域的滚动条 */
.canvas-main::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}

.canvas-main::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.05);
  border-radius: 5px;
}

.canvas-main::-webkit-scrollbar-thumb {
  background: linear-gradient(180deg, #c1c1c1 0%, #a8a8a8 100%);
  border-radius: 5px;
  transition: background 0.2s ease;
}

.canvas-main::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(180deg, #a8a8a8 0%, #909090 100%);
}

/* 响应式优化 */
@media (max-width: 1400px) {
  .template-aside {
    width: 260px !important;
  }
  
  .right-aside {
    width: 320px !important;
  }
}

/* 动画效果 */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.right-tabs {
  animation: fadeIn 0.3s ease-out;
}

/* 标签页图标样式优化 */
:deep(.right-tabs .el-tabs__item .el-icon) {
  font-size: 14px;
  transition: transform 0.2s ease;
}

:deep(.right-tabs .el-tabs__item:hover .el-icon) {
  transform: scale(1.1);
}

:deep(.right-tabs .el-tabs__item.is-active .el-icon) {
  color: #409eff;
}
</style>

