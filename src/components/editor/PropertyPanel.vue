<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { usePosterStore } from '../../composables/usePosterStore'
import { ElementType } from '../../types/poster'
import type { ImageElement, TextElement, TableElement, ChartElement } from '../../types/poster'

const store = usePosterStore()
const fileInputRef = ref<HTMLInputElement | null>(null)

// 当前选中的元素
const selectedElement = computed(() => store.selectedElement.value)

// 判断元素类型
const isImageElement = computed(() => 
  selectedElement.value?.type === ElementType.IMAGE
)
const isTextElement = computed(() => 
  selectedElement.value?.type === ElementType.TEXT
)
const isTableElement = computed(() => 
  selectedElement.value?.type === ElementType.TABLE
)
const isRectangleElement = computed(() => 
  selectedElement.value?.type === ElementType.RECTANGLE
)
const isChartElement = computed(() => 
  selectedElement.value?.type === ElementType.CHART
)

// 更新元素属性
function updateProperty(property: string, value: any) {
  if (selectedElement.value) {
    if (property.includes('.')) {
      // 嵌套属性 (如 styles.fontSize)
      const [parent, child] = property.split('.')
      store.updateElement(selectedElement.value.id, {
        [parent]: {
          ...(selectedElement.value as any)[parent],
          [child]: value
        }
      })
    } else {
      store.updateElement(selectedElement.value.id, { [property]: value })
    }
  }
}

// 处理图片上传
function handleImageUpload() {
  fileInputRef.value?.click()
}

function handleFileChange(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  
  if (file) {
    if (!file.type.startsWith('image/')) {
      ElMessage.error('请选择图片文件')
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      const base64 = e.target?.result as string
      const img = new Image()
      img.onload = () => {
        const element = selectedElement.value as ImageElement
        if (element) {
          // 更新图片源和原始尺寸
          store.updateElement(element.id, {
            src: base64,
            originalWidth: img.naturalWidth,
            originalHeight: img.naturalHeight
          } as any)
          
          // 如果启用了保持宽高比，自动调整尺寸
          if (element.maintainAspectRatio && element.originalWidth && element.originalHeight) {
            const aspectRatio = element.originalWidth / element.originalHeight
            const currentWidth = element.size.width
            const newHeight = Math.round(currentWidth / aspectRatio)
            store.updateElement(element.id, {
              size: { ...element.size, height: newHeight }
            })
          }
          
          ElMessage.success('图片上传成功')
        }
      }
      img.onerror = () => {
        ElMessage.error('图片加载失败')
      }
      img.src = base64
    }
    reader.onerror = () => {
      ElMessage.error('图片上传失败')
    }
    reader.readAsDataURL(file)
  }
  
  // 重置input，允许重复选择同一文件
  target.value = ''
}

// 表格操作
function addTableRow() {
  if (selectedElement.value && selectedElement.value.type === ElementType.TABLE) {
    const element = selectedElement.value as TableElement
    const newData = [...element.data, Array(element.cols).fill('')]
    const newRowHeights = element.rowHeights ? [...element.rowHeights, undefined] : []
    store.updateElement(element.id, {
      rows: element.rows + 1,
      data: newData,
      rowHeights: newRowHeights
    } as any)
    ElMessage.success('已添加行')
  }
}

function addTableColumn() {
  if (selectedElement.value && selectedElement.value.type === ElementType.TABLE) {
    const element = selectedElement.value as TableElement
    const newData = element.data.map(row => [...row, ''])
    const newColWidths = element.colWidths ? [...element.colWidths, undefined] : []
    store.updateElement(element.id, {
      cols: element.cols + 1,
      data: newData,
      colWidths: newColWidths
    } as any)
    ElMessage.success('已添加列')
  }
}

function deleteTableRow() {
  if (selectedElement.value && selectedElement.value.type === ElementType.TABLE) {
    const element = selectedElement.value as TableElement
    if (element.rows <= 1) {
      ElMessage.warning('至少保留一行')
      return
    }
    const newData = element.data.slice(0, -1)
    const newRowHeights = element.rowHeights ? element.rowHeights.slice(0, -1) : []
    store.updateElement(element.id, {
      rows: element.rows - 1,
      data: newData,
      rowHeights: newRowHeights
    } as any)
    ElMessage.success('已删除行')
  }
}

function deleteTableColumn() {
  if (selectedElement.value && selectedElement.value.type === ElementType.TABLE) {
    const element = selectedElement.value as TableElement
    if (element.cols <= 1) {
      ElMessage.warning('至少保留一列')
      return
    }
    const newData = element.data.map(row => row.slice(0, -1))
    const newColWidths = element.colWidths ? element.colWidths.slice(0, -1) : []
    store.updateElement(element.id, {
      cols: element.cols - 1,
      data: newData,
      colWidths: newColWidths
    } as any)
    ElMessage.success('已删除列')
  }
}

// 更新单行高度
function updateRowHeight(rowIndex: number, height: number | undefined) {
  if (selectedElement.value && selectedElement.value.type === ElementType.TABLE) {
    const element = selectedElement.value as TableElement
    const newRowHeights = element.rowHeights ? [...element.rowHeights] : Array(element.rows).fill(undefined)
    newRowHeights[rowIndex] = height
    store.updateElement(element.id, {
      rowHeights: newRowHeights
    } as any)
  }
}

// 更新单列宽度
function updateColWidth(colIndex: number, width: number | undefined) {
  if (selectedElement.value && selectedElement.value.type === ElementType.TABLE) {
    const element = selectedElement.value as TableElement
    const newColWidths = element.colWidths ? [...element.colWidths] : Array(element.cols).fill(undefined)
    newColWidths[colIndex] = width
    store.updateElement(element.id, {
      colWidths: newColWidths
    } as any)
  }
}

// 复制元素
function duplicateElement() {
  if (selectedElement.value) {
    store.duplicateElement(selectedElement.value.id)
    ElMessage.success('元素已复制')
  }
}

// 处理保持宽高比
function handleMaintainAspectRatio(value: boolean) {
  if (selectedElement.value && selectedElement.value.type === ElementType.IMAGE) {
    const element = selectedElement.value as ImageElement
    store.updateElement(element.id, {
      maintainAspectRatio: value
    } as any)
    
    // 如果启用保持宽高比，且已有原始尺寸，则调整高度
    if (value && element.originalWidth && element.originalHeight) {
      const aspectRatio = element.originalWidth / element.originalHeight
      const currentWidth = element.size.width
      const newHeight = Math.round(currentWidth / aspectRatio)
      store.updateElement(element.id, {
        size: { ...element.size, height: newHeight }
      })
    }
  }
}

// 处理宽度变化（如果保持宽高比，自动调整高度）
function handleWidthChange(value: number) {
  if (selectedElement.value && selectedElement.value.type === ElementType.IMAGE) {
    const element = selectedElement.value as ImageElement
    updateProperty('size', { ...element.size, width: value })
    
    // 如果保持宽高比，自动调整高度
    if (element.maintainAspectRatio && element.originalWidth && element.originalHeight) {
      const aspectRatio = element.originalWidth / element.originalHeight
      const newHeight = Math.round(value / aspectRatio)
      store.updateElement(element.id, {
        size: { ...element.size, width: value, height: newHeight }
      })
    }
  } else {
    updateProperty('size', { ...selectedElement.value!.size, width: value })
  }
}

// 处理高度变化（如果保持宽高比，自动调整宽度）
function handleHeightChange(value: number) {
  if (selectedElement.value && selectedElement.value.type === ElementType.IMAGE) {
    const element = selectedElement.value as ImageElement
    updateProperty('size', { ...element.size, height: value })
    
    // 如果保持宽高比，自动调整宽度
    if (element.maintainAspectRatio && element.originalWidth && element.originalHeight) {
      const aspectRatio = element.originalWidth / element.originalHeight
      const newWidth = Math.round(value * aspectRatio)
      store.updateElement(element.id, {
        size: { ...element.size, width: newWidth, height: value }
      })
    }
  } else {
    updateProperty('size', { ...selectedElement.value!.size, height: value })
  }
}

// 处理图表配置输入
function handleChartOptionInput(value: string) {
  if (!selectedElement.value || selectedElement.value.type !== ElementType.CHART) {
    return
  }

  try {
    // 尝试解析 JSON
    const option = JSON.parse(value)
    // 更新配置
    store.updateElement(selectedElement.value.id, {
      option
    } as any)
  } catch (error) {
    // JSON 格式错误时不更新，但也不显示错误（允许用户继续编辑）
    // 只在失去焦点时验证
  }
}

// 处理 Series 函数输入
function handleSeriesFunctionInput(value: string) {
  if (!selectedElement.value || selectedElement.value.type !== ElementType.CHART) {
    return
  }

  // 直接更新函数代码字符串
  store.updateElement(selectedElement.value.id, {
    seriesFunction: value
  } as any)
}

// 检查文本装饰是否启用
function isTextDecorationEnabled(type: 'underline' | 'line-through' | 'overline', element: TextElement): boolean {
  const decoration = element.styles.textDecoration || 'none'
  return decoration.includes(type)
}

// 处理文本装饰变化
function handleTextDecorationChange(
  type: 'underline' | 'line-through' | 'overline',
  enabled: boolean,
  element: TextElement
) {
  const current = element.styles.textDecoration || 'none'
  const decorations = current === 'none' ? [] : current.split(' ')
  
  if (enabled) {
    // 添加装饰
    if (!decorations.includes(type)) {
      decorations.push(type)
    }
  } else {
    // 移除装饰
    const index = decorations.indexOf(type)
    if (index > -1) {
      decorations.splice(index, 1)
    }
  }
  
  // 组合新的装饰值
  const newDecoration = decorations.length === 0 ? 'none' : decorations.join(' ')
  updateProperty('styles.textDecoration', newDecoration)
}
</script>

<template>
  <div class="property-panel">
    <div v-if="!selectedElement" class="no-selection">
      <el-icon :size="48"><InfoFilled /></el-icon>
      <p>请选择一个元素进行编辑</p>
    </div>

    <div v-else class="property-form">
      <h3>{{ selectedElement.type === ElementType.IMAGE ? '图片' : selectedElement.type === ElementType.TEXT ? '文本' : selectedElement.type === ElementType.TABLE ? '表格' : selectedElement.type === ElementType.CHART ? '图表' : '矩形' }}属性</h3>
      
      <!-- 通用属性 -->
      <el-divider content-position="left">位置与尺寸</el-divider>
      
      <el-form label-width="60px" size="small">
        <el-form-item label="X 坐标">
          <el-input-number
            :model-value="selectedElement.position.x"
            @change="(val) => updateProperty('position', { ...selectedElement.position, x: val })"
            :step="1"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="Y 坐标">
          <el-input-number
            :model-value="selectedElement.position.y"
            @change="(val) => updateProperty('position', { ...selectedElement.position, y: val })"
            :step="1"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="宽度">
          <el-input-number
            :model-value="selectedElement.size.width"
            @change="handleWidthChange"
            :min="isRectangleElement ? 1 : 20"
            :step="1"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="高度">
          <el-input-number
            :model-value="selectedElement.size.height"
            @change="handleHeightChange"
            :min="isRectangleElement ? 1 : 20"
            :step="1"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="层级">
          <el-input-number
            :model-value="selectedElement.zIndex"
            @change="(val) => updateProperty('zIndex', val)"
            :min="0"
            :step="1"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" size="small" @click="duplicateElement" style="width: 100%">
            <el-icon><CopyDocument /></el-icon>
            复制元素
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 图片特有属性 -->
      <template v-if="isImageElement">
        <el-divider content-position="left">图片设置</el-divider>
        <el-form label-width="80px" size="small">
          <el-form-item label="图片">
            <el-button @click="handleImageUpload" style="width: 100%">
              <el-icon><Upload /></el-icon>
              上传图片
            </el-button>
            <input
              ref="fileInputRef"
              type="file"
              accept="image/*"
              style="display: none"
              @change="handleFileChange"
            />
          </el-form-item>
          
          <el-form-item label="填充方式">
            <el-select
              :model-value="(selectedElement as ImageElement).objectFit || 'cover'"
              @change="(val) => updateProperty('objectFit', val)"
              style="width: 100%"
            >
              <el-option label="覆盖" value="cover" />
              <el-option label="包含" value="contain" />
              <el-option label="填充" value="fill" />
              <el-option label="原始" value="none" />
            </el-select>
          </el-form-item>
          
          <el-form-item label="保持宽高比">
            <el-switch
              :model-value="(selectedElement as ImageElement).maintainAspectRatio || false"
              @change="handleMaintainAspectRatio"
            />
            <span style="margin-left: 8px; font-size: 12px; color: #909399;">
              {{ (selectedElement as ImageElement).originalWidth && (selectedElement as ImageElement).originalHeight 
                ? `${(selectedElement as ImageElement).originalWidth} × ${(selectedElement as ImageElement).originalHeight}` 
                : '上传图片后显示原始尺寸' }}
            </span>
          </el-form-item>
        </el-form>
      </template>

      <!-- 文本特有属性 -->
      <template v-if="isTextElement">
        <el-divider content-position="left">文本设置</el-divider>
        <el-form label-width="80px" size="small">
          <el-form-item label="字体">
            <el-select
              :model-value="(selectedElement as TextElement).styles.fontFamily || 'inherit'"
              @change="(val) => updateProperty('styles.fontFamily', val)"
              style="width: 100%"
              filterable
              allow-create
              default-first-option
              placeholder="选择或输入字体"
            >
              <el-option label="继承（使用全局字体）" value="inherit">
                <span style="color: #409eff;">
                  <el-icon><Connection /></el-icon>
                  继承（使用全局字体）
                </span>
              </el-option>
              <el-option label="系统默认" value="Arial, sans-serif" />
              <el-option label="微软雅黑" value="'Microsoft YaHei', sans-serif" />
              <el-option label="宋体" value="SimSun, serif" />
              <el-option label="黑体" value="SimHei, sans-serif" />
              <el-option label="楷体" value="KaiTi, serif" />
              <el-option label="Arial" value="Arial, sans-serif" />
              <el-option label="Times New Roman" value="'Times New Roman', serif" />
              <el-option label="Courier New" value="'Courier New', monospace" />
              <el-option label="Georgia" value="Georgia, serif" />
              <el-option label="Verdana" value="Verdana, sans-serif" />
              <el-option label="思源黑体" value="'Source Han Sans CN', sans-serif" />
              <el-option label="思源宋体" value="'Source Han Serif CN', serif" />
            </el-select>
            <div style="margin-top: 4px; font-size: 12px; color: #909399;">
              <span v-if="(selectedElement as TextElement).styles.fontFamily === 'inherit' || !(selectedElement as TextElement).styles.fontFamily">
                当前使用全局字体：<strong>{{ store.canvasConfig.value.defaultFontFamily || 'Arial, sans-serif' }}</strong>
              </span>
              <span v-else>
                可直接输入字体名称，如：Roboto、Open Sans 等
              </span>
            </div>
          </el-form-item>
          
          <el-form-item label="字体大小">
            <el-input-number
              :model-value="(selectedElement as TextElement).styles.fontSize"
              @change="(val) => updateProperty('styles.fontSize', val)"
              :min="8"
              :max="200"
              style="width: 100%"
            />
          </el-form-item>
          
          <el-form-item label="颜色">
            <el-color-picker
              :model-value="(selectedElement as TextElement).styles.color"
              @active-change="(val) => updateProperty('styles.color', val)"
              show-alpha
            />
          </el-form-item>
          
          <el-form-item label="字重">
            <el-select
              :model-value="(selectedElement as TextElement).styles.fontWeight"
              @change="(val) => updateProperty('styles.fontWeight', val)"
              style="width: 100%"
            >
              <el-option label="正常" value="normal" />
              <el-option label="粗体" value="bold" />
              <el-option label="400" value="400" />
              <el-option label="500" value="500" />
              <el-option label="600" value="600" />
              <el-option label="700" value="700" />
            </el-select>
          </el-form-item>
          
          <el-form-item label="文本装饰">
            <div style="display: flex; gap: 16px;">
              <el-checkbox
                :model-value="isTextDecorationEnabled('underline', selectedElement as TextElement)"
                @change="(val) => handleTextDecorationChange('underline', val, selectedElement as TextElement)"
              >
                下划线
              </el-checkbox>
              <el-checkbox
                :model-value="isTextDecorationEnabled('line-through', selectedElement as TextElement)"
                @change="(val) => handleTextDecorationChange('line-through', val, selectedElement as TextElement)"
              >
                删除线
              </el-checkbox>
              <el-checkbox
                :model-value="isTextDecorationEnabled('overline', selectedElement as TextElement)"
                @change="(val) => handleTextDecorationChange('overline', val, selectedElement as TextElement)"
              >
                上划线
              </el-checkbox>
            </div>
          </el-form-item>
          
          <el-form-item label="对齐">
            <el-radio-group
              :model-value="(selectedElement as TextElement).styles.textAlign"
              @change="(val) => updateProperty('styles.textAlign', val)"
              size="small"
            >
              <el-radio-button label="left">左</el-radio-button>
              <el-radio-button label="center">中</el-radio-button>
              <el-radio-button label="right">右</el-radio-button>
            </el-radio-group>
          </el-form-item>
          
          <el-form-item label="行高">
            <el-input-number
              :model-value="(selectedElement as TextElement).styles.lineHeight"
              @change="(val) => updateProperty('styles.lineHeight', val)"
              :min="1"
              :max="3"
              :step="0.1"
              style="width: 100%"
            />
          </el-form-item>
        </el-form>
      </template>

      <!-- 表格特有属性 -->
      <template v-if="isTableElement">
        <el-divider content-position="left">表格设置</el-divider>
        <el-form label-width="80px" size="small">
          <el-form-item label="行列操作">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
              <el-button size="small" @click="addTableRow">
                <el-icon><Plus /></el-icon>
                添加行
              </el-button>
              <el-button size="small" @click="deleteTableRow">
                <el-icon><Minus /></el-icon>
                删除行
              </el-button>
              <el-button size="small" @click="addTableColumn">
                <el-icon><Plus /></el-icon>
                添加列
              </el-button>
              <el-button size="small" @click="deleteTableColumn">
                <el-icon><Minus /></el-icon>
                删除列
              </el-button>
            </div>
          </el-form-item>
          
          <el-form-item label="行高设置">
            <div style="max-height: 200px; overflow-y: auto; border: 1px solid #dcdfe6; border-radius: 4px; padding: 8px;">
              <div
                v-for="(_, rowIndex) in (selectedElement as TableElement).rows"
                :key="rowIndex"
                style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;"
              >
                <span style="min-width: 60px; font-size: 12px; color: #606266;">第{{ rowIndex + 1 }}行:</span>
                <el-input-number
                  :model-value="(selectedElement as TableElement).rowHeights?.[rowIndex]"
                  @change="(val) => updateRowHeight(rowIndex, val)"
                  :min="0"
                  :max="100"
                  :step="1"
                  :precision="0"
                  style="flex: 1"
                  placeholder="自动"
                />
                <span style="font-size: 12px; color: #909399;">%</span>
              </div>
            </div>
            <div style="margin-top: 4px; font-size: 12px; color: #909399;">
              为每行单独设置高度（占表格总高度的百分比），留空则自动适应
            </div>
          </el-form-item>
          
          <el-form-item label="列宽设置">
            <div style="max-height: 200px; overflow-y: auto; border: 1px solid #dcdfe6; border-radius: 4px; padding: 8px;">
              <div
                v-for="(_, colIndex) in (selectedElement as TableElement).cols"
                :key="colIndex"
                style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;"
              >
                <span style="min-width: 60px; font-size: 12px; color: #606266;">第{{ colIndex + 1 }}列:</span>
                <el-input-number
                  :model-value="(selectedElement as TableElement).colWidths?.[colIndex]"
                  @change="(val) => updateColWidth(colIndex, val)"
                  :min="0"
                  :max="100"
                  :step="1"
                  :precision="0"
                  style="flex: 1"
                  placeholder="自动"
                />
                <span style="font-size: 12px; color: #909399;">%</span>
              </div>
            </div>
            <div style="margin-top: 4px; font-size: 12px; color: #909399;">
              为每列单独设置宽度（占表格总宽度的百分比），留空则自动适应
            </div>
          </el-form-item>
          
          <el-form-item label="字体大小">
            <el-input-number
              :model-value="(selectedElement as TableElement).cellStyles.fontSize"
              @change="(val) => updateProperty('cellStyles', { ...(selectedElement as TableElement).cellStyles, fontSize: val })"
              :min="8"
              :max="100"
              style="width: 100%"
            />
          </el-form-item>
          
          <el-form-item label="文字颜色">
            <el-color-picker
              :model-value="(selectedElement as TableElement).cellStyles.color"
              @active-change="(val) => updateProperty('cellStyles', { ...(selectedElement as TableElement).cellStyles, color: val })"
            />
          </el-form-item>
          
          <el-form-item label="背景颜色">
            <el-color-picker
              :model-value="(selectedElement as TableElement).cellStyles.backgroundColor"
              @active-change="(val) => updateProperty('cellStyles', { ...(selectedElement as TableElement).cellStyles, backgroundColor: val })"
              show-alpha
            />
          </el-form-item>
          
          <el-form-item label="对齐">
            <el-radio-group
              :model-value="(selectedElement as TableElement).cellStyles.textAlign"
              @change="(val) => updateProperty('cellStyles', { ...(selectedElement as TableElement).cellStyles, textAlign: val })"
              size="small"
            >
              <el-radio-button label="left">左</el-radio-button>
              <el-radio-button label="center">中</el-radio-button>
              <el-radio-button label="right">右</el-radio-button>
            </el-radio-group>
          </el-form-item>
          
          <el-form-item label="边框宽度">
            <el-input-number
              :model-value="(selectedElement as TableElement).cellStyles.borderWidth"
              @change="(val) => updateProperty('cellStyles', { ...(selectedElement as TableElement).cellStyles, borderWidth: val })"
              :min="0"
              :max="10"
              style="width: 100%"
            />
          </el-form-item>
          
          <el-form-item label="边框颜色">
            <el-color-picker
              :model-value="(selectedElement as TableElement).cellStyles.borderColor"
              @active-change="(val) => updateProperty('cellStyles', { ...(selectedElement as TableElement).cellStyles, borderColor: val })"
            />
          </el-form-item>
        </el-form>
      </template>

      <!-- 矩形特有属性 -->
      <template v-if="isRectangleElement">
        <el-divider content-position="left">矩形设置</el-divider>
        <el-form label-width="80px" size="small">
          <el-form-item label="旋转角度">
            <el-input-number
              :model-value="(selectedElement as any).rotate || 0"
              @change="(val: number) => updateProperty('rotate', val)"
              :min="-360"
              :max="360"
              :step="1"
              style="width: 100%"
            />
            <div style="margin-top: 4px; font-size: 12px; color: #909399;">
              旋转角度（度），范围：-360 到 360
            </div>
          </el-form-item>
          <el-form-item label="说明">
            <div style="font-size: 12px; color: #909399; line-height: 1.5;">
              矩形元素的宽高可以在上方的"位置与尺寸"中设置。
            </div>
          </el-form-item>
        </el-form>
      </template>

      <!-- 图表特有属性 -->
      <template v-if="isChartElement">
        <el-divider content-position="left">图表设置</el-divider>
        <el-form label-width="80px" size="small">
          <el-form-item label="ECharts 配置">
            <el-input
              :model-value="JSON.stringify((selectedElement as ChartElement).option || {}, null, 2)"
              @input="handleChartOptionInput"
              type="textarea"
              :rows="15"
              placeholder="请输入 ECharts 配置（JSON 格式）"
              style="font-family: 'Courier New', monospace; font-size: 12px;"
            />
            <div style="margin-top: 4px; font-size: 12px; color: #909399; line-height: 1.5;">
              <p>支持所有 ECharts 配置选项，请参考 <a href="https://echarts.apache.org/zh/option.html" target="_blank" style="color: #409eff;">ECharts 官方文档</a></p>
              <p style="margin-top: 4px;">示例配置：</p>
              <pre style="background: #f5f7fa; padding: 8px; border-radius: 4px; font-size: 11px; overflow-x: auto; margin-top: 4px;">{
  "title": { "text": "示例图表" },
  "xAxis": { "data": ["Mon", "Tue", "Wed"] },
  "yAxis": {},
  "series": [{
    "type": "bar",
    "data": [120, 200, 150]
  }]
}</pre>
            </div>
          </el-form-item>
          
          <el-form-item label="Series 函数">
            <el-input
              :model-value="(selectedElement as ChartElement).seriesFunction || ''"
              @input="handleSeriesFunctionInput"
              type="textarea"
              :rows="12"
              placeholder="请输入函数代码，函数接收 data 参数，返回 series 数组"
              style="font-family: 'Courier New', monospace; font-size: 12px;"
            />
            <div style="margin-top: 4px; font-size: 12px; color: #909399; line-height: 1.5;">
              <p>输入一个函数代码，函数接收 <code>data</code> 参数（来自 PosterEditor 的 props.data），返回 ECharts series 数组。</p>
              <p style="margin-top: 4px;">示例代码：</p>
              <pre style="background: #f5f7fa; padding: 8px; border-radius: 4px; font-size: 11px; overflow-x: auto; margin-top: 4px;">function(data) {
  return [{
    name: '销量',
    type: 'bar',
    data: data.sales || [120, 200, 150, 80, 70, 110, 130]
  }, {
    name: '利润',
    type: 'line',
    data: data.profit || [20, 30, 25, 15, 12, 18, 22]
  }]
}</pre>
              <p style="margin-top: 8px; color: #e6a23c;">
                <el-icon><Warning /></el-icon>
                注意：如果同时配置了 ECharts 配置中的 series 和此函数，函数返回的 series 会覆盖配置中的 series。
              </p>
            </div>
          </el-form-item>
        </el-form>
      </template>

      <!-- 通用样式 -->
      <el-divider content-position="left">样式</el-divider>
      <el-form label-width="80px" size="small">
        <el-form-item label="背景颜色">
          <el-color-picker
            :model-value="selectedElement.styles.backgroundColor"
            @active-change="(val) => updateProperty('styles.backgroundColor', val)"
            show-alpha
          />
        </el-form-item>
        
        <el-form-item label="边框颜色">
          <el-color-picker
            :model-value="selectedElement.styles.borderColor"
            @active-change="(val) => updateProperty('styles.borderColor', val)"
          />
        </el-form-item>
        
        <el-form-item label="边框宽度">
          <el-input-number
            :model-value="selectedElement.styles.borderWidth"
            @change="(val) => updateProperty('styles.borderWidth', val)"
            :min="0"
            :max="20"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="圆角">
          <el-input-number
            :model-value="selectedElement.styles.borderRadius"
            @change="(val) => updateProperty('styles.borderRadius', val)"
            :min="0"
            :max="100"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="不透明度">
          <el-slider
            :model-value="selectedElement.styles.opacity || 1"
            @change="(val) => updateProperty('styles.opacity', val)"
            :min="0"
            :max="1"
            :step="0.01"
            show-input
          />
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<style scoped>
.property-panel {
  height: 100%;
  overflow-y: auto;
  background-color: #ffffff;
  border-left: 1px solid #e4e7ed;
}

.no-selection {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #909399;
  padding: 20px;
  text-align: center;
}

.no-selection p {
  margin-top: 16px;
  font-size: 14px;
}

.property-form {
  padding: 20px;
}

.property-form h3 {
  margin: 0 0 16px 0;
  font-size: 16px;
  color: #303133;
}

.el-divider {
  margin: 16px 0;
}
</style>

