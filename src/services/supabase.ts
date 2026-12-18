import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { AUTH_CONFIGURED, SUPABASE_KEY, SUPABASE_URL } from '../config/appConfig'

// Only the publishable key is used in the browser. The service-role key must never be in this app.
export const supabase: SupabaseClient | null = AUTH_CONFIGURED
  ? createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  : null
