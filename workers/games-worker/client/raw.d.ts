// A page's markup as text, for the tests that mount it (Vite's `?raw`).
declare module '*.html?raw' {
  const markup: string
  export default markup
}
