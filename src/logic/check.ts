// DEMO DECISION RULES. NOT CLINICALLY REVIEWED. Do not use with real patients.
// They loosely follow public NHS "heavy periods" and "postmenopausal bleeding" guidance so testers
// can reach all three result screens. A doctor must review the questions and thresholds before real use.
import type { CheckState, ResultLevel } from '../state/types'

export type QKind = 'pics' | 'days' | 'choice' | 'pain' | 'yesno'
export interface Question { id: string; kind: QKind; q: string; h: string; opts?: string } // opts = key in strings

export const PERIOD_QS: Question[] = [
  { id: 'pads', kind: 'pics', q: 'qPads', h: 'hPads', opts: 'pads' },
  { id: 'change', kind: 'choice', q: 'qChange', h: 'capQ', opts: 'change' },
  { id: 'days', kind: 'days', q: 'qDays', h: 'hDays' },
  { id: 'clots', kind: 'choice', q: 'qClots', h: 'hClots', opts: 'clots' },
  { id: 'pain', kind: 'pain', q: 'qPain', h: 'hPain', opts: 'pain' },
]
export const MENO_QS: Question[] = [
  { id: 'meno1', kind: 'yesno', q: 'qMeno1', h: 'hMeno1' },
  { id: 'meno2', kind: 'yesno', q: 'qMeno2', h: 'hMeno2' },
]

export const questionsFor = (c: CheckState) => (c.life === 'stopped' ? MENO_QS : PERIOD_QS)

export function evaluate(c: CheckState): { level: ResultLevel; signs: string[] } {
  const a = c.answers
  if (c.life === 'stopped') {
    // yes/no answers: 0 = yes, 1 = no, 2 = not sure
    if (a.meno1 === 0) return { level: 'urgent', signs: ['sigMeno'] }
    if (a.meno1 === 2) return { level: 'worth', signs: ['sigMeno'] }
    return { level: 'usual', signs: [] }
  }
  const signs: string[] = []
  if ((a.change ?? 0) >= 2) signs.push('sigChange')
  if (a.pads === 3) signs.push('sigSoaked')
  if ((a.days ?? 0) > 7) signs.push('sigDays')
  if (a.clots === 3) signs.push('sigClots')
  if ((a.pain ?? 0) >= 3) signs.push('sigPain')
  if (a.change === 3 && a.pads === 3) return { level: 'urgent', signs }
  return { level: signs.length ? 'worth' : 'usual', signs }
}

// Fictional test scenarios for usability sessions.
export const SCENARIOS = {
  usual: { life: 'yes', age: '25-34', answers: { pads: 1, change: 0, days: 5, clots: 0, pain: 1 } },
  worth: { life: 'yes', age: '25-34', answers: { pads: 2, change: 2, days: 8, clots: 1, pain: 2 } },
  urgent: { life: 'stopped', age: '55-64', answers: { meno1: 0, meno2: 1 } },
} as const
