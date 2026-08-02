import { LIGHT_STOPS, STOPS } from '@/lib/site.config'

/**
 * Runs before first paint, as the first child of <body>.
 *
 * Everything the visitor has chosen lives in storage, which the server cannot
 * read — so without this the server's guess (gate up, ember palette, ambient
 * inspect) paints first and hydration corrects it a frame later. That correction
 * is visible: a flash of the terminal on every refresh, and a colour swap for
 * anyone who moved the dial.
 *
 * This applies the stored state to the DOM directly, before anything renders.
 * React then hydrates into the same state via useSyncExternalStore.
 */
export function NoFlash() {
  const script = `
(function(){
  try {
    var S = ${JSON.stringify(STOPS)};
    var LIGHT = ${JSON.stringify(LIGHT_STOPS)};
    var root = document.documentElement;

    var i = parseInt(localStorage.getItem('pp.stop'), 10);
    if (i >= 0 && i < S.length) {
      var s = S[i];
      ['void','void2','panel','bone','accent','sig','olive'].forEach(function(k){
        root.style.setProperty('--' + k, s[k]);
      });
      root.dataset.stop = s.key;
      root.style.colorScheme = LIGHT.indexOf(s.key) >= 0 ? 'light' : 'dark';
    }

    var m = localStorage.getItem('pp.inspect');
    if (m === 'ambient' || m === 'full' || m === 'off') document.body.dataset.inspect = m;

    // already booted this session → the gate must never paint
    if (sessionStorage.getItem('pp.booted')) root.dataset.booted = '1';
  } catch (e) {}
})();`
  return <script dangerouslySetInnerHTML={{ __html: script }} />
}
