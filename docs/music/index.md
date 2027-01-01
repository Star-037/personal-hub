---
title: 氛围音乐
---

# 氛围音乐

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'

const tracks = [
  { title: '雨爱（伴奏）', note: '杨丞琳《雨爱》伴奏 · 320k', src: '/music/yu-ai-banzou.mp3' },
  { title: 'Distance（伴奏）', note: 'Capper《Distance》伴奏版 · 320k', src: '/music/distance-banzou.mp3' },
  { title: '想和你结婚圣诞夜里（伴奏）', note: 'KWOK · 带backup带和声', src: '/music/shengdan-yeli-banzou.mp3' }
]

const audio = ref(null)
const current = ref(0)
const playing = ref(false)
const progress = ref(0)
const duration = ref(0)
const loop = ref(false)
let timer = null

function fmt(s) {
  if (!s || !isFinite(s)) return '0:00'
  const m = Math.floor(s / 60)
  const sec = Math.floor(s % 60)
  return m + ':' + String(sec).padStart(2, '0')
}

function load(i, autoplay) {
  current.value = i
  progress.value = 0
  duration.value = 0
  if (audio.value) {
    audio.value.src = tracks[i].src
    if (autoplay) audio.value.play()
  }
}

function toggle() {
  if (!audio.value) return
  if (playing.value) audio.value.pause()
  else audio.value.play()
}

function next() { load((current.value + 1) % tracks.length, true) }
function prev() { load((current.value - 1 + tracks.length) % tracks.length, true) }

function seek(e) {
  if (audio.value && duration.value) {
    audio.value.currentTime = Number(e.target.value)
  }
}

onMounted(() => {
  load(0, false)
  timer = setInterval(() => {
    if (audio.value) {
      progress.value = audio.value.currentTime || 0
      duration.value = audio.value.duration || 0
    }
  }, 500)
})
onBeforeUnmount(() => { if (timer) clearInterval(timer) })
</script>

<div class="player">
  <div class="now">{{ tracks[current].title }}</div>
  <div class="note">{{ tracks[current].note }}</div>
  <audio ref="audio" preload="metadata"
    @play="playing = true" @pause="playing = false"
    @ended="loop ? (audio.currentTime = 0, audio.play()) : next()"></audio>
  <input class="seek" type="range" min="0" :max="duration || 0" step="0.1" :value="progress" @input="seek" />
  <div class="time">{{ fmt(progress) }} / {{ fmt(duration) }}</div>
  <div class="controls">
    <button @click="prev">上一首</button>
    <button class="main" @click="toggle">{{ playing ? '暂停' : '播放' }}</button>
    <button @click="next">下一首</button>
    <button :class="{ on: loop }" @click="loop = !loop">单曲循环</button>
  </div>
  <ul class="list">
    <li v-for="(t, i) in tracks" :key="t.src" :class="{ active: i === current }" @click="load(i, true)">
      <span>{{ t.title }}</span>
      <small>{{ t.note }}</small>
    </li>
  </ul>
</div>

<style scoped>
.player { max-width: 560px; margin: 24px auto; padding: 24px; border: 1px solid var(--vp-c-divider); border-radius: 16px; background: var(--vp-c-bg-soft); }
.now { font-size: 22px; font-weight: 700; }
.note { color: var(--vp-c-text-2); margin: 4px 0 16px; }
.seek { width: 100%; }
.time { text-align: right; color: var(--vp-c-text-2); font-size: 13px; }
.controls { display: flex; gap: 10px; justify-content: center; margin: 14px 0; flex-wrap: wrap; }
.controls button { padding: 8px 16px; border-radius: 999px; border: 1px solid var(--vp-c-divider); background: var(--vp-c-bg); cursor: pointer; }
.controls button.main { background: var(--vp-c-brand-1); color: #fff; border-color: transparent; padding: 8px 28px; font-weight: 700; }
.controls button.on { background: var(--vp-c-brand-soft); border-color: var(--vp-c-brand-1); }
.list { list-style: none; padding: 0; margin: 0; }
.list li { display: flex; justify-content: space-between; gap: 12px; padding: 12px; border-radius: 10px; cursor: pointer; }
.list li:hover { background: var(--vp-c-bg); }
.list li.active { background: var(--vp-c-brand-soft); font-weight: 700; }
.list small { color: var(--vp-c-text-2); }
</style>
