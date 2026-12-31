// ============================================================
// The Language screen's words, which the website's row shares
// ============================================================
//
// They are in src/components, as nothing under src/ may import from this app.
// The screens here read them through this file, in the place the words had:
// the bundle orders its modules by the imports, and so stays as it was.

export { LANGUAGE } from '@/components/language.messages'
