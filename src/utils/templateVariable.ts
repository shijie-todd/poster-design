/**
 * 模板变量替换工具
 * 将字符串中的 $[key] 替换为 data[key] 的值
 */

/**
 * 替换模板变量
 * @param text 原始文本，可能包含 $[key] 形式的变量
 * @param data 数据对象
 * @returns 替换后的文本
 */
export function replaceTemplateVariables(text: string, data: Record<string, any> = {}): string {
  if (!text) return text
  
  // 匹配 $[key] 形式的变量
  return text.replace(/\$\[([^\]]+)\]/g, (match, key) => {
    const value = data[key]
    // 如果找到对应的值，则替换；否则保留原始格式
    return value !== undefined && value !== null ? String(value) : match
  })
}

