import { h, nextTick, onMounted, watch } from 'vue'
import DefaultTheme from 'vitepress/theme'
import { useRoute, type Theme } from 'vitepress'
import NewsNowPortal from './components/NewsNowPortal.vue'
import HomeVisitorBoard from './components/HomeVisitorBoard.vue'
import ArticleReadMeta from './components/ArticleReadMeta.vue'
import CategoryArticleList from './components/CategoryArticleList.vue'
import { recordPageVisit } from './composables/useSiteStats'
import './custom.css'

export default {
  extends: DefaultTheme,
  Layout: () => {
    return h(DefaultTheme.Layout, null, {
      'home-features-after': () => h(HomeVisitorBoard),
      'doc-before': () => h(ArticleReadMeta)
    })
  },
  enhanceApp({ app }) {
    app.component('NewsNowPortal', NewsNowPortal)
    app.component('CategoryArticleList', CategoryArticleList)
  },
  setup() {
    const route = useRoute()

    const track = () => {
      nextTick(() => {
        recordPageVisit(route.path, document.title)
      })
    }

    onMounted(() => {
      track()
    })

    watch(
      () => route.path,
      () => {
        track()
      }
    )
  }
} satisfies Theme
