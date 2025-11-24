<script setup lang="ts">
import { ref, watch } from 'vue'
import { usePosterStore } from '../../composables/usePosterStore'

const store = usePosterStore()

// 常用尺寸预设
const presets = [
  { name: '正方形', width: 800, height: 800, desc: '1:1' },
  { name: '竖版海报', width: 800, height: 1200, desc: '2:3' },
  { name: 'A4纸', width: 794, height: 1123, desc: 'A4' },
  { name: '手机屏幕', width: 750, height: 1334, desc: '9:16' },
  { name: '横版海报', width: 1200, height: 800, desc: '3:2' },
  { name: '宽屏', width: 1920, height: 1080, desc: '16:9' },
]

// 临时存储宽高值
const tempWidth = ref(store.canvasConfig.value.width)
const tempHeight = ref(store.canvasConfig.value.height)
const tempBgColor = ref(store.canvasConfig.value.backgroundColor)
const tempDefaultFontFamily = ref(store.canvasConfig.value.defaultFontFamily || 'Arial, sans-serif')

// 监听store变化，同步到临时值
watch(() => store.canvasConfig.value, (config) => {
  tempWidth.value = config.width
  tempHeight.value = config.height
  tempBgColor.value = config.backgroundColor
  tempDefaultFontFamily.value = config.defaultFontFamily || 'Arial, sans-serif'
}, { deep: true })

// 应用尺寸更改
function applySize() {
  store.updateCanvasConfig({
    width: tempWidth.value,
    height: tempHeight.value
  })
}

// 应用背景色
function applyBackgroundColor() {
  store.updateCanvasConfig({
    backgroundColor: tempBgColor.value
  })
}

// 应用全局字体
function applyDefaultFontFamily() {
  store.updateCanvasConfig({
    defaultFontFamily: tempDefaultFontFamily.value
  })
}

// 应用预设尺寸
function applyPreset(preset: typeof presets[0]) {
  tempWidth.value = preset.width
  tempHeight.value = preset.height
  applySize()
}

// 交换宽高
function swapDimensions() {
  const temp = tempWidth.value
  tempWidth.value = tempHeight.value
  tempHeight.value = temp
  applySize()
}
</script>

<template>
  <div class="canvas-settings">
    <div class="settings-header">
      <h3>画布设置</h3>
      <el-icon><Setting /></el-icon>
    </div>

    <div class="settings-content">
      <!-- 画布尺寸 -->
      <div class="setting-section">
        <div class="section-title">
          <el-icon><Crop /></el-icon>
          <span>画布尺寸</span>
        </div>
        
        <div class="dimension-controls">
          <el-input-number
            v-model="tempWidth"
            :min="200"
            :max="4000"
            :step="10"
            size="small"
            @change="applySize"
          >
            <template #prefix>宽</template>
          </el-input-number>
          
          <el-button
            size="small"
            circle
            @click="swapDimensions"
            title="交换宽高"
          >
            <el-icon><RefreshRight /></el-icon>
          </el-button>
          
          <el-input-number
            v-model="tempHeight"
            :min="200"
            :max="4000"
            :step="10"
            size="small"
            @change="applySize"
          >
            <template #prefix>高</template>
          </el-input-number>
        </div>

        <div class="dimension-info">
          {{ tempWidth }} × {{ tempHeight }} px
          <span class="ratio">
            ({{ (tempWidth / tempHeight).toFixed(2) }})
          </span>
        </div>
      </div>

      <!-- 尺寸预设 -->
      <div class="setting-section">
        <div class="section-title">
          <el-icon><Grid /></el-icon>
          <span>快速预设</span>
        </div>
        
        <div class="preset-grid">
          <el-button
            v-for="preset in presets"
            :key="preset.name"
            size="small"
            @click="applyPreset(preset)"
          >
            <div class="preset-btn">
              <span class="preset-name">{{ preset.name }}</span>
              <span class="preset-desc">{{ preset.desc }}</span>
            </div>
          </el-button>
        </div>
      </div>

      <!-- 背景颜色 -->
      <div class="setting-section">
        <div class="section-title">
          <el-icon><Brush /></el-icon>
          <span>背景颜色</span>
        </div>
        
        <div class="color-picker-wrapper">
          <el-color-picker
            v-model="tempBgColor"
            show-alpha
            @active-change="applyBackgroundColor"
          />
          <el-input
            v-model="tempBgColor"
            size="small"
            style="flex: 1"
            @blur="applyBackgroundColor"
            @keyup.enter="applyBackgroundColor"
          >
            <template #prepend>#</template>
          </el-input>
        </div>
      </div>

      <!-- 全局字体 -->
      <div class="setting-section">
        <div class="section-title">
          <el-icon><FontSize /></el-icon>
          <span>全局字体</span>
        </div>
        
        <el-select
          v-model="tempDefaultFontFamily"
          @change="applyDefaultFontFamily"
          filterable
          allow-create
          default-first-option
          placeholder="选择或输入字体"
          size="small"
          style="width: 100%"
        >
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
          文本元素可选择"继承"来使用此全局字体
        </div>
      </div>

      <!-- 画布信息 -->
      <div class="setting-section">
        <div class="section-title">
          <el-icon><InfoFilled /></el-icon>
          <span>画布信息</span>
        </div>
        
        <div class="canvas-info">
          <div class="info-row">
            <span class="info-label">元素数量：</span>
            <span class="info-value">{{ store.elements.value.length }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">导出尺寸：</span>
            <span class="info-value">{{ tempWidth * 2 }} × {{ tempHeight * 2 }} px</span>
          </div>
          <div class="info-row">
            <span class="info-label">比例：</span>
            <span class="info-value">{{ tempWidth }}:{{ tempHeight }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.canvas-settings {
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: #ffffff;
  border-bottom: 1px solid #e4e7ed;
}

.settings-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #e4e7ed;
  background-color: #fafafa;
}

.settings-header h3 {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.settings-content {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

.setting-section {
  margin-bottom: 20px;
}

.setting-section:last-child {
  margin-bottom: 0;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 500;
  color: #606266;
  margin-bottom: 12px;
}

.dimension-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.dimension-controls .el-input-number {
  flex: 1;
}

.dimension-info {
  font-size: 12px;
  color: #909399;
  text-align: center;
}

.dimension-info .ratio {
  color: #c0c4cc;
}

.preset-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.preset-grid .el-button + .el-button {
  margin-left: 0;
}

.preset-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.preset-name {
  font-size: 12px;
}

.preset-desc {
  font-size: 10px;
  color: #909399;
}

.color-picker-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
}

.canvas-info {
  background-color: #f5f7fa;
  padding: 12px;
  border-radius: 6px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  padding: 4px 0;
}

.info-label {
  color: #606266;
}

.info-value {
  color: #303133;
  font-weight: 500;
}

/* 滚动条样式 */
.settings-content::-webkit-scrollbar {
  width: 6px;
}

.settings-content::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.settings-content::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.settings-content::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>

