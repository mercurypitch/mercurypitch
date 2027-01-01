// ============================================================
// A ZIP archive written a piece at a time
// ============================================================

import * as fflate from 'fflate'

/** Incremental ZIP writer. Input audio is read and compressed one stream chunk
 * at a time, so a seven-part band export does not retain every source WAV at
 * once. Compressed output chunks remain in memory until they become the final
 * downloadable Blob. */
export class StreamingZipArchive {
  private readonly chunks: ArrayBuffer[] = []
  private zip!: fflate.Zip
  private readonly result: Promise<Blob>
  private failure: Error | null = null

  constructor() {
    this.result = new Promise<Blob>((resolve, reject) => {
      this.zip = new fflate.Zip((error, chunk, final) => {
        if (error !== null) {
          this.failure = error
          reject(error)
          return
        }
        if (chunk !== null) {
          const copy = chunk.slice()
          this.chunks.push(copy.buffer as ArrayBuffer)
        }
        if (final) {
          resolve(new Blob(this.chunks, { type: 'application/zip' }))
        }
      })
    })
  }

  private entry(name: string): fflate.ZipDeflate {
    if (this.failure !== null) throw this.failure
    const entry = new fflate.ZipDeflate(name, { level: 6 })
    this.zip.add(entry)
    return entry
  }

  addBytes(name: string, bytes: Uint8Array): void {
    const entry = this.entry(name)
    entry.push(bytes, true)
    if (this.failure !== null) throw this.failure
  }

  async addBlob(name: string, blob: Blob): Promise<void> {
    const entry = this.entry(name)
    if (typeof blob.stream === 'function') {
      const reader = blob.stream().getReader()
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        entry.push(value, false)
        if (this.failure !== null) throw this.failure
      }
      entry.push(new Uint8Array(0), true)
    } else {
      // Older test/browser Blob implementations have no stream(). This keeps
      // compatibility while modern browsers take the chunked-input path.
      entry.push(new Uint8Array(await blob.arrayBuffer()), true)
    }
    if (this.failure !== null) throw this.failure
  }

  finish(): Promise<Blob> {
    this.zip.end()
    return this.result
  }
}
