// Turns the text read from a prescription photo into lines for her care plan: medicines, tests, next visit.
// Simple rules on the printed words; she checks and corrects every line before anything is saved.

export type RxKind = 'med' | 'test' | 'visit'
export type RxLine = { kind: RxKind; text: string }

const MED = /^(tab|tablet|cap|capsule|syp|syrup|inj|injection|oint|ointment|drops?|gel|susp)\b|\b\d+(\.\d+)?\s*(mg|mcg|ml|g|iu)\b|\b\d\s*-\s*\d\s*-\s*\d\b|गोली|दवा|सिरप|टैबलेट/i
const TEST = /\b(cbc|hb|haemoglobin|hemoglobin|blood test|urine|ultrasound|usg|x-?ray|scan|tsh|thyroid|lft|kft|test)\b|जाँच|जांच|टेस्ट/i
const VISIT = /\b(review|follow[- ]?up|come back|revisit|next visit|re-?visit)\b|दोबारा|फिर से दिखाएँ|फिर दिखाएँ|अगली विज़िट/i
const DOCTOR = /^dr\.?\s+\S/i
const NOISE = /^(rx|r\/x|℞|name|age|sex|date|signature|sign)\b[:.]?\s*$/i

const clean = (l: string) => l.replace(/[|_~`]+/g, ' ').replace(/\s+/g, ' ').replace(/^(advice|adv|investigations?|inv)\s*[:\-–]\s*/i, '').trim()

/** Lines for the plan, and the doctor's name if it was printed. */
export function parseRx(text: string): { lines: RxLine[]; doctor: string } {
  const lines: RxLine[] = []
  let doctor = ''
  for (const raw of text.split(/\r?\n/)) {
    const l = clean(raw)
    if (l.length < 3 || NOISE.test(l)) continue
    if (DOCTOR.test(l)) { if (!doctor) doctor = l; continue }
    const kind: RxKind | null = VISIT.test(l) ? 'visit' : MED.test(l) ? 'med' : TEST.test(l) ? 'test' : null
    const last = lines[lines.length - 1]
    if (kind) lines.push({ kind, text: l })
    else if (last && l.length <= 25) last.text += ' ' + l // a long line that wrapped onto the next one (e.g. "days")
  }
  return { lines, doctor }
}
