// Share card: drawn as a picture on this device, then handed to the phone's own share sheet
// (WhatsApp, SMS, etc.). If sharing files isn't supported, the picture is downloaded instead.
// We report only what actually happened: shared, cancelled, saved, or failed.

export interface CardContent { title: string; intro: string; signs: string[]; body: string; helps: string; foot: string; urgent: boolean }

function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lh: number) {
  const words = text.split(' ')
  let line = ''
  for (const w of words) {
    const t = line ? line + ' ' + w : w
    if (ctx.measureText(t).width > max && line) { ctx.fillText(line, x, y); y += lh; line = w } else line = t
  }
  if (line) { ctx.fillText(line, x, y); y += lh }
  return y
}

export async function renderCard(c: CardContent): Promise<Blob> {
  const W = 1080, H = 1350
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H
  const ctx = cv.getContext('2d')!
  await document.fonts?.ready
  ctx.fillStyle = '#FBF7F0'; ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = c.urgent ? '#B3261E' : '#0E6B6B'; ctx.fillRect(0, 0, W, 24)
  const font = (w: number, s: number) => `${w} ${s}px "Noto Sans", "Noto Sans Devanagari", system-ui, sans-serif`
  ctx.fillStyle = '#0A4F4F'; ctx.font = font(600, 40); ctx.fillText('Sahchari · सहचरी', 80, 120)
  ctx.fillStyle = c.urgent ? '#7A1A14' : '#0A4F4F'; ctx.font = font(700, 64)
  let y = wrap(ctx, c.title, 80, 240, W - 160, 78) + 20
  ctx.fillStyle = '#1B2626'; ctx.font = font(400, 38)
  y = wrap(ctx, c.intro, 80, y, W - 160, 52) + 10
  for (const s of c.signs) { ctx.fillStyle = '#F2A93B'; ctx.beginPath(); ctx.arc(98, y - 12, 10, 0, 7); ctx.fill(); ctx.fillStyle = '#1B2626'; y = wrap(ctx, s, 130, y, W - 210, 52) + 6 }
  y += 20; y = wrap(ctx, c.body, 80, y, W - 160, 52) + 20
  ctx.font = font(600, 38); y = wrap(ctx, c.helps, 80, y, W - 160, 52)
  ctx.fillStyle = '#4A5959'; ctx.font = font(400, 32); wrap(ctx, c.foot, 80, H - 90, W - 160, 44)
  return new Promise((res) => cv.toBlob((b) => res(b!), 'image/png'))
}

export type ShareOutcome = 'shared' | 'cancelled' | 'downloaded' | 'failed'

type DownloadsNS = { save: (r: { filename: string; data: Blob }) => Promise<{ status: string }> }
type ClaudeHost = { use?: (name: string) => Promise<unknown> }

/** Inside the Claude artifact viewer a plain download does nothing; its own save (with a confirmation) is used instead. */
async function viewerDownloads(): Promise<DownloadsNS | null | undefined> {
  const host = (window as unknown as { claude?: ClaudeHost }).claude
  if (!host?.use) return undefined // not inside the viewer
  const timeout = new Promise<null>((r) => setTimeout(() => r(null), 8000))
  const ns = (await Promise.race([host.use('downloads'), timeout])) as DownloadsNS | null
  return ns && typeof ns.save === 'function' ? ns : null
}

export async function shareFiles(files: File[], text: string): Promise<ShareOutcome> {
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean }
  if (nav.share && nav.canShare?.({ files })) {
    try { await nav.share({ files, text }); return 'shared' } catch (e) { if ((e as Error).name === 'AbortError') return 'cancelled' }
  }
  return saveFiles(files)
}

/** Save files to the phone or computer, without the share menu. Inside the Claude viewer, its own save is used. */
export async function saveFiles(files: File[]): Promise<ShareOutcome> {
  const dl = await viewerDownloads()
  if (dl === undefined) { for (const f of files) download(f, f.name); return 'downloaded' }
  if (dl === null) return 'failed'
  let saved = false
  for (const f of files) {
    try { const r = await dl.save({ filename: f.name, data: f }); if (r.status === 'saved') saved = true }
    catch (e) { const code = (e as { code?: string }).code; if (code === 'declined') return saved ? 'downloaded' : 'cancelled'; if (!saved) return 'failed' }
  }
  return saved ? 'downloaded' : 'failed'
}

export function download(b: Blob, name: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(b); a.download = name
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 4000)
}
