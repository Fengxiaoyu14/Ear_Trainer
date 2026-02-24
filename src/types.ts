export const GameState = {
  LOADING:   'LOADING',
  READY:     'READY',
  PLAYING:   'PLAYING',
  ANSWERING: 'ANSWERING',
  FEEDBACK:  'FEEDBACK',
} as const

export type GameState = typeof GameState[keyof typeof GameState]

export type ChordType = 'maj7' | 'm7' | 'dom7' | 'dim7'

export interface Question {
  rootMidi: number
  type: ChordType
  midiNotes: number[]
}

export interface AnswerResult {
  correct: boolean
  userAnswer: ChordType
  correctAnswer: ChordType
}

export interface TypeStat {
  total: number
  correct: number
}

export interface Stats {
  total: number
  correct: number
  byType: Record<ChordType, TypeStat>
}
