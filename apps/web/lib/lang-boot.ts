import { STORAGE_KEY } from "@sonora/i18n";

/** Runs before hydration so `<html lang>` is right for screen readers from the first paint. */
export const LANG_BOOT_SCRIPT = `(function(){try{var s=localStorage.getItem(${JSON.stringify(STORAGE_KEY)});var m={en:"en-GB",cs:"cs",de:"de"};var l=m[s]?s:null;if(!l){var n=navigator.languages||[navigator.language];for(var i=0;i<n.length;i++){var b=String(n[i]).toLowerCase().split("-")[0];if(m[b]){l=b;break;}}}document.documentElement.lang=m[l||"en"];}catch(e){}})();`;
