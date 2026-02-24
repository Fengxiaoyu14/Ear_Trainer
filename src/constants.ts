import type { ChordType } from './types'

export const CHORD_TYPES: Record<ChordType, { label: string; intervals: number[] }> = {
  maj7: { label: '大七', intervals: [0, 4, 7, 11] },
  m7:   { label: '小七', intervals: [0, 3, 7, 10] },
  dom7: { label: '属七', intervals: [0, 4, 7, 10] },
  dim7: { label: '减七', intervals: [0, 3, 6, 9]  },
}

export const CHORD_TYPE_KEYS: ChordType[] = ['maj7', 'm7', 'dom7', 'dim7']

export const ROOT_MIN = 48  // C3
export const ROOT_MAX = 72  // C5
