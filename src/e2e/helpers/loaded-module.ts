// ============================================================
// Which module a request loads, on the built app and on the dev server
// ============================================================
//
// A spec that holds a module back until it is asked for finds it by its file
// name. The build calls it `DrummerSeatView-B1x9_kQz.js` and the dev server
// `DrummerSeatView.tsx`: with only the built name, such a spec fails on the dev
// server where it waits for the module, and passes unseen where it waits for
// none.

/** Whether `url` is the script of the module `name`, built or not. */
export function loadsModule(url: string, name: string): boolean {
  const file = new URL(url).pathname.split('/').at(-1) ?? ''
  return (
    file.startsWith(name) &&
    /^(?:-[\w-]+)?\.(?:js|tsx?)$/u.test(file.slice(name.length))
  )
}
