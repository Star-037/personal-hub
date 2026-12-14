import { reactive } from 'vue'
import { inBrowser } from 'vitepress'

export interface VisitorEntry {
  id: string
  time: string
  location: string
  device: string
  path: string
  title: string
}

export const statsState = reactive<{
  loading: boolean
  ready: boolean
  currentPath: string
  totalPv: number
  totalUv: number
  pagePv: number
  recentVisitors: VisitorEntry[]
}>({
  loading: false,
  ready: false,
  currentPath: '/',
  totalPv: 0,
  totalUv: 0,
  pagePv: 0,
  recentVisitors: []
})

export function normalizePath(raw: string): string {
  if (!raw) return '/'
  let p = raw.split('#')[0].split('?')[0].trim()
  if (!p.startsWith('/')) p = '/' + p
  p = p.replace(/\/index\.html$/i, '').replace(/\.html$/i, '')
  p = p.replace(/\/+$/, '')
  return p || '/'
}

let lastRecordedKey = ''
let lastRecordedAt = 0

export async function recordPageVisit(rawPath: string, title?: string) {
  if (!inBrowser) return
  const normPath = normalizePath(rawPath)
  const now = Date.now()
  if (lastRecordedKey === normPath && now - lastRecordedAt < 1500) {
    return
  }
  lastRecordedKey = normPath
  lastRecordedAt = now
  statsState.loading = true
  statsState.currentPath = normPath

  try {
    const res = await fetch('/api/stats', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        path: normPath,
        title: title || document.title || normPath
      })
    })
    if (!res.ok) return
    const data = await res.json()
    if (data && typeof data.totalPv === 'number') {
      statsState.totalPv = data.totalPv
      statsState.totalUv = data.totalUv ?? 0
      statsState.pagePv = data.pagePv ?? 0
      statsState.recentVisitors = Array.isArray(data.recentVisitors) ? data.recentVisitors : []
      statsState.ready = true
    }
  } catch {
    // 静默降级，避免本地预览或断网影响页面阅读
  } finally {
    statsState.loading = false
  }
}
