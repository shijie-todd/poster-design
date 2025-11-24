<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getAllTemplates, deleteTemplate, loadTemplate } from '../../composables/useTemplateStorage'
import { usePosterStore } from '../../composables/usePosterStore'
import type { PosterTemplate } from '../../types/poster'

const templates = ref<PosterTemplate[]>([])
const store = usePosterStore()

// 加载模板列表
function loadTemplates() {
  templates.value = getAllTemplates()
}

// 加载模板到画布
function handleLoadTemplate(template: PosterTemplate) {
  store.loadTemplateData(template.canvasConfig, template.elements)
  ElMessage.success(`已加载模板：${template.name}`)
}

// 删除模板
async function handleDeleteTemplate(template: PosterTemplate) {
  try {
    await ElMessageBox.confirm(
      `确定要删除模板"${template.name}"吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    if (deleteTemplate(template.id)) {
      ElMessage.success('模板已删除')
      loadTemplates()
    } else {
      ElMessage.error('删除失败')
    }
  } catch {
    // 用户取消
  }
}

// 格式化日期
function formatDate(timestamp: number): string {
  const date = new Date(timestamp)
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString()
}

// 组件挂载时加载模板
onMounted(() => {
  loadTemplates()
})

// 暴露刷新方法供外部调用
defineExpose({
  loadTemplates
})
</script>

<template>
  <div class="template-list">
    <div class="list-header">
      <h3>模板列表</h3>
      <el-button
        type="primary"
        size="small"
        circle
        @click="loadTemplates"
        title="刷新列表"
      >
        <el-icon><Refresh /></el-icon>
      </el-button>
    </div>

    <div v-if="templates.length === 0" class="empty-state">
      <el-icon :size="48"><FolderOpened /></el-icon>
      <p>暂无模板</p>
      <p class="hint">保存当前编辑的海报为模板</p>
    </div>

    <div v-else class="template-items">
      <el-card
        v-for="template in templates"
        :key="template.id"
        class="template-card"
        shadow="hover"
      >
        <template #header>
          <div class="card-header">
            <span class="template-name">{{ template.name }}</span>
          </div>
        </template>

        <div class="template-info">
          <div class="info-item">
            <el-icon><Document /></el-icon>
            <span>{{ template.elements.length }} 个元素</span>
          </div>
          
          <div class="info-item">
            <el-icon><Crop /></el-icon>
            <span>{{ template.canvasConfig.width }}×{{ template.canvasConfig.height }}</span>
          </div>
          
          <div class="info-item">
            <el-icon><Clock /></el-icon>
            <span>{{ formatDate(template.createTime) }}</span>
          </div>
        </div>

        <div class="template-actions">
          <el-button
            type="primary"
            size="small"
            @click="handleLoadTemplate(template)"
          >
            <el-icon><Edit /></el-icon>
            加载
          </el-button>
          
          <el-popconfirm
            title="确定删除这个模板吗？"
            confirm-button-text="确定"
            cancel-button-text="取消"
            @confirm="handleDeleteTemplate(template)"
          >
            <template #reference>
              <el-button
                type="danger"
                size="small"
              >
                <el-icon><Delete /></el-icon>
                删除
              </el-button>
            </template>
          </el-popconfirm>
        </div>
      </el-card>
    </div>
  </div>
</template>

<style scoped>
.template-list {
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: #ffffff;
  border-right: 1px solid #e4e7ed;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #e4e7ed;
}

.list-header h3 {
  margin: 0;
  font-size: 16px;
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
  margin: 8px 0;
  font-size: 14px;
}

.empty-state .hint {
  font-size: 12px;
  color: #c0c4cc;
}

.template-items {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
}

.template-card {
  margin-bottom: 12px;
}

.template-card:last-child {
  margin-bottom: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.template-name {
  font-weight: 500;
  color: #303133;
  font-size: 14px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.template-info {
  margin-bottom: 12px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #606266;
  margin-bottom: 6px;
}

.info-item:last-child {
  margin-bottom: 0;
}

.template-actions {
  display: flex;
  gap: 8px;
}

.template-actions .el-button {
  flex: 1;
}
</style>

