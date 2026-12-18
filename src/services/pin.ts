// The 4-digit PIN is an extra app lock on a shared phone. It is not a password and does not encrypt data.
const enc = new TextEncoder()
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('')

export async function hashPin(pin: string, salt?: string) {
  const s = salt ?? hex(crypto.getRandomValues(new Uint8Array(16)).buffer as ArrayBuffer)
  const key = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(s), iterations: 150000, hash: 'SHA-256' }, key, 256)
  return { hash: hex(bits), salt: s }
}
export async function checkPin(pin: string, hash?: string, salt?: string) {
  if (!hash || !salt) return false
  return (await hashPin(pin, salt)).hash === hash
}
