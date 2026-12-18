// Fingerprint or face unlock, using the phone's own screen lock check (WebAuthn, the same standard as passkeys).
// Like the PIN, this is only an app lock on this device: the fingerprint never leaves the phone and Sahchari
// never sees it. Nothing is sent to a server.
// Inside Claude's preview window the browser blocks this check, so the demo builds use a clearly labelled
// pretend check there instead.
import { DEMO_ONLY } from '../config/appConfig'

const b64 = (b: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const unb64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
const rand = (n: number) => crypto.getRandomValues(new Uint8Array(n))

export const PRETEND_ID = 'demo-pretend'

/** True when this phone can check a fingerprint or face (or, in a demo build, always: a pretend check). */
export async function bioAvailable(): Promise<boolean> {
  if (await realAvailable()) return true
  return DEMO_ONLY
}
/** 'real' = the phone checks; 'pretend' = demo stand-in; null = not offered. */
export async function bioKind(): Promise<'real' | 'pretend' | null> {
  if (await realAvailable()) return 'real'
  return DEMO_ONLY ? 'pretend' : null
}
async function realAvailable() {
  // Inside a frame (Claude's preview window) the browser blocks the check, so the demo uses the pretend one.
  if (DEMO_ONLY && window.self !== window.top) return false
  try {
    return !!window.PublicKeyCredential && window.isSecureContext && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()
  } catch { return false }
}

/** Ask the phone to check her fingerprint or face once and remember a key for it. Returns the key's id. */
export async function bioRegister(name: string): Promise<string> {
  if (!(await realAvailable())) {
    if (DEMO_ONLY) return PRETEND_ID
    throw new Error('unavailable')
  }
  const cred = await navigator.credentials.create({
    publicKey: {
      challenge: rand(32),
      rp: { name: 'Sahchari' },
      user: { id: rand(16), name: name || 'Sahchari', displayName: name || 'Sahchari' },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' },
      timeout: 60000,
    },
  }) as PublicKeyCredential | null
  if (!cred) throw new Error('cancelled')
  return b64(cred.rawId)
}

/** Ask the phone to check her fingerprint or face. True when the phone says it is her. */
export async function bioCheck(id: string): Promise<boolean> {
  if (id === PRETEND_ID) return DEMO_ONLY
  try {
    const got = await navigator.credentials.get({
      publicKey: { challenge: rand(32), allowCredentials: [{ type: 'public-key', id: unb64(id) }], userVerification: 'required', timeout: 60000 },
    })
    return !!got
  } catch { return false }
}
