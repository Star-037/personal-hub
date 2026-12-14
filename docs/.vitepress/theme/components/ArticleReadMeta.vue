<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import { statsState } from '../composables/useSiteStats'

const { frontmatter } = useData()
const showMeta = computed(() => {
  const layout = frontmatter.value?.layout
  return layout !== 'home' && layout !== 'page'
})
</script>

<template>
  <div v-if="showMeta" class="article-read-meta">
    <span class="meta-pill">
      📖 本文阅读次数：<strong>{{ statsState.ready ? statsState.pagePv : '--' }}</strong> 次
    </span>
    <span class="meta-sep">·</span>
    <span class="meta-pill">
      👥 全站累计：<strong>{{ statsState.ready ? statsState.totalUv : '--' }}</strong> 位访客 /
      <strong>{{ statsState.ready ? statsState.totalPv : '--' }}</strong> 次阅读
    </span>
  </div>
</template>

<style scoped>
.article-read-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 18px;
  padding: 8px 14px;
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  font-size: 13px;
  color: var(--vp-c-text-2);
}

.meta-pill strong {
  color: var(--vp-c-brand-1);
  font-weight: 600;
}

.meta-sep {
  color: var(--vp-c-text-3);
}
</style>
