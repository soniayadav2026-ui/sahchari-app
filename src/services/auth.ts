// Sign-in. Real accounts use Supabase Auth (Google OAuth, email code, phone code).
// Sahchari never sees or asks for a Google password: Google's own page handles that.
// Demo mode is a separate, clearly labelled path with fictional data and no real account.
import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabase'
import type { Account } from '../state/types'

export const DEMO_ACCOUNT: Account = { id: 'demo', kind: 'demo', label: 'Demo account' }

export function toAccount(s: Session): Account {
  const u = s.user
  const provider = (u.app_metadata?.provider as string) || 'email'
  const kind = provider === 'google' ? 'google' : provider === 'phone' ? 'phone' : 'email'
  return { id: u.id, kind, label: u.email || u.phone || 'Account' }
}

export async function currentSession() {
  if (!supabase) return null
  const { data, error } = await supabase.auth.getSession()
  if (error) throw error
  return data.session
}

export async function signInWithGoogle() {
  if (!supabase) throw new Error('not-configured')
  // After Google, the user comes back to this same address; Supabase finishes the sign-in.
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin + window.location.pathname },
  })
  if (error) throw error
}

export type Contact = { email: string } | { phone: string }

export function parseContact(raw: string): Contact | null {
  const v = raw.trim()
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return { email: v.toLowerCase() }
  const digits = v.replace(/[\s-]/g, '').replace(/^\+?91/, '')
  if (/^[6-9]\d{9}$/.test(digits)) return { phone: '+91' + digits }
  return null
}

export async function sendCode(c: Contact, createUser: boolean) {
  if (!supabase) throw new Error('not-configured')
  const { error } = await supabase.auth.signInWithOtp({ ...c, options: { shouldCreateUser: createUser } })
  if (error) throw error
}

export async function verifyCode(c: Contact, token: string) {
  if (!supabase) throw new Error('not-configured')
  const { data, error } = 'email' in c
    ? await supabase.auth.verifyOtp({ email: c.email, token, type: 'email' })
    : await supabase.auth.verifyOtp({ phone: c.phone, token, type: 'sms' })
  if (error) throw error
  return data.session
}

export async function signOutEverywhere() {
  if (supabase) await supabase.auth.signOut()
}
