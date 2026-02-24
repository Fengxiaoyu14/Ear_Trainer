<template>
  <div class="app">
    <!-- 顶部：标题 + 统计 -->
    <header class="header">
      <h1 class="title">和弦听辨训练</h1>
      <div class="stats">
        <span class="stat-item">正确率 <strong>{{ accuracy }}</strong></span>
        <span class="stat-divider">|</span>
        <span class="stat-item">已答 <strong>{{ stats.total }}</strong> 题</span>
      </div>
    </header>

    <!-- 中部：播放控制 -->
    <section class="controls">
      <button
        class="btn btn-play"
        :disabled="gameState !== GameState.READY"
        @click="play"
      >
        <span v-if="gameState === GameState.LOADING">加载中...</span>
        <span v-else-if="gameState === GameState.PLAYING">播放中...</span>
        <span v-else>▶ 播放</span>
      </button>

      <button
        class="btn btn-replay"
        :disabled="gameState !== GameState.ANSWERING"
        @click="replay"
      >
        ↺ 重播
      </button>
    </section>

    <!-- 答题区：2×2 网格 -->
    <section class="answer-grid">
      <button
        v-for="type in CHORD_TYPE_KEYS"
        :key="type"
        class="btn btn-answer"
        :class="getAnswerClass(type)"
        :disabled="gameState !== GameState.ANSWERING"
        @click="answer(type)"
      >
        {{ CHORD_TYPES[type].label }}
        <small>{{ type }}</small>
      </button>
    </section>

    <!-- 反馈提示 -->
    <div v-if="lastResult" class="feedback-msg" :class="lastResult.correct ? 'feedback-correct' : 'feedback-wrong'">
      {{ lastResult.correct ? '✓ 正确！' : `✗ 正确答案：${CHORD_TYPES[lastResult.correctAnswer].label}` }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { GameState } from './types'
import type { ChordType } from './types'
import { CHORD_TYPES, CHORD_TYPE_KEYS } from './constants'
import { useGame } from './composables/useGame'

const { gameState, lastResult, stats, accuracy, play, replay, answer } = useGame()

function getAnswerClass(type: ChordType): string {
  if (!lastResult.value) return ''
  if (type === lastResult.value.correctAnswer) return 'btn-correct'
  if (type === lastResult.value.userAnswer) return 'btn-wrong'
  return ''
}
</script>

<style scoped>
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem 1rem;
  background: #0f172a;
  color: #e2e8f0;
  font-family: 'Segoe UI', system-ui, sans-serif;
  gap: 2rem;
}

.header {
  text-align: center;
}

.title {
  font-size: 1.8rem;
  font-weight: 700;
  color: #f1f5f9;
  margin-bottom: 0.5rem;
}

.stats {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.95rem;
  color: #94a3b8;
}

.stat-item strong {
  color: #e2e8f0;
}

.stat-divider {
  color: #334155;
}

.controls {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  justify-content: center;
}

.btn {
  padding: 0.75rem 1.75rem;
  border: none;
  border-radius: 0.5rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.15s, transform 0.1s;
  user-select: none;
}

.btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
  transform: none;
}

.btn:not(:disabled):active {
  transform: scale(0.97);
}

.btn-play {
  background: #3b82f6;
  color: #fff;
  min-width: 130px;
}

.btn-play:not(:disabled):hover {
  background: #2563eb;
}

.btn-replay {
  background: #475569;
  color: #e2e8f0;
  min-width: 100px;
}

.btn-replay:not(:disabled):hover {
  background: #64748b;
}

.answer-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
  width: 100%;
  max-width: 360px;
}

.btn-answer {
  background: #1e293b;
  color: #e2e8f0;
  border: 2px solid #334155;
  border-radius: 0.5rem;
  padding: 1rem 0.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  font-size: 1.1rem;
  cursor: pointer;
  transition: background 0.15s, border-color 0.15s, transform 0.1s;
}

.btn-answer small {
  font-size: 0.75rem;
  color: #64748b;
  font-weight: 400;
}

.btn-answer:not(:disabled):hover {
  background: #273548;
  border-color: #4f6280;
}

.btn-answer:not(:disabled):active {
  transform: scale(0.97);
}

.btn-answer:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-correct {
  background: #14532d !important;
  border-color: #22c55e !important;
  color: #bbf7d0 !important;
  opacity: 1 !important;
}

.btn-correct small {
  color: #86efac !important;
}

.btn-wrong {
  background: #450a0a !important;
  border-color: #ef4444 !important;
  color: #fecaca !important;
  opacity: 1 !important;
}

.btn-wrong small {
  color: #fca5a5 !important;
}

.feedback-msg {
  font-size: 1rem;
  font-weight: 600;
  padding: 0.6rem 1.2rem;
  border-radius: 0.4rem;
  min-height: 2.2rem;
}

.feedback-correct {
  background: #14532d;
  color: #bbf7d0;
}

.feedback-wrong {
  background: #450a0a;
  color: #fecaca;
}
</style>
