// What the tests of the real pages read: a page as text, and the script that
// stands in for YouTube's.

declare module '*.html?raw' {
  const text: string
  export default text
}

declare module '*/fake-youtube.mjs' {
  export const FAKE_YT: string
}
