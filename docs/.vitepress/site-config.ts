/**
 * NewsNow 站点地址配置
 * 方式 1（推荐）：在 Cloudflare Pages 环境变量中设置 VITE_NEWSNOW_URL=https://你的-newsnow.pages.dev
 * 方式 2：直接修改下方 FALLBACK_NEWSNOW_URL 为你部署好的 NewsNow 线上地址
 */
export const FALLBACK_NEWSNOW_URL = 'https://star037-newsnow.pages.dev'

function normalizeUrl(raw: unknown): string {
  if (typeof raw !== 'string') return ''
  return raw.trim().replace(/\/+$/, '')
}

export const ENV_NEWSNOW_URL = normalizeUrl(
  (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_NEWSNOW_URL
)

export const CONFIGURED_NEWSNOW_URL = ENV_NEWSNOW_URL || normalizeUrl(FALLBACK_NEWSNOW_URL)
