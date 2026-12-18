// Real audio recording with the browser's MediaRecorder. The audio is kept in IndexedDB on this device.
// Nothing is uploaded. The microphone only opens after the user taps to start.
export const recordingSupported = () => typeof window !== 'undefined' && 'MediaRecorder' in window && !!navigator.mediaDevices?.getUserMedia

export interface Recorder {
  start(): void; pause(): void; resume(): void
  stop(): Promise<Blob>
  level(): number // 0..1 live loudness, for the waveform
  state(): RecordingState
  cancel(): void
}

export async function openRecorder(): Promise<Recorder> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
  const ctx = new AudioContext()
  const analyser = ctx.createAnalyser()
  analyser.fftSize = 256
  ctx.createMediaStreamSource(stream).connect(analyser)
  const buf = new Uint8Array(analyser.frequencyBinCount)
  const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find((m) => MediaRecorder.isTypeSupported?.(m))
  const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined)
  const chunks: Blob[] = []
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data)
  const close = () => { stream.getTracks().forEach((t) => t.stop()); ctx.close().catch(() => {}) }
  return {
    start: () => rec.start(1000),
    pause: () => rec.state === 'recording' && rec.pause(),
    resume: () => rec.state === 'paused' && rec.resume(),
    state: () => rec.state,
    level() {
      analyser.getByteTimeDomainData(buf)
      let peak = 0
      for (const v of buf) peak = Math.max(peak, Math.abs(v - 128))
      return Math.min(1, peak / 64)
    },
    stop: () => new Promise<Blob>((res) => {
      rec.onstop = () => { close(); res(new Blob(chunks, { type: rec.mimeType || 'audio/webm' })) }
      if (rec.state !== 'inactive') rec.stop(); else { close(); res(new Blob(chunks)) }
    }),
    cancel() { try { if (rec.state !== 'inactive') rec.stop() } catch { /* already stopped */ } close() },
  }
}
