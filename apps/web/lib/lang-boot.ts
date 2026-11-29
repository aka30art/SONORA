import { STORAGE_KEY } from "@sonora/i18n";

/** Runs before hydration so `<html lang>` is right for screen readers from the first paint. */
export const LANG_BOOT_SCRIPT = `(function(){try{var s=localStorage.getItem(${JSON.stringify(STORAGE_KEY)});var m={en:"en-GB",cs:"cs",de:"de"};var l=m[s]?s:null;if(!l){var n=navigator.languages||[navigator.language];for(var i=0;i<n.length;i++){var b=String(n[i]).toLowerCase().split("-")[0];if(m[b]){l=b;break;}}}document.documentElement.lang=m[l||"en"];}catch(e){}})();`;

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
/**
 * Old path-style links (`/studio/:id`, `/projects/:id`) go to the static query-string routes.
 * Only matches a path that ends in an id, so the real `/studio/` and `/projects/` pages are untouched.
 */
export const LEGACY_REDIRECT_SCRIPT = `(function(){var m=location.pathname.match(/\\/(studio|projects)\\/([A-Za-z0-9_-]+)\\/?$/);if(m){location.replace(${JSON.stringify(BASE)}+(m[1]==="studio"?"/studio/?id=":"/project/?id=")+encodeURIComponent(m[2])+location.hash);}})();`;
