// Server-side data: ONLY non-sensitive items (profile basics, preferences, journey progress flags,
// prototype plan choice). Doctor names stay on the phone too, because they hint at health. Health answers, visit details, recordings and documents are never sent.
// Every table has Row Level Security, so a signed-in user can only read and write her own row.
import { supabase } from './supabase'
import type { Prefs, Profile, Sub, MilestoneId } from '../state/types'

export interface RemoteState { profile?: Pick<Profile, 'name' | 'ageBand' | 'doctors'>; prefs?: Prefs; milestones?: Partial<Record<MilestoneId, string>>; sub?: Sub }

export async function fetchRemote(userId: string): Promise<RemoteState | null> {
  if (!supabase) return null
  const [p, j] = await Promise.all([
    supabase.from('sahchari_profiles').select('name, age_band, lang, voice, plan, plan_started_at').eq('id', userId).maybeSingle(),
    supabase.from('sahchari_journey').select('milestones').eq('user_id', userId).maybeSingle(),
  ])
  if (p.error) throw p.error
  if (!p.data) return null // new user
  return {
    profile: { name: p.data.name, ageBand: p.data.age_band, doctors: '' },
    prefs: { lang: p.data.lang, voice: p.data.voice, onboarded: true },
    sub: { plan: p.data.plan, startedAt: p.data.plan_started_at },
    milestones: (j.data?.milestones as RemoteState['milestones']) ?? {},
  }
}

export async function pushProfile(userId: string, profile: Profile, prefs: Prefs, sub: Sub) {
  if (!supabase) return
  const { error } = await supabase.from('sahchari_profiles').upsert({
    id: userId, name: profile.name, age_band: profile.ageBand,
    lang: prefs.lang, voice: prefs.voice, plan: sub.plan, plan_started_at: sub.startedAt, updated_at: new Date().toISOString(),
  })
  if (error) throw error
}

export async function pushMilestones(userId: string, milestones: Partial<Record<MilestoneId, string>>) {
  if (!supabase) return
  const { error } = await supabase.from('sahchari_journey').upsert({ user_id: userId, milestones, updated_at: new Date().toISOString() })
  if (error) throw error
}
