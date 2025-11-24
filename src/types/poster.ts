// 元素类型枚举
export enum ElementType {
  IMAGE = 'image',
  TEXT = 'text',
  TABLE = 'table',
  RECTANGLE = 'rectangle',
  CHART = 'chart'
}

// 位置接口
export interface Position {
  x: number
  y: number
}

// 尺寸接口
export interface Size {
  width: number
  height: number
}

// 基础样式接口
export interface BaseStyles {
  backgroundColor?: string
  borderColor?: string
  borderWidth?: number
  borderRadius?: number
  opacity?: number
}

// 基础元素接口
export interface BaseElement {
  id: string
  type: ElementType
  position: Position
  size: Size
  zIndex: number
  styles: BaseStyles
}

// 图片元素接口
export interface ImageElement extends BaseElement {
  type: ElementType.IMAGE
  src: string
  alt?: string
  objectFit?: 'fill' | 'contain' | 'cover' | 'none' | 'scale-down'
  originalWidth?: number  // 图片原始宽度
  originalHeight?: number // 图片原始高度
  maintainAspectRatio?: boolean // 是否保持原始宽高比
}

// 文本样式接口
export interface TextStyles extends BaseStyles {
  fontSize?: number
  color?: string
  fontWeight?: 'normal' | 'bold' | '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900'
  textAlign?: 'left' | 'center' | 'right' | 'justify'
  lineHeight?: number
  fontFamily?: string
  textDecoration?: 'none' | 'underline' | 'line-through' | 'overline' | 'underline line-through' | 'underline overline' | 'line-through overline' | 'underline line-through overline'
}

// 文本元素接口
export interface TextElement extends BaseElement {
  type: ElementType.TEXT
  content: string
  styles: TextStyles
}

// 单元格样式接口
export interface CellStyles {
  backgroundColor?: string
  color?: string
  fontSize?: number
  textAlign?: 'left' | 'center' | 'right'
  padding?: number
  borderColor?: string
  borderWidth?: number
}

// 表格数据（二维数组）
export type TableData = string[][]

// 表格元素接口
export interface TableElement extends BaseElement {
  type: ElementType.TABLE
  rows: number
  cols: number
  data: TableData
  cellStyles: CellStyles
  rowHeights?: number[]  // 每行高度（像素），数组长度等于行数
  colWidths?: number[]   // 每列宽度（像素），数组长度等于列数
}

// 矩形元素接口
export interface RectangleElement extends BaseElement {
  type: ElementType.RECTANGLE
  rotate?: number  // 旋转角度（度）
}

// ECharts 配置类型（使用 any 以支持所有 echarts 配置选项）
export type EChartsOption = any

// 图表元素接口
export interface ChartElement extends BaseElement {
  type: ElementType.CHART
  option: EChartsOption  // ECharts 配置选项
  seriesFunction?: string  // Series 函数代码（字符串形式），接收 data 参数，返回 series 数组
}

// 联合类型：所有元素类型
export type PosterElement = ImageElement | TextElement | TableElement | RectangleElement | ChartElement

// 画布配置接口
export interface CanvasConfig {
  width: number
  height: number
  backgroundColor: string
  defaultFontFamily?: string  // 全局默认字体
}

// 海报模板接口
export interface PosterTemplate {
  id: string
  name: string
  canvasConfig: CanvasConfig
  elements: PosterElement[]
  createTime: number
  updateTime?: number
}

