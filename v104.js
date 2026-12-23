'use strict';
// v104: entrada directa para la secretaria. El link termina en #entrar: muestra solo su correo y el código, sin buscar nada en la app.
const LINK104 = location.origin + location.pathname + '#entrar';
function pantallaEntrar104() {
  if ($('#ent104')) return;
  document.body.insertAdjacentHTML('beforeend', `<div id="ent104" role="dialog" aria-modal="true" aria-labelledby="ent104t"><form onsubmit="event.preventDefault();paso104()">
    <img src="icon-192.png" alt="" width="72" height="72"><h1 id="ent104t">Mi Frambuesa</h1><p id="ent104p">Escribe tu correo y te mandamos un código para entrar.</p>
    <label for="nbMail">Tu correo</label><input id="nbMail" class="ro-ok" type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false">
    <div id="nbCod" style="display:none"><label for="nbC">Código que te llegó</label><input id="nbC" class="ro-ok" inputmode="numeric" autocomplete="one-time-code" maxlength="10"></div>
    <p id="nbAviso" role="status"></p><button class="btn p ro-ok" id="ent104b">Mandar código</button>
    <button type="button" class="btn ro-ok" id="ent104r" hidden onclick="reenviar104()">Mandar otro código</button></form></div>`);
  const m = localStorage.getItem('fr-mail'); if (m) $('#nbMail').value = m;
  $('#nbC').addEventListener('input', e => { const c = e.target.value.replace(/\D/g, ''); e.target.value = c; if (c.length === 8) paso104(); });
}
const conCodigo104 = () => $('#nbCod').style.display !== 'none';
let OCUP104 = false;
async function paso104() {
  if (OCUP104) return; OCUP104 = true; const b = $('#ent104b'), cod = conCodigo104(); b.disabled = true; b.textContent = cod ? 'Entrando' : 'Mandando';
  try {
    if (cod) await verificarCodigo(); else { $('#nbMail').value = $('#nbMail').value.trim().toLowerCase(); await mandarCodigo(); }
  } catch (e) { avisoEntrar('No hay internet. Revisa la señal y prueba de nuevo.'); }
  OCUP104 = false; if (!$('#ent104')) return; b.disabled = false;
  if (conCodigo104()) {
    b.textContent = 'Entrar'; $('#nbMail').readOnly = true; $('#ent104p').textContent = 'Revisa tu correo y escribe el código. Llega de parte de "Mi Negocio de Carbón".';
    if (!cod) { localStorage.setItem('fr-mail', $('#nbMail').value); $('#nbC').focus(); setTimeout(() => { if ($('#ent104r')) $('#ent104r').hidden = false; }, 60000); }
  } else b.textContent = 'Mandar código';
}
function reenviar104() { $('#nbCod').style.display = 'none'; $('#nbC').value = ''; $('#nbMail').readOnly = false; $('#ent104r').hidden = true; paso104(); }
const _ini104 = nbIniciar;
nbIniciar = async function () {
  const r = await _ini104.apply(this, arguments), e = $('#ent104'); if (!e) return r;
  if (NB.rol) { e.remove(); ir('inicio'); }
  else if (NB.email && /no tiene acceso/.test(NB.error)) avisoEntrar('Este correo no tiene acceso. Pídele a Sebastián que revise que esté bien escrito.');
  return r;
};
if (location.hash === '#entrar') pantallaEntrar104();
window.addEventListener('hashchange', () => { if (location.hash === '#entrar' && !NB.rol) pantallaEntrar104(); });
// En "Acceso de la secretaria": mandarle el link con las instrucciones
async function mandarLink104() {
  const t = `Para ver la app de la frambuesa: abre este link, escribe tu correo y después el código que te llega.\n${LINK104}`;
  try { if (navigator.share) return await navigator.share({ text: t }); await navigator.clipboard.writeText(t); toast('Link copiado'); } catch (e) { if (e.name !== 'AbortError') prompt('Copia el link', LINK104); }
}
const _hs104 = hojaSecretaria;
hojaSecretaria = async function () {
  await _hs104.apply(this, arguments); const h = $('#sheetIn'); [...h.querySelectorAll('p.sub')].filter(p => /Después ella abre/.test(p.textContent)).forEach(p => { p.outerHTML = '<p class="sub">Después mándale el link: escribe su correo, el código que le llega, y queda adentro.</p><button class="btn" onclick="mandarLink104()">Mandarle el link para entrar</button>'; });
};
document.head.insertAdjacentHTML('beforeend', `<style>#ent104{position:fixed;inset:0;z-index:85;background:var(--bg);color:var(--tx);overflow:auto;display:grid;place-items:center;padding:24px 20px calc(24px + env(safe-area-inset-bottom))}#ent104 form{width:100%;max-width:380px}#ent104 img{border-radius:18px;display:block}#ent104 h1{margin:18px 0 6px;font-size:28px}#ent104 p{font-size:17px;line-height:1.45;margin:0 0 14px;color:var(--tx2)}#ent104 #nbAviso{margin:12px 2px;min-height:1px}#ent104 #nbC{font-size:26px;letter-spacing:.18em;text-align:center}#ent104 [hidden]{display:none!important}#ent104 input[readonly]{opacity:.65}#toast{z-index:95}</style>`);
