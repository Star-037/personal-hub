<script setup lang="ts">
import { computed } from 'vue'
import articles from '../../articles.json'

const props = defineProps<{
  category: 'ai' | 'english' | 'misc'
}>()

const items = computed(() => articles[props.category] || [])
</script>

<template>
  <div class="category-article-list">
    <div v-if="items.length === 0" class="empty-tip">本专栏暂无文章，敬请期待。</div>
    <ul v-else class="article-ul">
      <li v-for="item in items" :key="item.link" class="article-li">
        <a :href="item.link" class="article-link">{{ item.text }}</a>
        <span v-if="item.date" class="article-date">{{ item.date }}</span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.category-article-list {
  margin: 14px 0 22px;
}

.article-ul {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.article-li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
  transition: border-color 0.18s ease, transform 0.18s ease;
}

.article-li:hover {
  border-color: var(--vp-c-brand-1);
  transform: translateX(2px);
}

.article-link {
  font-weight: 600;
  color: var(--vp-c-text-1);
  text-decoration: none;
}

.article-link:hover {
  color: var(--vp-c-brand-1);
}

.article-date {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--vp-c-text-3);
  white-space: nowrap;
}

.empty-tip {
  font-size: 14px;
  color: var(--vp-c-text-3);
}
</style>
