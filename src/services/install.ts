// "Add to home screen": on the hosted site (not inside Claude's preview), tell the phone that Sahchari
// can be installed like an app, and keep the phone's install offer so a button can show it.
import { DEMO_ONLY } from '../config/appConfig'

type InstallPrompt = Event & { prompt(): Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }
let offer: InstallPrompt | null = null
const listeners = new Set<(can: boolean) => void>()
const tell = () => listeners.forEach((f) => f(!!offer))

export function setUpInstall() {
  if (DEMO_ONLY || !import.meta.env.PROD) return
  const add = (rel: string, href: string) => { const l = document.createElement('link'); l.rel = rel; l.href = href; document.head.appendChild(l) }
  add('manifest', '/manifest.webmanifest')
  add('apple-touch-icon', '/icons/apple-touch-icon.png')
  const m = document.createElement('meta'); m.name = 'apple-mobile-web-app-capable'; m.content = 'yes'; document.head.appendChild(m)
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {})
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); offer = e as InstallPrompt; tell() })
  window.addEventListener('appinstalled', () => { offer = null; tell() })
}
/** Calls f(true) while the phone offers to install Sahchari. */
export function onInstallOffer(f: (can: boolean) => void) { listeners.add(f); f(!!offer); return () => { listeners.delete(f) } }
/** Show the phone's own "Install Sahchari?" box. */
export async function askInstall() {
  if (!offer) return false
  await offer.prompt()
  const { outcome } = await offer.userChoice
  offer = null; tell()
  return outcome === 'accepted'
}
