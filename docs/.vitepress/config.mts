import { defineConfig } from 'vitepress'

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
      { text: '实时热榜', link: '/newsnow/', activeMatch: '/newsnow/' }
    ],

    sidebar: {
      '/ai/': [
        {
          text: '拥抱AI',
          items: [
            { text: '专栏导览', link: '/ai/' },
            { text: '我的 AI 日常学习与工作流实践', link: '/ai/llm-workflow' },
            { text: 'AI Agent 与效率工具探索记录', link: '/ai/agents-and-tools' }
          ]
        }
      ],
      '/english/': [
        {
          text: 'English-Inquisitor',
          items: [
            { text: '专栏导览', link: '/english/' },
            { text: '词汇拷问录：近义词微差与地道表达', link: '/english/nuance-notes' },
            { text: '外刊精读与长难句拆解模板', link: '/english/reading-digest' }
          ]
        }
      ],
      '/misc/': [
        {
          text: '杂七杂八',
          items: [
            { text: '专栏导览', link: '/misc/' },
            { text: '日常随笔与折腾记录（开篇）', link: '/misc/life-log' },
            { text: '私人收藏夹与实用小技巧备忘', link: '/misc/bookmarks' }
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
