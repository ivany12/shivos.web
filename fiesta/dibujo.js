/* Editor de memes para el celu: dibujar, stickers, foto propia, textos y globitos que se mueven. */
import { STICKERS } from './juego.js';

const W = 600, Hh = 750;
const COLORES = ['#000000', '#ffffff', '#F1BB00', '#ff3b30', '#2f6bff', '#2ecc71', '#8b4513', '#f4c7a1', '#ff7ac8', '#888888'];
const GROSOR = [6, 14, 30];
const cacheImg = {};
function cargarImg(src) {
  if (cacheImg[src]) return cacheImg[src];
  const im = new Image(); im.src = src; cacheImg[src] = im; return im;
}

/* El estado de cada ronda queda en memoria, así si vuelve a editar no pierde nada. */
const estados = {};
export function estadoRonda(clave) {
  return estados[clave] || (estados[clave] = { trazos: [], stickers: [], arriba: '', abajo: '', hist: [] });
}

export function montarEditor(cont, clave, alListo) {
  const E = estadoRonda(clave);
  let color = '#000000', grosor = GROSOR[1], goma = false, sel = null, accion = null;
  cont.innerHTML = `
  <div class="ed">
    <div class="lienzo"><canvas width="${W}" height="${Hh}"></canvas>
      <div class="selbar" hidden><button data-s="-">➖</button><button data-s="+">➕</button><button data-s="f" class="soloGlobo">↔️</button><button data-s="x">🗑️</button></div></div>
    <div class="fila-ed colores">${COLORES.map(c => `<button class="col ${c === color ? 'on' : ''}" data-c="${c}" style="background:${c}"></button>`).join('')}</div>
    <div class="fila-ed herr">
      ${GROSOR.map((g, i) => `<button class="gro ${g === grosor ? 'on' : ''}" data-g="${g}"><i style="width:${6 + i * 6}px;height:${6 + i * 6}px"></i></button>`).join('')}
      <button class="h" data-h="goma">🧽 Goma</button><button class="h" data-h="undo">↩️</button><button class="h" data-h="clear">🗑️</button>
    </div>
    <p class="lbl">Stickers <span class="mut">(tocá para sumar, arrastralos para mover)</span></p>
    <div class="stk">${STICKERS.map((s, i) => `<button data-k="${i}">${s.img ? `<img src="${s.img}" alt="">` : s.e}</button>`).join('')}
      <label class="foto">📷<span>Tu foto</span><input type="file" accept="image/*" hidden></label></div>
    <p class="lbl">Texto <span class="mut">(escribí y elegí cómo ponerlo; después lo movés con el dedo)</span></p>
    <div class="txts"><input id="tNuevo" maxlength="80" placeholder="Escribí acá…">
      <div class="botones-txt"><button id="addTxt">➕ Texto de meme</button><button id="addGlobo">💬 Globito</button></div></div>
  </div>`;
  const cv = cont.querySelector('canvas'), cx = cv.getContext('2d');
  const selbar = cont.querySelector('.selbar');
  const tN = cont.querySelector('#tNuevo');
  const ponerTexto = tipo => {
    const t = tN.value.trim(); if (!t) { tN.focus(); tN.placeholder = 'Primero escribí algo acá…'; return; }
    const it = tipo === 'globo' ? { globo: true, txt: t, size: 34, x: W / 2, y: Hh * .3, w: 10, h: 10, flip: false } : { txt: t, size: 58, x: W / 2, y: E.stickers.some(z => z.txt && !z.globo) ? Hh - 90 : 80, w: 10, h: 10 };
    tN.value = ''; tN.blur(); agregar(it);
  };
  cont.querySelector('#addTxt').onclick = () => ponerTexto('texto');
  cont.querySelector('#addGlobo').onclick = () => ponerTexto('globo');

  const pt = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * Hh / r.height }; };
  const hit = p => { for (let i = E.stickers.length - 1; i >= 0; i--) { const s = E.stickers[i]; if (Math.abs(p.x - s.x) <= s.w / 2 && Math.abs(p.y - s.y) <= s.h / 2) return s; } return null; };

  cv.addEventListener('pointerdown', e => {
    e.preventDefault(); cv.setPointerCapture(e.pointerId);
    const p = pt(e), s = hit(p);
    if (s) { sel = s; accion = { tipo: 'mover', s, dx: p.x - s.x, dy: p.y - s.y }; E.stickers.splice(E.stickers.indexOf(s), 1); E.stickers.push(s); }
    else { sel = null; const t = { c: goma ? '#ffffff' : color, w: goma ? grosor * 2 : grosor, pts: [p] }; E.trazos.push(t); E.hist.push({ tipo: 'trazo' }); accion = { tipo: 'trazo', t }; }
    dibujar();
  });
  cv.addEventListener('pointermove', e => {
    if (!accion) return; const p = pt(e);
    if (accion.tipo === 'mover') { accion.s.x = p.x - accion.dx; accion.s.y = p.y - accion.dy; }
    else accion.t.pts.push(p);
    dibujar();
  });
  const fin = () => { accion = null; dibujar(); };
  cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', fin);

  selbar.querySelectorAll('button').forEach(b => b.onclick = () => {
    if (!sel) return;
    if (b.dataset.s === 'x') { E.stickers.splice(E.stickers.indexOf(sel), 1); sel = null; }
    else if (b.dataset.s === 'f') sel.flip = !sel.flip;
    else { const f = b.dataset.s === '+' ? 1.2 : 0.83;
      if (sel.txt) sel.size = Math.max(16, Math.min(140, sel.size * f));
      else { sel.w = Math.max(40, Math.min(900, sel.w * f)); sel.h = Math.max(40, Math.min(1100, sel.h * f)); } }
    dibujar();
  });
  cont.querySelectorAll('.col').forEach(b => b.onclick = () => { color = b.dataset.c; goma = false; marcar(); });
  cont.querySelectorAll('.gro').forEach(b => b.onclick = () => { grosor = +b.dataset.g; marcar(); });
  cont.querySelectorAll('.h').forEach(b => b.onclick = () => {
    const h = b.dataset.h;
    if (h === 'goma') { goma = !goma; marcar(); }
    if (h === 'undo') { const u = E.hist.pop(); if (u?.tipo === 'trazo') E.trazos.pop(); if (u?.tipo === 'sticker') { E.stickers = E.stickers.filter(s => s !== u.s); if (sel === u.s) sel = null; } dibujar(); }
    if (h === 'clear') {
      if (!b.dataset.seguro) { b.dataset.seguro = 1; b.textContent = '¿Borrar todo?'; setTimeout(() => { delete b.dataset.seguro; b.textContent = '🗑️'; }, 2500); return; }
      E.trazos = []; E.stickers = []; E.hist = []; sel = null; delete b.dataset.seguro; b.textContent = '🗑️'; dibujar();
    }
  });
  function marcar() {
    cont.querySelectorAll('.col').forEach(b => b.classList.toggle('on', !goma && b.dataset.c === color));
    cont.querySelectorAll('.gro').forEach(b => b.classList.toggle('on', +b.dataset.g === grosor));
    cont.querySelector('[data-h=goma]').classList.toggle('on', goma);
  }
  function agregar(s) { E.stickers.push(s); E.hist.push({ tipo: 'sticker', s }); sel = s; dibujar(); }
  cont.querySelectorAll('.stk button').forEach(b => b.onclick = () => {
    const S = STICKERS[+b.dataset.k];
    if (S.e) return agregar({ e: S.e, x: W / 2, y: Hh / 2, w: 160, h: 160 });
    const im = cargarImg(S.img);
    const poner = () => { const r = im.naturalHeight / im.naturalWidth; agregar({ img: S.img, x: W / 2, y: Hh / 2, w: 260, h: 260 * r }); };
    im.complete && im.naturalWidth ? poner() : im.addEventListener('load', poner, { once: true });
  });
  cont.querySelector('.foto input').onchange = async ev => {
    const f = ev.target.files?.[0]; if (!f) return;
    const url = URL.createObjectURL(f), im = new Image();
    im.onload = () => {
      const k = Math.min(1, 500 / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      const src = c.toDataURL('image/jpeg', .85); const im2 = cargarImg(src);
      const poner = () => agregar({ img: src, x: W / 2, y: Hh / 2, w: 360, h: 360 * c.height / c.width });
      im2.complete && im2.naturalWidth ? poner() : im2.addEventListener('load', poner, { once: true });
      URL.revokeObjectURL(url);
    };
    im.src = url; ev.target.value = '';
  };

  function dibujar(conSel = true) {
    pintar(cx, E);
    if (conSel && sel) {
      cx.save(); cx.setLineDash([10, 8]); cx.lineWidth = 3; cx.strokeStyle = '#F1BB00';
      cx.strokeRect(sel.x - sel.w / 2, sel.y - sel.h / 2, sel.w, sel.h); cx.restore();
    }
    selbar.hidden = !sel;
    selbar.querySelector('.soloGlobo').hidden = !sel?.globo;
    if (sel) { const r = cv.getBoundingClientRect(), k = r.width / W; selbar.style.left = Math.max(0, Math.min(r.width - 140, (sel.x) * k - 70)) + 'px'; selbar.style.top = Math.max(0, (sel.y - sel.h / 2) * k - 44) + 'px'; }
  }
  // Las fotos de stickers pueden terminar de cargar después: redibujar.
  Object.values(cacheImg).forEach(im => im.complete || im.addEventListener('load', () => dibujar(), { once: true }));
  Promise.all([document.fonts?.load('900 60px BC'), document.fonts?.load('500 34px Barlow')]).then(() => dibujar());
  dibujar();

  return {
    vacio: () => !E.trazos.length && !E.stickers.length,
    exportar() {
      sel = null; dibujar(false);
      let q = .72, url = cv.toDataURL('image/jpeg', q);
      while (url.length > 550000 && q > .3) { q -= .12; url = cv.toDataURL('image/jpeg', q); }
      dibujar();
      return url;
    }
  };
}

function pintar(cx, E) {
  cx.fillStyle = '#ffffff'; cx.fillRect(0, 0, W, Hh);
  cx.lineCap = 'round'; cx.lineJoin = 'round';
  for (const t of E.trazos) {
    cx.strokeStyle = t.c; cx.lineWidth = t.w; cx.beginPath();
    t.pts.forEach((p, i) => i ? cx.lineTo(p.x, p.y) : cx.moveTo(p.x, p.y));
    if (t.pts.length === 1) cx.lineTo(t.pts[0].x + .1, t.pts[0].y);
    cx.stroke();
  }
  for (const s of E.stickers) {
    if (s.globo) { globo(cx, s); continue; }
    if (s.txt) { textoMeme(cx, s); continue; }
    if (s.e) { cx.font = `${s.h * .85}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(s.e, s.x, s.y + s.h * .04); }
    else { const im = cacheImg[s.img]; if (im?.complete && im.naturalWidth) cx.drawImage(im, s.x - s.w / 2, s.y - s.h / 2, s.w, s.h); }
  }
}
/* Parte el texto en renglones que entren en el ancho máximo */
function renglones(cx, t, max) {
  const pal = t.split(/\s+/), ls = []; let l = '';
  for (const p of pal) { const prueba = l ? l + ' ' + p : p; if (cx.measureText(prueba).width > max && l) { ls.push(l); l = p; } else l = prueba; }
  ls.push(l); return ls;
}
/* Texto de meme: blanco con borde negro; mide su caja para poder moverlo */
function textoMeme(cx, s) {
  const t = s.txt.toUpperCase();
  cx.font = `900 ${s.size}px BC, Impact, sans-serif`;
  const ls = renglones(cx, t, W - 40), alto = s.size * 1.02;
  const ancho = Math.max(...ls.map(l => cx.measureText(l).width));
  s.w = ancho + 16; s.h = alto * ls.length + 10;
  cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round';
  cx.lineWidth = Math.max(4, s.size / 7); cx.strokeStyle = '#000'; cx.fillStyle = '#fff';
  const y0 = s.y - alto * (ls.length - 1) / 2;
  ls.forEach((l, i) => { cx.strokeText(l, s.x, y0 + i * alto); cx.fillText(l, s.x, y0 + i * alto); });
}
/* Globito de diálogo: burbuja blanca con borde y colita */
function globo(cx, s) {
  cx.font = `700 ${s.size}px Barlow, BC, sans-serif`;
  const ls = renglones(cx, s.txt, 380), alto = s.size * 1.18;
  const ancho = Math.max(...ls.map(l => cx.measureText(l).width));
  const pw = ancho + s.size * 1.4, ph = alto * ls.length + s.size * .9, cola = s.size * 1.1;
  s.w = pw; s.h = ph + cola;
  const x0 = s.x - pw / 2, y0 = s.y - (ph + cola) / 2, r = Math.min(ph / 2, s.size * 1.1);
  cx.save(); cx.lineWidth = Math.max(3, s.size / 9); cx.strokeStyle = '#000'; cx.fillStyle = '#fff'; cx.lineJoin = 'round';
  cx.beginPath();
  cx.moveTo(x0 + r, y0); cx.lineTo(x0 + pw - r, y0); cx.quadraticCurveTo(x0 + pw, y0, x0 + pw, y0 + r);
  cx.lineTo(x0 + pw, y0 + ph - r); cx.quadraticCurveTo(x0 + pw, y0 + ph, x0 + pw - r, y0 + ph);
  const bx = s.flip ? x0 + pw * .72 : x0 + pw * .28, dir = s.flip ? 1 : -1;
  cx.lineTo(bx + s.size * .45, y0 + ph); cx.lineTo(bx + dir * s.size * .9, y0 + ph + cola); cx.lineTo(bx - s.size * .25, y0 + ph);
  cx.lineTo(x0 + r, y0 + ph); cx.quadraticCurveTo(x0, y0 + ph, x0, y0 + ph - r);
  cx.lineTo(x0, y0 + r); cx.quadraticCurveTo(x0, y0, x0 + r, y0); cx.closePath();
  cx.fill(); cx.stroke();
  cx.fillStyle = '#000'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
  const ty = y0 + ph / 2 - alto * (ls.length - 1) / 2;
  ls.forEach((l, i) => cx.fillText(l, s.x, ty + i * alto));
  cx.restore();
}
