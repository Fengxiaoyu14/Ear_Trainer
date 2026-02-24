import { ref, watch } from 'vue'
import { GameState } from '../types'
import type { Question, AnswerResult, ChordType } from '../types'
import { CHORD_TYPES, CHORD_TYPE_KEYS, ROOT_MIN, ROOT_MAX } from '../constants'
import { useAudio } from './useAudio'
import { useStats } from './useStats'

function buildChordMidi(rootMidi: number, type: ChordType): number[] {
  return CHORD_TYPES[type].intervals.map(interval => rootMidi + interval)
}

function generateRandomQuestion(): Question {
  const rootMidi = Math.floor(Math.random() * (ROOT_MAX - ROOT_MIN + 1)) + ROOT_MIN
  const type: ChordType = CHORD_TYPE_KEYS[Math.floor(Math.random() * CHORD_TYPE_KEYS.length)]!
  return {
    rootMidi,
    type,
    midiNotes: buildChordMidi(rootMidi, type),
  }
}

const { loaded, initSampler, playChord } = useAudio()
const { stats, accuracy, record } = useStats()

// 初始状态 READY：按钮立即可点击，Sampler 在第一次点击时才初始化
const gameState = ref<GameState>(GameState.READY)
const currentQuestion = ref<Question>(generateRandomQuestion())
const lastResult = ref<AnswerResult | null>(null)

function _startPlaying(): void {
  gameState.value = GameState.PLAYING
  playChord(currentQuestion.value.midiNotes)
  setTimeout(() => {
    if (gameState.value === GameState.PLAYING) {
      gameState.value = GameState.ANSWERING
    }
  }, 1650)
}

// Sampler 加载完成：若用户已点击 Play（处于 LOADING 状态），立即开始播放
watch(loaded, (isLoaded) => {
  if (isLoaded && gameState.value === GameState.LOADING) {
    _startPlaying()
  }
})

export function useGame() {
  async function play(): Promise<void> {
    if (gameState.value !== GameState.READY) return

    if (!loaded.value) {
      // 首次点击：切换到 LOADING 显示"加载中..."，触发 Sampler 初始化
      // watch(loaded) 会在加载完成后自动调用 _startPlaying()
      gameState.value = GameState.LOADING
      initSampler()
      return
    }

    _startPlaying()
  }

  function replay(): void {
    if (gameState.value !== GameState.ANSWERING) return
    playChord(currentQuestion.value.midiNotes)
  }

  function answer(chosen: ChordType): void {
    if (gameState.value !== GameState.ANSWERING) return

    const isCorrect = chosen === currentQuestion.value.type
    lastResult.value = {
      correct: isCorrect,
      userAnswer: chosen,
      correctAnswer: currentQuestion.value.type,
    }
    record(currentQuestion.value.type, isCorrect)
    gameState.value = GameState.FEEDBACK

    setTimeout(() => {
      currentQuestion.value = generateRandomQuestion()
      lastResult.value = null
      gameState.value = GameState.READY
    }, 1500)
  }

  return { gameState, currentQuestion, lastResult, stats, accuracy, play, replay, answer }
}
