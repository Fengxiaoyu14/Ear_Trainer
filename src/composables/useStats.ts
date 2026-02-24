import { ref, computed } from 'vue'
import type { Stats, ChordType } from '../types'
import { CHORD_TYPE_KEYS } from '../constants'

const STORAGE_KEY = 'chord-ear-trainer-stats'

function createInitialStats(): Stats {
  return {
    total: 0,
    correct: 0,
    byType: {
      maj7: { total: 0, correct: 0 },
      m7:   { total: 0, correct: 0 },
      dom7: { total: 0, correct: 0 },
      dim7: { total: 0, correct: 0 },
    },
  }
}

function loadStats(): Stats {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createInitialStats()
    const parsed = JSON.parse(raw) as Stats
    // 补全可能缺失的和弦类型键（兼容未来扩展）
    for (const type of CHORD_TYPE_KEYS) {
      if (!parsed.byType[type]) {
        parsed.byType[type] = { total: 0, correct: 0 }
      }
    }
    return parsed
  } catch {
    return createInitialStats()
  }
}

const stats = ref<Stats>(loadStats())

export function useStats() {
  function record(type: ChordType, isCorrect: boolean): void {
    stats.value.total += 1
    stats.value.byType[type].total += 1
    if (isCorrect) {
      stats.value.correct += 1
      stats.value.byType[type].correct += 1
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats.value))
  }

  const accuracy = computed(() => {
    if (stats.value.total === 0) return '--'
    return `${Math.round((stats.value.correct / stats.value.total) * 100)}%`
  })

  return { stats, accuracy, record }
}
