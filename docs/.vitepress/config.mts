import { defineConfig } from 'vitepress'
import articles from './articles.json' with { type: 'json' }

export default defineConfig({
  lang: 'zh-CN',
  title: 'Personal Hub',
  description: '个人知识库与资讯门户：拥抱AI、English-Inquisitor、杂七杂八、NewsNow 实时热榜',
  lastUpdated: false,
  cleanUrls: true,

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' }],
    ['meta', { name: 'theme-color', content: '#3b82f6' }]
  ],

  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'Personal Hub',

    nav: [
      { text: '首页', link: '/' },
      { text: '拥抱AI', link: '/ai/', activeMatch: '/ai/' },
      { text: 'English-Inquisitor', link: '/english/', activeMatch: '/english/' },
      { text: '杂七杂八', link: '/misc/', activeMatch: '/misc/' },
      { text: '实时热榜', link: '/newsnow/', activeMatch: '/newsnow/' },
      { text: '氛围音乐', link: '/music/', activeMatch: '/music/' }
    ],

    sidebar: {
      '/ai/': [
        {
          text: '拥抱AI',
          items: [
            { text: '专栏导览', link: '/ai/' },
            ...articles.ai.map(({ text, link }) => ({ text, link }))
          ]
        }
      ],
      '/english/': [
        {
          text: 'English-Inquisitor',
          items: [
            { text: '专栏导览', link: '/english/' },
            ...articles.english.map(({ text, link }) => ({ text, link }))
          ]
        }
      ],
      '/misc/': [
        {
          text: '杂七杂八',
          items: [
            { text: '专栏导览', link: '/misc/' },
            ...articles.misc.map(({ text, link }) => ({ text, link }))
          ]
        }
      ]
    },

    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: '搜索笔记',
            buttonAriaLabel: '搜索笔记'
          },
          modal: {
            noResultsText: '没有找到相关内容',
            resetButtonTitle: '清除查询条件',
            footer: {
              selectText: '选择',
              navigateText: '切换',
              closeText: '关闭'
            }
          }
        }
      }
    },

    outline: {
      label: '本页目录',
      level: [2, 3]
    },

    docFooter: {
      prev: '上一篇',
      next: '下一篇'
    },

    returnToTopLabel: '回到顶部',
    sidebarMenuLabel: '目录',
    darkModeSwitchLabel: '主题切换',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',

    footer: {
      message: '基于 VitePress 构建 · 托管于 Cloudflare Pages',
      copyright: 'Personal Hub · 拥抱AI · English-Inquisitor · 杂七杂八 · NewsNow'
    }
  }
})
