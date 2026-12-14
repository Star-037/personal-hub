import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import NewsNowPortal from './components/NewsNowPortal.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('NewsNowPortal', NewsNowPortal)
  }
} satisfies Theme
