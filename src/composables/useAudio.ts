import * as Tone from 'tone'
import { ref } from 'vue'

const PITCH_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

function midiToNote(midi: number): string {
  const octave = Math.floor(midi / 12) - 1
  const pitch = PITCH_NAMES[midi % 12]
  return `${pitch}${octave}`
}

// 模块级单例，避免重复加载采样
let sampler: Tone.Sampler | null = null
const loaded = ref(false)
let initPromise: Promise<void> | null = null

export function useAudio() {
  async function initSampler(): Promise<void> {
    if (sampler) return
    if (initPromise) return initPromise

    initPromise = (async () => {
      await Tone.start()
      sampler = new Tone.Sampler({
        urls: {
          A0: 'A0.mp3',
          C1: 'C1.mp3',
          'D#1': 'Ds1.mp3',
          'F#1': 'Fs1.mp3',
          A1: 'A1.mp3',
          C2: 'C2.mp3',
          'D#2': 'Ds2.mp3',
          'F#2': 'Fs2.mp3',
          A2: 'A2.mp3',
          C3: 'C3.mp3',
          'D#3': 'Ds3.mp3',
          'F#3': 'Fs3.mp3',
          A3: 'A3.mp3',
          C4: 'C4.mp3',
          'D#4': 'Ds4.mp3',
          'F#4': 'Fs4.mp3',
          A4: 'A4.mp3',
          C5: 'C5.mp3',
          'D#5': 'Ds5.mp3',
          'F#5': 'Fs5.mp3',
          A5: 'A5.mp3',
          C6: 'C6.mp3',
          'D#6': 'Ds6.mp3',
          'F#6': 'Fs6.mp3',
          A6: 'A6.mp3',
          C7: 'C7.mp3',
          'D#7': 'Ds7.mp3',
          'F#7': 'Fs7.mp3',
          A7: 'A7.mp3',
          C8: 'C8.mp3',
        },
        baseUrl: 'https://tonejs.github.io/audio/salamander/',
        release: 0.4,
        onload: () => {
          loaded.value = true
        },
      }).toDestination()
    })()

    return initPromise
  }

  function playChord(midiNotes: number[]): void {
    if (!sampler || !loaded.value) return
    const noteNames = midiNotes.map(midiToNote)
    const now = Tone.now()
    // Attack offset 15ms，Sustain 1.2s
    sampler.triggerAttackRelease(noteNames, 1.2, now + 0.015, 0.8)
  }

  return { loaded, initSampler, playChord }
}
