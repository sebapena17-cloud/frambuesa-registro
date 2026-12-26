'use strict';
// v158: en la reunión todas las voces suenan igual de fuertes. La IA manda a unos más bajo que a otros y se apaga al final de las frases,
// y el iPhone además baja lo que suena mientras el micrófono está prendido. Aquí se sube lo bajo y se frena lo alto, de a 20 milésimas.
const META158 = -14;   // qué tan fuerte queda la voz, en decibeles
function nivela158(t, i) {
  const C = t.niv = t.niv || []; for (let n = C.length; n <= i; n++) C.push(uno158(t, t.pcm[n], t.pcm[n + 1])); return C[i];
}
function uno158(t, d, sig) {
  const F = 480, o = new Float32Array(d.length), db = a => 10 * Math.log10(a + 1e-10), pico = (x, a) => { let p = 0; if (x) for (let j = a; j < Math.min(a + F, x.length); j++) p = Math.max(p, Math.abs(x[j])); return p; };
  const N = t.n158 = t.n158 || { e: (NIV158[t.k] || -20), g: Math.min(12, META158 - (NIV158[t.k] || -20)), a: 0 }; if (!N.a) N.a = 10 ** (N.g / 20);
  for (let a = 0; a < d.length; a += F) {
    const z = Math.min(a + F, d.length); let q = 0; for (let j = a; j < z; j++) q += d[j] * d[j]; const l = db(q / (z - a));
    // Los silencios no se suben: ahí se queda la fuerza que traía
    if (l > -46) { N.e += (l - N.e) * (l > N.e ? .16 : .07); N.g += (Math.max(-5, Math.min(15, META158 - N.e)) - N.g) * .35; }
    const p = Math.max(pico(d, a), z < d.length ? pico(d, z) : pico(sig, 0)), b = Math.min(10 ** (N.g / 20), p > .001 ? .93 / p : 99);
    for (let j = a; j < z; j++) { const g = N.a + (b - N.a) * (j - a + 1) / (z - a); o[j] = Math.max(-.97, Math.min(.97, d[j] * g)); } N.a = b;
  }
  NIV158[t.k] = N.e; return o;
}
const NIV158 = {};   // cómo venía hablando cada uno, para partir ya parejo
