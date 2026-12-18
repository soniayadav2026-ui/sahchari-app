// Settings that are still being decided live here, so they can change without touching screens.
// Anything marked TBD is NOT final: see the "Still to decide" list in the User journey.

export const SUBSCRIPTION = {
  trialDays: 14, // Example only. Final trial length: [TBD]
  plans: {
    monthly: { priceLabel: '₹[TBD] / month', priceLabelHi: '₹[TBD] / महीना', months: 1 },
    yearly: { priceLabel: '₹[TBD] / year', priceLabelHi: '₹[TBD] / साल', months: 12 },
  },
  autoRenew: null as null | boolean, // Renewal rule: [TBD]
  paymentsEnabled: false, // No real payments in the prototype.
}

// The nine journey stages. Labels are design suggestions and can be changed here.
export const STAGES = [
  { id: 1, en: 'Begin your journey', hi: 'अपनी यात्रा शुरू करें', screen: 'home' },
  { id: 2, en: 'Understand your body', hi: 'अपने शरीर को समझें', screen: 'life' },
  { id: 3, en: 'Prepare for your visit', hi: 'डॉक्टर से मिलने की तैयारी', screen: 'kit' },
  { id: 4, en: 'Meet your doctor', hi: 'डॉक्टर से मिलें', screen: 'visit' },
  { id: 5, en: 'Understand the advice', hi: 'सलाह को समझें', screen: 'summary' },
  { id: 6, en: 'Upload medical records', hi: 'मेडिकल रिकॉर्ड अपलोड करें', screen: 'rx' },
  { id: 7, en: 'Your care plan', hi: 'आपकी देखभाल योजना', screen: 'plan' },
  { id: 8, en: 'Build healthy habits', hi: 'अच्छी आदतें बनाएँ', screen: 'reminders' },
  { id: 9, en: 'See your progress', hi: 'अपनी प्रगति देखें', screen: 'progress' },
] as const

export const DEMO_ONLY = import.meta.env.VITE_DEMO_ONLY === 'true'
/** Phone version: never switch to the web layout. */
export const PHONE_ONLY = import.meta.env.VITE_LAYOUT === 'phone'
export const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined) || ''
export const SUPABASE_KEY = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined) || ''
export const AUTH_CONFIGURED = !DEMO_ONLY && !!SUPABASE_URL && !!SUPABASE_KEY

// Phone codes need an SMS provider (for example Twilio) switched on in Supabase.
// Set VITE_PHONE_AUTH=true only after that is done, or the code will never arrive.
export const PHONE_AUTH_ENABLED = AUTH_CONFIGURED && import.meta.env.VITE_PHONE_AUTH === 'true'
