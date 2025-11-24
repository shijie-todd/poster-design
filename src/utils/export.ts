import { snapdom } from '@zumer/snapdom'

/**
 * 将画布导出为PNG图片
 * @param element 要导出的DOM元素
 * @param filename 文件名（不含扩展名）
 */
export async function exportPosterAsImage(
  element: HTMLElement,
  filename: string = 'poster'
): Promise<void> {
  try {
    // 使用snapdom将DOM转换为PNG
    const blob = await snapdom.toBlob(element, {
      // 设置导出质量
      scale: 2, // 2倍分辨率，提高清晰度
      // 可以添加其他选项,
      type: 'png'
    })

    // 创建下载链接
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${filename}_${Date.now()}.png`
    
    // 触发下载
    document.body.appendChild(link)
    link.click()
    
    // 清理
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  } catch (error) {
    console.error('导出图片失败:', error)
    throw error
  }
}

/**
 * 将画布导出为JPEG图片
 * @param element 要导出的DOM元素
 * @param filename 文件名（不含扩展名）
 * @param quality 图片质量 (0-1)
 */
export async function exportPosterAsJpeg(
  element: HTMLElement,
  filename: string = 'poster',
  quality: number = 0.9
): Promise<void> {
  try {
    // 先导出为PNG blob
    const pngBlob = await snapdom.toBlob(element, {
      scale: 2,
      type: 'png'
    })

    // 将PNG转换为JPEG
    const jpegBlob = await convertToJpeg(pngBlob, quality)

    // 创建下载链接
    const url = URL.createObjectURL(jpegBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${filename}_${Date.now()}.jpg`
    
    // 触发下载
    document.body.appendChild(link)
    link.click()
    
    // 清理
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  } catch (error) {
    console.error('导出JPEG图片失败:', error)
    throw error
  }
}

/**
 * 将PNG Blob转换为JPEG Blob
 */
async function convertToJpeg(blob: Blob, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = img.width
      canvas.height = img.height
      
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        reject(new Error('无法获取canvas context'))
        return
      }
      
      // 填充白色背景（JPEG不支持透明）
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      
      // 绘制图片
      ctx.drawImage(img, 0, 0)
      
      // 转换为JPEG blob
      canvas.toBlob(
        (jpegBlob) => {
          if (jpegBlob) {
            resolve(jpegBlob)
          } else {
            reject(new Error('转换失败'))
          }
        },
        'image/jpeg',
        quality
      )
    }
    
    img.onerror = () => reject(new Error('图片加载失败'))
    img.src = URL.createObjectURL(blob)
  })
}

/**
 * 获取画布的Base64数据
 * @param element 要导出的DOM元素
 */
export async function getCanvasDataUrl(element: HTMLElement): Promise<string> {
  try {
    const blob = await snapdom.toBlob(element, {
      scale: 2,
      type: 'png'
    })
    
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result)
        } else {
          reject(new Error('转换失败'))
        }
      }
      reader.onerror = () => reject(new Error('读取失败'))
      reader.readAsDataURL(blob)
    })
  } catch (error) {
    console.error('获取DataURL失败:', error)
    throw error
  }
}

