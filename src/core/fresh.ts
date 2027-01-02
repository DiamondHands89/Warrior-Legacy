/** Phones like to show an old copy of a page, above all one on the home screen. So the game asks whether there is a newer one, and loads that. */
const MINE = '__BUILD__', KEY = 'warrior-legacy-fresh', NAME = /^[0-9a-f]{8}$/;
let told = '';
/** `free`: whether nothing would be lost by loading the page again now. `tell` is called once for each new version when something would. */
export async function fresh(free: () => boolean, tell?: () => void) {
  if (!/^http/.test(location.protocol) || !NAME.test(MINE)) return; let v = ''; try { v = (await (await fetch('version.json?' + Date.now(), { cache: 'no-store' })).json()).v; } catch { return; /* no connection, or a copy that stands alone */ }
  if (!NAME.test(v) || v === MINE) return; if (!free()) { if (told !== v) { told = v; tell?.(); } return; }
  // Once for each version: if the old one comes back all the same, it is left at that
  try { if (sessionStorage.getItem(KEY) === v) return; sessionStorage.setItem(KEY, v); } catch { return; } const u = new URL(location.href); u.searchParams.set('v', v); location.replace(u.href);
}
