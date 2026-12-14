<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { CONFIGURED_NEWSNOW_URL } from '../../site-config'

const STORAGE_KEY = 'personal_hub_newsnow_url'

const localUrl = ref('')
const inputUrl = ref('')
const isEditing = ref(false)
const errorMsg = ref('')
const iframeKey = ref(0)

const activeUrl = computed(() => localUrl.value || CONFIGURED_NEWSNOW_URL)

const sourceBadge = computed(() => {
  if (localUrl.value) return '浏览器本地预览地址'
  if (CONFIGURED_NEWSNOW_URL) return '环境变量 / 站点配置'
  return ''
})

function sanitizeUrl(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, '')
  if (!trimmed) return ''
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return ''
    }
    return parsed.origin + parsed.pathname.replace(/\/+$/, '')
  } catch {
    return ''
  }
}

onMounted(() => {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY) || ''
    if (saved) {
      localUrl.value = saved
      inputUrl.value = saved
    } else if (CONFIGURED_NEWSNOW_URL) {
      inputUrl.value = CONFIGURED_NEWSNOW_URL
    }
  } catch {
    // 忽略隐私模式下 localStorage 访问异常
  }
})

function savePreviewUrl() {
  errorMsg.value = ''
  const valid = sanitizeUrl(inputUrl.value)
  if (!valid) {
    errorMsg.value = '请输入合法的 http:// 或 https:// 网址，例如 https://newsnow-xxx.pages.dev'
    return
  }
  localUrl.value = valid
  inputUrl.value = valid
  isEditing.value = false
  iframeKey.value += 1
  try {
    window.localStorage.setItem(STORAGE_KEY, valid)
  } catch {
    // 忽略存储异常
  }
}

function clearLocalUrl() {
  localUrl.value = ''
  inputUrl.value = CONFIGURED_NEWSNOW_URL || ''
  errorMsg.value = ''
  isEditing.value = !CONFIGURED_NEWSNOW_URL
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // 忽略存储异常
  }
}

function reloadFrame() {
  iframeKey.value += 1
}
</script>

<template>
  <div class="newsnow-portal">
    <div v-if="activeUrl && !isEditing" class="portal-active">
      <div class="portal-toolbar">
        <div class="portal-meta">
          <span class="status-dot" aria-hidden="true"></span>
          <span class="portal-url" :title="activeUrl">{{ activeUrl }}</span>
          <span v-if="sourceBadge" class="portal-badge">{{ sourceBadge }}</span>
        </div>
        <div class="portal-actions">
          <button type="button" class="btn-secondary" @click="reloadFrame">刷新</button>
          <a class="btn-primary" :href="activeUrl" target="_blank" rel="noopener noreferrer">
            新标签页全屏打开 ↗
          </a>
          <button type="button" class="btn-secondary" @click="isEditing = true">修改地址</button>
        </div>
      </div>

      <div class="iframe-shell">
        <iframe
          :key="iframeKey"
          :src="activeUrl"
          title="NewsNow 实时热榜"
          class="newsnow-iframe"
          loading="lazy"
          referrerpolicy="no-referrer-when-downgrade"
        ></iframe>
      </div>

      <p class="portal-footnote">
        提示：若因浏览器或站点响应头策略导致内嵌视图无法加载，请直接点击右上角「新标签页全屏打开」。
      </p>
    </div>

    <div v-else class="portal-setup">
      <div class="setup-header">
        <h2>连接你的 NewsNow 实时热榜</h2>
        <p>
          第 4 个模块采用独立部署的
          <a href="https://github.com/newsnext/newsnow" target="_blank" rel="noopener noreferrer">
            newsnext/newsnow
          </a>
          （基础轻量版），部署完成后将你的 Pages 域名绑定到这里即可在主站内直接浏览。
        </p>
      </div>

      <form class="setup-form" @submit.prevent="savePreviewUrl">
        <label class="setup-label" for="newsnow-url-input">
          填入已部署的 NewsNow 地址（立即在当前浏览器保存并预览）：
        </label>
        <div class="setup-input-row">
          <input
            id="newsnow-url-input"
            v-model="inputUrl"
            type="url"
            placeholder="https://newsnow-xxx.pages.dev"
            class="setup-input"
          />
          <button type="submit" class="btn-primary">保存并加载</button>
          <button
            v-if="activeUrl"
            type="button"
            class="btn-secondary"
            @click="isEditing = false"
          >
            取消
          </button>
          <button
            v-if="localUrl"
            type="button"
            class="btn-secondary"
            @click="clearLocalUrl"
          >
            清除本地地址
          </button>
        </div>
        <p v-if="errorMsg" class="setup-error">{{ errorMsg }}</p>
      </form>

      <div class="setup-steps">
        <h3>永久绑定步骤（全站访客可见）</h3>
        <ol>
          <li>
            前往
            <a href="https://github.com/newsnext/newsnow" target="_blank" rel="noopener noreferrer">
              newsnext/newsnow
            </a>
            点击右上角 <strong>Fork</strong> 到你的 GitHub 账号。
          </li>
          <li>
            在 Cloudflare Pages 新建项目关联该 Fork 仓库：构建命令填
            <code>pnpm run build</code>，输出目录填 <code>dist/output/public</code>，环境变量添加
            <code>NODE_VERSION=20</code>。
          </li>
          <li>
            部署成功后，在主站 Cloudflare Pages 的环境变量中添加
            <code>VITE_NEWSNOW_URL=https://你的-newsnow.pages.dev</code> 并重新触发部署（或写入
            <code>docs/.vitepress/site-config.ts</code> 的 <code>FALLBACK_NEWSNOW_URL</code>）。
          </li>
        </ol>
      </div>
    </div>
  </div>
</template>

<style scoped>
.newsnow-portal {
  margin: 16px auto 0;
  max-width: 1360px;
}

.portal-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
  margin-bottom: 14px;
}

.portal-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.status-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #10b981;
  flex-shrink: 0;
}

.portal-url {
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  color: var(--vp-c-text-1);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 380px;
}

.portal-badge {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  white-space: nowrap;
}

.portal-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.btn-primary,
.btn-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 7px 14px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  text-decoration: none;
  transition: opacity 0.18s ease, border-color 0.18s ease, background-color 0.18s ease;
}

.btn-primary {
  background: var(--vp-c-brand-1);
  color: #ffffff;
  border: 1px solid transparent;
}

.btn-primary:hover {
  opacity: 0.9;
}

.btn-secondary {
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  border: 1px solid var(--vp-c-divider);
}

.btn-secondary:hover {
  border-color: var(--vp-c-brand-1);
}

.iframe-shell {
  width: 100%;
  height: calc(100vh - 220px);
  min-height: 620px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  overflow: hidden;
  background: var(--vp-c-bg-soft);
}

.newsnow-iframe {
  width: 100%;
  height: 100%;
  border: 0;
  display: block;
}

.portal-footnote {
  margin-top: 10px;
  font-size: 13px;
  color: var(--vp-c-text-2);
}

.portal-setup {
  padding: 28px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;
  background: var(--vp-c-bg-soft);
}

.setup-header h2 {
  margin: 0 0 8px;
  border-top: 0;
  padding-top: 0;
  font-size: 22px;
}

.setup-header p {
  margin: 0;
  color: var(--vp-c-text-2);
  line-height: 1.7;
}

.setup-form {
  margin-top: 20px;
  padding: 18px;
  border-radius: 12px;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
}

.setup-label {
  display: block;
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 10px;
}

.setup-input-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.setup-input {
  flex: 1 1 280px;
  min-width: 220px;
  padding: 8px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  font-size: 14px;
}

.setup-input:focus {
  outline: none;
  border-color: var(--vp-c-brand-1);
}

.setup-error {
  margin: 10px 0 0;
  color: #ef4444;
  font-size: 13px;
}

.setup-steps {
  margin-top: 22px;
}

.setup-steps h3 {
  margin: 0 0 10px;
  font-size: 16px;
}

.setup-steps ol {
  margin: 0;
  padding-left: 20px;
  line-height: 1.8;
  color: var(--vp-c-text-2);
}

.setup-steps code {
  padding: 2px 6px;
  border-radius: 5px;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  font-size: 13px;
}
</style>
