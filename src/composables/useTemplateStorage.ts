import type { PosterTemplate } from '../types/poster'

const STORAGE_KEY = 'poster-templates'

/**
 * 从LocalStorage获取所有模板
 */
export function getAllTemplates(): PosterTemplate[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    if (!data) return []
    return JSON.parse(data) as PosterTemplate[]
  } catch (error) {
    console.error('Failed to load templates:', error)
    return []
  }
}

/**
 * 保存模板到LocalStorage
 */
export function saveTemplate(template: PosterTemplate): boolean {
  try {
    const templates = getAllTemplates()
    
    // 检查是否已存在同ID的模板
    const existingIndex = templates.findIndex(t => t.id === template.id)
    
    if (existingIndex >= 0) {
      // 更新现有模板
      templates[existingIndex] = {
        ...template,
        updateTime: Date.now()
      }
    } else {
      // 添加新模板
      templates.push(template)
    }
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(templates))
    return true
  } catch (error) {
    console.error('Failed to save template:', error)
    return false
  }
}

/**
 * 根据ID加载指定模板
 */
export function loadTemplate(id: string): PosterTemplate | null {
  try {
    const templates = getAllTemplates()
    return templates.find(t => t.id === id) || null
  } catch (error) {
    console.error('Failed to load template:', error)
    return null
  }
}

/**
 * 删除指定模板
 */
export function deleteTemplate(id: string): boolean {
  try {
    const templates = getAllTemplates()
    const filteredTemplates = templates.filter(t => t.id !== id)
    
    if (filteredTemplates.length === templates.length) {
      // 没有找到要删除的模板
      return false
    }
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredTemplates))
    return true
  } catch (error) {
    console.error('Failed to delete template:', error)
    return false
  }
}

/**
 * 清空所有模板
 */
export function clearAllTemplates(): boolean {
  try {
    localStorage.removeItem(STORAGE_KEY)
    return true
  } catch (error) {
    console.error('Failed to clear templates:', error)
    return false
  }
}

/**
 * 导出模板为JSON文件
 */
export function exportTemplateAsJson(template: PosterTemplate): void {
  const dataStr = JSON.stringify(template, null, 2)
  const dataBlob = new Blob([dataStr], { type: 'application/json' })
  const url = URL.createObjectURL(dataBlob)
  
  const link = document.createElement('a')
  link.href = url
  link.download = `${template.name}_${template.id}.json`
  link.click()
  
  URL.revokeObjectURL(url)
}

/**
 * 从JSON文件导入模板
 */
export function importTemplateFromJson(file: File): Promise<PosterTemplate> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    
    reader.onload = (e) => {
      try {
        const result = e.target?.result
        if (typeof result === 'string') {
          const template = JSON.parse(result) as PosterTemplate
          resolve(template)
        } else {
          reject(new Error('Invalid file content'))
        }
      } catch (error) {
        reject(error)
      }
    }
    
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsText(file)
  })
}

