// Question suggestions after a visit recording. Runs on the phone only: simple rules on the live words.
// Works for English, Hindi (Devanagari) and Hindi written in English letters (Hinglish), mixed freely.
// It never gives medical advice: it only points out what the words did not say, so she can ask.

export type SugKey = 'sugFreq' | 'sugDur' | 'sugFood' | 'sugName' | 'sugTestWhen' | 'sugNext' | 'sugWarn'

const MED = /\b(tablets?|tab|capsules?|syrup|medicines?|medication|pills?|injections?|drops|dawai|dawa|goli|goliyan)\b|दवा|दवाई|गोली|टैबलेट|सिरप|इंजेक्शन|कैप्सूल/i
const FREQ = /\b(once|twice|thrice|times|daily|a day|per day|every day|morning|night|evening|od|bd|tds|roz|subah|raat|shaam|baar)\b|\b\d\s*-\s*\d\s*-\s*\d\b|रोज़|रोज|दिन में|सुबह|रात|शाम|बार/i
const DUR = /\b\d+\s*(days?|weeks?|months?|din|hafte|hafta|mahine|mahina)\b|\b(for a|one|two|three) (week|month)s?\b|\b(ek|do|teen) (hafte|hafta|mahine|mahina)\b|हफ़्ते|हफ्ते|हफ़्ता|हफ्ता|महीने|महीना|दिन तक/i
const FOOD = /\b(food|meals?|eating|empty stomach|khane|khana)\b|खाने|खाना|खाली पेट/i
const TEST = /\b(tests?|blood test|scan|ultrasound|x-?ray|cbc|hb|haemoglobin|hemoglobin|sonography|jaanch|janch)\b|जाँच|जांच|टेस्ट|अल्ट्रासाउंड|ख़ून|खून/i
const WHEN = /\b(today|tomorrow|next week|this week|monday|tuesday|wednesday|thursday|friday|saturday|sunday|within|aaj|kal|lab)\b|आज|कल|लैब/i
const NEXT = /\b(come back|follow[- ]?up|review|next visit|see you|dobara|phir se|fir se|wapas)\b|दोबारा|फिर से|वापस|अगली बार/i
const WARN = /\b(if|in case|immediately|emergency|urgent|sooner|agar|turant)\b|अगर|तुरंत/i
const VAGUE = /\b(this|that|woh|wo|ye|yeh)\s+(wali\s+|vali\s+)?(medicine|tablet|dawai|dawa|goli)\b|वो वाली|ये वाली|वह दवा|यह दवा|वो दवा|ये दवा/i

/** What she may want to ask, from what the recording did not say. lines: the live words; unclear: lines heard with low confidence. */
export function suggestQuestions(lines: string[] = [], unclear: string[] = []): { keys: SugKey[]; again: string[] } {
  const all = lines.join(' \n ')
  if (!all.trim()) return { keys: [], again: [] }
  const keys: SugKey[] = []
  if (MED.test(all)) {
    if (!FREQ.test(all)) keys.push('sugFreq')
    if (!DUR.test(all)) keys.push('sugDur')
    if (!FOOD.test(all)) keys.push('sugFood')
    if (VAGUE.test(all)) keys.push('sugName')
  }
  if (TEST.test(all) && !WHEN.test(all)) keys.push('sugTestWhen')
  if (!NEXT.test(all)) keys.push('sugNext')
  if (!WARN.test(all)) keys.push('sugWarn')
  const again = [...new Set(unclear.map((u) => u.trim()).filter(Boolean))].slice(0, 3)
  return { keys, again }
}
