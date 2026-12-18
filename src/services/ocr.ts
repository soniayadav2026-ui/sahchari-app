// Reads the text in a photo ON THIS PHONE with Tesseract (free, open source). The photo is never uploaded.
// The first time, Tesseract downloads its reading files (English + Hindi) once; the browser then keeps them.
// Works well for clear printed prescriptions; handwriting is often not readable.

/** The text in an image, or '' if it could not be read (no image, no network for the first download, timeout). */
export async function readImageText(file: File, timeoutMs = 90000): Promise<string> {
  if (!file.type.startsWith('image/')) return ''
  const work = (async () => {
    const { createWorker } = await import('tesseract.js')
    const worker = await createWorker(['eng', 'hin'])
    try { return (await worker.recognize(file)).data.text || '' } finally { await worker.terminate() }
  })()
  const timeout = new Promise<string>((r) => setTimeout(() => r(''), timeoutMs))
  try { return await Promise.race([work, timeout]) } catch { return '' }
}
