import { createApp } from 'vue'
import './style.css'
import App from './App.vue'

// 导入 Element Plus 样式
import 'element-plus/dist/index.css'

// 导入所有需要的图标
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

const app = createApp(App)

// 全局注册所有图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

app.mount('#app')
