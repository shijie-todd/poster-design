<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick, computed } from 'vue'
import * as echarts from 'echarts'
import type { ChartElement } from '../../types/poster'

interface Props {
  element: ChartElement
  data?: Record<string, any>
}

const props = withDefaults(defineProps<Props>(), {
  data: () => ({})
})

const chartContainerRef = ref<HTMLDivElement | null>(null)
let chartInstance: echarts.ECharts | null = null

// 执行 series 函数
function executeSeriesFunction(): any[] | null {
  if (!props.element.seriesFunction || !props.element.seriesFunction.trim()) {
    return null
  }

  try {
    const code = props.element.seriesFunction.trim()
    
    // 使用 Function 构造函数执行函数代码
    // 用户输入的代码应该是一个完整的函数，例如：
    // function(data) { return [...] }
    // 或 (data) => { return [...] }
    const func = new Function('data', `
      return (${code})(data);
    `) as (data: Record<string, any>) => any
    
    const result = func(props.data)
    
    // 确保返回的是数组
    if (Array.isArray(result)) {
      return result
    } else {
      console.warn('Series 函数应返回数组，但返回了:', result)
      return null
    }
  } catch (error) {
    console.error('执行 Series 函数时出错:', error)
    return null
  }
}

// 合并 option 和 series
const mergedOption = computed(() => {
  const option = props.element.option ? { ...props.element.option } : {}
  
  // 如果存在 seriesFunction，执行它并合并到 option
  const seriesFromFunction = executeSeriesFunction()
  if (seriesFromFunction) {
    option.series = seriesFromFunction
  }
  
  return option
})

// 初始化图表
function initChart() {
  if (!chartContainerRef.value) return

  // 如果已存在实例，先销毁
  if (chartInstance) {
    chartInstance.dispose()
  }

  // 创建新的图表实例
  chartInstance = echarts.init(chartContainerRef.value)

  // 设置配置
  if (mergedOption.value && Object.keys(mergedOption.value).length > 0) {
    chartInstance.setOption(mergedOption.value, true)
  }
}

// 更新图表配置
function updateChart() {
  if (chartInstance && mergedOption.value && Object.keys(mergedOption.value).length > 0) {
    chartInstance.setOption(mergedOption.value, true)
  }
}

// 调整图表大小
function resizeChart() {
  if (chartInstance) {
    chartInstance.resize()
  }
}

// 监听配置变化
watch(() => props.element.option, () => {
  updateChart()
}, { deep: true })

// 监听 seriesFunction 变化
watch(() => props.element.seriesFunction, () => {
  updateChart()
})

// 监听 data 变化（series 函数可能依赖 data）
watch(() => props.data, () => {
  updateChart()
}, { deep: true })

// 监听尺寸变化
watch(() => [props.element.size.width, props.element.size.height], () => {
  nextTick(() => {
    resizeChart()
  })
})

onMounted(() => {
  nextTick(() => {
    initChart()
  })
})

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = null
  }
})
</script>

<template>
  <div class="chart-element">
    <div
      ref="chartContainerRef"
      class="chart-container"
    ></div>
    <div v-if="!mergedOption || Object.keys(mergedOption).length === 0" class="chart-placeholder">
      <el-icon :size="32"><PieChart /></el-icon>
      <p>图表</p>
      <p style="font-size: 12px; margin-top: 4px;">请在右侧属性面板配置图表</p>
    </div>
  </div>
</template>

<style scoped>
.chart-element {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
}

.chart-container {
  width: 100%;
  height: 100%;
}

.chart-placeholder {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: #f5f7fa;
  color: #909399;
}

.chart-placeholder p {
  margin: 8px 0 0 0;
  font-size: 14px;
}
</style>

