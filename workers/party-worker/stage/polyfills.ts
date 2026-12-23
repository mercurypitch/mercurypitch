// Built-ins the app's stage code uses and an older TV lacks. Imported first.

/* eslint-disable no-extend-native -- the point of this file */

if (typeof Array.prototype.at !== 'function') {
  Object.defineProperty(Array.prototype, 'at', {
    configurable: true,
    writable: true,
    value(this: unknown[], index: number): unknown {
      const from = Math.trunc(index) || 0
      return this[from < 0 ? this.length + from : from]
    },
  })
}
if (typeof String.prototype.padStart !== 'function') {
  Object.defineProperty(String.prototype, 'padStart', {
    configurable: true,
    writable: true,
    value(this: string, length: number, fill = ' '): string {
      let padding = ''
      while (padding.length < length - this.length) padding += fill
      return padding.slice(0, Math.max(0, length - this.length)) + this
    },
  })
}
if (typeof String.prototype.trimEnd !== 'function') {
  Object.defineProperty(String.prototype, 'trimEnd', {
    configurable: true,
    writable: true,
    value(this: string): string {
      return this.replace(/\s+$/, '')
    },
  })
}

export {}
