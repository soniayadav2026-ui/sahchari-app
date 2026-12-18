import type { Lang } from '../i18n/strings'

export type ScreenId =
  | 'lang' | 'greet' | 'signup' | 'code' | 'about' | 'pin' | 'bio' | 'signin' | 'lock' | 'authwait'
  | 'home' | 'stages' | 'profile' | 'plans'
  | 'life' | 'check' | 'result' | 'share' | 'shared'
  | 'kit' | 'visit' | 'recask' | 'recording' | 'beforeleave' | 'quickcheck' | 'summary' | 'transcript' | 'norec' | 'rx'
  | 'plan' | 'reminders' | 'progress' | 'complete' | 'doc' | 'testing'

export type AuthKind = 'demo' | 'google' | 'email' | 'phone'
export interface Account { id: string; kind: AuthKind; label: string; isNew?: boolean }

export type ResultLevel = 'usual' | 'worth' | 'urgent'
export interface CheckState {
  life?: 'yes' | 'stopped' | 'notsure'
  age?: string
  answers: Record<string, number>
  step: number
  result?: ResultLevel
  signs?: string[] // keys into strings, e.g. 'sigChange'
  at?: string
}

export interface ShareState { who?: number; lang?: Lang; noteId?: string; outcome?: 'shared' | 'downloaded' | 'copied'; at?: string }

export interface SummaryLine { key: 'sCause' | 'sMed' | 'sTests' | 'sNext' | 'sWarn'; text: string; edited?: boolean }
export interface VisitState {
  concern?: string
  questions: { id: string; text: string; asked?: boolean; saved?: boolean }[]
  date?: string
  savedAt?: string
  consent?: boolean
  recordingId?: string
  durationMs?: number
  simulated?: boolean
  /** Live words captured during the recording (only if she turned them on) */
  liveText?: string[]
  /** Live-word lines the speech service was not sure about (low confidence): she may want to ask again. */
  liveUnclear?: string[]
  /** She added the prescription (stage 6) */
  rxSaved?: boolean
  quickAnswer?: number
  summary?: SummaryLine[]
  summaryConfirmed?: boolean
  noRec?: { answers: (number | undefined)[]; notes: string[]; done?: boolean }
  stage?: 'kit' | 'visit' | 'recorded' | 'summarised' | 'done'
}

export interface PlanItem { id: string; kind: 'test' | 'med' | 'visit'; title: string; when: string; remindAt?: string; status: 'due' | 'snoozed' | 'done'; snoozeUntil?: string; doneAt?: string }
export interface DocRecord { id: string; imageId?: string; fileName?: string; fields: { date: string; doctor: string; med: string; test: string }; savedAt: string; simulated: boolean; kind?: 'rx' | 'history' }
export interface TimelineEvent { at: string; kind: string; text: string }

export type MilestoneId = 'm_first' | 'm_understand' | 'm_prepared' | 'm_plan' | 'm_visit'

export interface Profile { name: string; ageBand: string; doctors: string; pinHash?: string; pinSalt?: string; bioId?: string }
export interface Sub { plan: 'trial' | 'monthly' | 'yearly'; startedAt: string }

export interface AppData {
  version: 1
  profile?: Profile
  sub: Sub
  check: CheckState
  share: ShareState
  visit: VisitState
  plan: PlanItem[]
  docs: DocRecord[]
  timeline: TimelineEvent[]
  milestones: Partial<Record<MilestoneId, string>>
  lastScreen?: ScreenId
}

/** voice = Sahchari reads screens aloud; mic = the Speak button is shown (false hides it). */
export interface Prefs { lang: Lang; voice: boolean; mic?: boolean; textSize?: 'm' | 'l' | 'xl'; reducedMotion?: boolean; onboarded?: boolean; langChosen?: boolean; analytics?: boolean }

export const emptyData = (): AppData => ({
  version: 1,
  sub: { plan: 'trial', startedAt: new Date().toISOString() },
  check: { answers: {}, step: 0 },
  share: {},
  visit: { questions: [] },
  plan: [],
  docs: [],
  timeline: [],
  milestones: {},
})
