// ============================================================
// The languages a build carries
// ============================================================
//
// Each build names the languages it offers in one define,
// `__SHIPPED_LOCALES__`, which src/lib/i18n/locale.ts reads: English, each
// language whose translation is complete and reviewed, and in a test build
// the languages being translated and the pseudo-language. The native build
// takes its list from the LOCALES row of apps/mercurypitch/store-contents.mjs;
// the web's is below.

/** The web build's languages: English alone until the web is translated. */
export const WEB_LOCALES = Object.freeze(['en'])
