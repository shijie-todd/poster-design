<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { usePosterStore } from '../../composables/usePosterStore'
import { saveTemplate, getAllTemplates } from '../../composables/useTemplateStorage'
import { ElementType } from '../../types/poster'
import type { PosterTemplate } from '../../types/poster'

const emit = defineEmits<{
  export: []
}>()

const store = usePosterStore()
const saveDialogVisible = ref(false)
const templateName = ref('')

// 添加图片元素
function addImage() {
  store.addElement({
    type: ElementType.IMAGE,
    position: { x: 100, y: 100 },
    size: { width: 200, height: 200 },
    zIndex: store.elements.value.length,
    styles: {},
    src: '',
    objectFit: 'cover'
  })
  ElMessage.success('已添加图片元素')
}

// 添加文本元素
function addText() {
  store.addElement({
    type: ElementType.TEXT,
    position: { x: 100, y: 100 },
    size: { width: 200, height: 80 },
    zIndex: store.elements.value.length,
    styles: {
      fontSize: 16,
      color: '#000000',
      fontWeight: 'normal',
      textAlign: 'left',
      lineHeight: 1.5,
      fontFamily: 'inherit'  // 默认继承全局字体
    },
    content: '请输入文本内容'
  })
  ElMessage.success('已添加文本元素')
}

// 添加表格元素
function addTable() {
  const rows = 3
  const cols = 3
  const data: string[][] = Array(rows).fill(null).map((_, i) => 
    Array(cols).fill(null).map((_, j) => `单元格 ${i + 1}-${j + 1}`)
  )
  
  store.addElement({
    type: ElementType.TABLE,
    position: { x: 100, y: 100 },
    size: { width: 300, height: 200 },
    zIndex: store.elements.value.length,
    styles: {},
    rows,
    cols,
    data,
    cellStyles: {
      fontSize: 14,
      color: '#000000',
      textAlign: 'center',
      padding: 8,
      borderColor: '#dcdfe6',
      borderWidth: 1
    }
  })
  ElMessage.success('已添加表格元素')
}

// 添加矩形元素
function addRectangle() {
  store.addElement({
    type: ElementType.RECTANGLE,
    position: { x: 100, y: 100 },
    size: { width: 200, height: 150 },
    zIndex: store.elements.value.length,
    styles: {
      backgroundColor: '#409eff',
      borderColor: 'transparent',
      borderWidth: 0,
      borderRadius: 0,
      opacity: 1
    },
    rotate: 0
  })
  ElMessage.success('已添加矩形元素')
}

// 添加图表元素
function addChart() {
  store.addElement({
    type: ElementType.CHART,
    position: { x: 100, y: 100 },
    size: { width: 400, height: 300 },
    zIndex: store.elements.value.length,
    styles: {},
    optionFunction: `function(data) {
  return {
    title: {
      text: '示例图表'
    },
    tooltip: {},
    xAxis: {
      data: data.categories || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    },
    yAxis: {},
    series: [{
      name: '销量',
      type: 'bar',
      data: data.sales || [120, 200, 150, 80, 70, 110, 130]
    }]
  }
}`
  })
  ElMessage.success('已添加图表元素')
}

// 删除选中元素
function deleteSelected() {
  if (store.selectedElementId.value) {
    store.deleteElement(store.selectedElementId.value)
    ElMessage.success('已删除元素')
  } else {
    ElMessage.warning('请先选择要删除的元素')
  }
}

// 清空画布
async function clearCanvas() {
  try {
    await ElMessageBox.confirm(
      '确定要清空画布吗？此操作不可恢复。',
      '警告',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    store.clearCanvas()
    ElMessage.success('画布已清空')
  } catch {
    // 用户取消
  }
}

// 打开保存对话框
function openSaveDialog() {
  if (store.elements.value.length === 0) {
    ElMessage.warning('画布为空，无法保存')
    return
  }
  templateName.value = `模板_${new Date().toLocaleDateString()}`
  saveDialogVisible.value = true
}

// 保存模板
function handleSaveTemplate() {
  if (!templateName.value.trim()) {
    ElMessage.warning('请输入模板名称')
    return
  }

  const { canvasConfig, elements } = store.getEditorState()
  
  const template: PosterTemplate = {
    id: `template_${Date.now()}`,
    name: templateName.value.trim(),
    canvasConfig,
    elements,
    createTime: Date.now()
  }

  if (saveTemplate(template)) {
    ElMessage.success('模板保存成功')
    saveDialogVisible.value = false
    templateName.value = ''
  } else {
    ElMessage.error('模板保存失败')
  }
}

// 导出图片
function handleExport() {
  if (store.elements.value.length === 0) {
    ElMessage.warning('画布为空，无法导出')
    return
  }
  emit('export')
}

// 撤销
function handleUndo() {
  store.undo()
}

// 重做
function handleRedo() {
  store.redo()
}
</script>

<template>
  <div class="toolbar">
    <div class="toolbar-section">
      <span class="section-title">添加元素：</span>
      <el-button-group>
        <el-button type="primary" @click="addImage">
          <el-icon><Picture /></el-icon>
          图片
        </el-button>
        <el-button type="primary" @click="addText">
          <el-icon><EditPen /></el-icon>
          文本
        </el-button>
        <el-button type="primary" @click="addTable">
          <el-icon><Grid /></el-icon>
          表格
        </el-button>
        <el-button type="primary" @click="addRectangle">
          <el-icon><Box /></el-icon>
          矩形
        </el-button>
        <el-button type="primary" @click="addChart">
          <el-icon><PieChart /></el-icon>
          图表
        </el-button>
      </el-button-group>
    </div>

    <el-divider direction="vertical" />

    <div class="toolbar-section">
      <span class="section-title">操作：</span>
      <el-button @click="deleteSelected" :disabled="!store.selectedElementId.value">
        <el-icon><Delete /></el-icon>
        删除
      </el-button>
      <el-button @click="handleUndo">
        <el-icon><RefreshLeft /></el-icon>
        撤销
      </el-button>
      <el-button @click="handleRedo">
        <el-icon><RefreshRight /></el-icon>
        重做
      </el-button>
      <el-button @click="clearCanvas" type="warning">
        <el-icon><DocumentDelete /></el-icon>
        清空
      </el-button>
    </div>

    <el-divider direction="vertical" />

    <div class="toolbar-section">
      <el-button type="success" @click="openSaveDialog">
        <el-icon><FolderAdd /></el-icon>
        保存模板
      </el-button>
      <el-button type="danger" @click="handleExport">
        <el-icon><Download /></el-icon>
        导出图片
      </el-button>
    </div>

    <!-- 保存模板对话框 -->
    <el-dialog
      v-model="saveDialogVisible"
      title="保存模板"
      width="400px"
    >
      <el-form>
        <el-form-item label="模板名称">
          <el-input
            v-model="templateName"
            placeholder="请输入模板名称"
            @keyup.enter="handleSaveTemplate"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="saveDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveTemplate">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.toolbar {
  display: flex;
  align-items: center;
  padding: 12px 20px;
  background-color: #ffffff;
  border-bottom: 1px solid #e4e7ed;
  gap: 12px;
  flex-wrap: wrap;
}

.toolbar-section {
  display: flex;
  align-items: center;
  gap: 8px;
}

.section-title {
  font-size: 14px;
  color: #606266;
  margin-right: 4px;
}

.el-divider--vertical {
  height: 24px;
}
</style>

