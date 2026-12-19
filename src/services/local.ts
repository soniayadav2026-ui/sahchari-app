// Local-first storage. Health records, recordings and documents stay in this browser (IndexedDB).
// Limits (prototype): IndexedDB is NOT encrypted. Anyone with access to this browser profile could read it.
// The PIN is an app lock, not encryption. Production would need device-level encryption.
import { get, set, del, keys } from 'idb-keyval'
import { emptyData, type AppData, type Prefs } from '../state/types'

const PREFS = 'sahchari:prefs'
const LAST = 'sahchari:lastAccount'
const dataKey = (acc: string) => `sahchari:data:${acc}`
const blobKey = (id: string) => `sahchari:blob:${id}`

export async function loadPrefs(): Promise<Prefs> {
  return (await get<Prefs>(PREFS)) ?? { lang: 'en', voice: false }
}
export const savePrefs = (p: Prefs) => set(PREFS, p)

export async function loadData(acc: string): Promise<AppData> {
  const d = await get<AppData>(dataKey(acc))
  return d ? { ...emptyData(), ...d } : emptyData()
}
export const saveData = (acc: string, d: AppData) => set(dataKey(acc), d)

export const saveBlob = (id: string, b: Blob) => set(blobKey(id), b)
export const loadBlob = (id: string) => get<Blob>(blobKey(id))

export async function resetAccount(acc: string, d?: AppData) {
  // Delete this account's records and every blob (recording, photo, voice note) they point to.
  const data = d ?? (await get<AppData>(dataKey(acc)))
  const ids = [data?.visit?.recordingId, data?.share?.noteId, ...(data?.docs ?? []).map((x) => x.imageId)].filter(Boolean) as string[]
  await Promise.all(ids.map((id) => del(blobKey(id))))
  await del(dataKey(acc))
}

type Last = { id: string; kind: string; label: string; name?: string; active: boolean }
export const rememberAccount = (acc: Last) => set(LAST, acc)
export const lastAccount = () => get<Last>(LAST)
export async function markSignedOut() { const a = await get<Last>(LAST); if (a) await set(LAST, { ...a, active: false }) }
export const forgetLastAccount = () => del(LAST)
export const allKeys = () => keys()
