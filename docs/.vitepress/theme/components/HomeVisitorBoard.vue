<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import { statsState } from '../composables/useSiteStats'

const { frontmatter } = useData()
const isHome = computed(() => frontmatter.value?.layout === 'home')

function formatTime(iso: string): string {
  if (!iso) return ''
  try {
    const d = new Date(iso)
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
  } catch {
    return iso
  }
}
</script>

<template>
  <section v-if="isHome" class="visitor-board-wrap">
    <div class="visitor-board">
      <div class="board-header">
        <div class="board-title-group">
          <span class="live-dot" aria-hidden="true"></span>
          <h2 class="board-title">站点访客与阅读实时统计</h2>
        </div>
        <span class="board-sub">Cloudflare 边缘统计 · 仅保留脱敏访客标识</span>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <span class="kpi-label">累计独立访客 (UV)</span>
          <strong class="kpi-value">{{ statsState.ready ? statsState.totalUv : '--' }}</strong>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">全站总阅读次数 (PV)</span>
          <strong class="kpi-value">{{ statsState.ready ? statsState.totalPv : '--' }}</strong>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">主页访问次数</span>
          <strong class="kpi-value">{{ statsState.ready ? statsState.pagePv : '--' }}</strong>
        </div>
      </div>

      <div class="recent-panel">
        <div class="recent-header">
          <span>最近访客记录</span>
          <span class="recent-count">最近 {{ statsState.recentVisitors.length }} 条</span>
        </div>

        <div v-if="statsState.loading && !statsState.ready" class="recent-empty">
          正在加载云端访客记录...
        </div>
        <div v-else-if="statsState.recentVisitors.length === 0" class="recent-empty">
          暂无访客记录（刷新后将记录本次访问）。
        </div>
        <ul v-else class="recent-list">
          <li v-for="(item, idx) in statsState.recentVisitors" :key="`${item.id}-${item.time}-${idx}`" class="recent-item">
            <div class="item-main">
              <span class="visitor-id">{{ item.id }}</span>
              <span class="visitor-loc">{{ item.location || 'Global' }}</span>
              <span class="visitor-dev">{{ item.device }}</span>
            </div>
            <div class="item-right">
              <a class="visitor-page" :href="item.path" :title="item.title || item.path">
                {{ item.title || item.path }}
              </a>
              <span class="visitor-time">{{ formatTime(item.time) }}</span>
            </div>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

<style scoped>
.visitor-board-wrap {
  max-width: 1152px;
  margin: 40px auto 0;
  padding: 0 24px;
}

@media (min-width: 640px) {
  .visitor-board-wrap {
    padding: 0 48px;
  }
}

@media (min-width: 960px) {
  .visitor-board-wrap {
    padding: 0 64px;
  }
}

.visitor-board {
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;
  background: var(--vp-c-bg-soft);
  padding: 24px;
}

.board-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 18px;
}

.board-title-group {
  display: flex;
  align-items: center;
  gap: 10px;
}

.live-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #10b981;
  box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.16);
}

.board-title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.board-sub {
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 18px;
}

@media (max-width: 640px) {
  .kpi-grid {
    grid-template-columns: 1fr;
  }
}

.kpi-card {
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.kpi-label {
  font-size: 12px;
  color: var(--vp-c-text-2);
}

.kpi-value {
  font-size: 24px;
  font-weight: 700;
  color: var(--vp-c-brand-1);
  line-height: 1.2;
}

.recent-panel {
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  padding: 14px 16px;
}

.recent-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  font-weight: 600;
  color: var(--vp-c-text-1);
  padding-bottom: 10px;
  border-bottom: 1px solid var(--vp-c-divider);
}

.recent-count {
  font-size: 12px;
  font-weight: 400;
  color: var(--vp-c-text-3);
}

.recent-empty {
  padding: 16px 0 4px;
  font-size: 13px;
  color: var(--vp-c-text-3);
}

.recent-list {
  list-style: none;
  margin: 0;
  padding: 4px 0 0;
}

.recent-item {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding: 9px 0;
  border-bottom: 1px dashed var(--vp-c-divider);
  font-size: 13px;
}

.recent-item:last-child {
  border-bottom: none;
  padding-bottom: 2px;
}

.item-main {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.visitor-id {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  padding: 2px 7px;
  border-radius: 6px;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-weight: 600;
}

.visitor-loc {
  color: var(--vp-c-text-1);
  font-weight: 500;
}

.visitor-dev {
  font-size: 12px;
  color: var(--vp-c-text-2);
}

.item-right {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.visitor-page {
  color: var(--vp-c-text-2);
  text-decoration: none;
  max-width: 260px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.visitor-page:hover {
  color: var(--vp-c-brand-1);
}

.visitor-time {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--vp-c-text-3);
  white-space: nowrap;
}
</style>
