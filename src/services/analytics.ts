// Usage analytics: Vercel Web Analytics (visits) and PostHog (which screens people reach, for funnels).
// Rules:
// - Off until she says yes (prefs.analytics === true). Saying no, or switching it off in My profile, stops sending at once.
// - Only screen names (like 'rx' or 'plan'), her app language and phone/web layout are sent.
//   Never answers, typed text, recordings, photos, names, emails or account ids.
// - No PostHog session recording and no automatic click capture (they could pick up text on the screen).
// - Never in the Claude demo build.
import { DEMO_ONLY } from '../config/appConfig'

const PH_KEY = import.meta.env.VITE_POSTHOG_KEY as string | undefined
const PH_HOST = (import.meta.env.VITE_POSTHOG_HOST as string | undefined) || 'https://us.i.posthog.com'

/** Analytics can run in this build (the hosted site). The demo build in Claude never sends anything. */
export const ANALYTICS_AVAILABLE = !DEMO_ONLY

type PH = typeof import('posthog-js').default
let on = false
let ph: PH | null = null
let phLoading: Promise<PH | null> | null = null
let vercelLoaded = false

const layout = () => (window.matchMedia('(min-width: 768px)').matches ? 'web' : 'phone')

async function loadPostHog(): Promise<PH | null> {
  if (!PH_KEY) return null
  if (!phLoading) {
    phLoading = import('posthog-js').then(({ default: posthog }) => {
      posthog.init(PH_KEY, {
        api_host: PH_HOST,
        autocapture: false,
        capture_pageview: false,
        capture_pageleave: false,
        disable_session_recording: true,
        disable_surveys: true,
        person_profiles: 'identified_only', // anonymous: we never call identify()
        persistence: 'localStorage',
        mask_all_text: true,
        mask_all_element_attributes: true,
      })
      ph = posthog
      return posthog
    }).catch(() => null)
  }
  return phLoading
}

/** Turn sending on or off. Called whenever her choice changes, and once at start. */
export async function setAnalytics(allowed: boolean) {
  on = allowed && ANALYTICS_AVAILABLE
  if (!ANALYTICS_AVAILABLE) return
  if (on && !vercelLoaded) {
    vercelLoaded = true
    const { inject } = await import('@vercel/analytics')
    // beforeSend drops every visit while she has it switched off
    inject({ mode: import.meta.env.PROD ? 'production' : 'development', beforeSend: (e) => (on ? e : null) })
  }
  if (on) { const p = await loadPostHog(); p?.opt_in_capturing() }
  else ph?.opt_out_capturing()
}

/** One screen was opened. Only its name is sent. */
export function screenViewed(screen: string, lang: string) {
  if (!on) return
  loadPostHog().then((p) => { if (on) p?.capture('screen_viewed', { screen, lang, layout: layout() }) })
}
