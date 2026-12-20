/* Shivo's Awards 2026 · lógica compartida (tele, celus y control). Módulo ES. */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {
  getFirestore, connectFirestoreEmulator, doc, collection, onSnapshot, setDoc, updateDoc,
  deleteDoc, getDocs, writeBatch, deleteField
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const app = initializeApp({
  apiKey: 'AIzaSyCIfBIxEcgK1NfBxODlb-Zfwj2jlFudZXI',
  authDomain: 'shivos-gestion.firebaseapp.com',
  projectId: 'shivos-gestion',
  storageBucket: 'shivos-gestion.firebasestorage.app',
  messagingSenderId: '761645949791',
  appId: '1:761645949791:web:3d37ad1af8ccf95bc84cea'
});
const P = new URLSearchParams(location.search);
export const db = getFirestore(app);
if (P.get('emu')) connectFirestoreEmulator(db, location.hostname, 8080);
export const SALA = (P.get('s') || 'awards2026').replace(/[^a-z0-9-]/gi, '').slice(0, 30) || 'awards2026';
export { deleteField };

/* ───── Datos fijos ───── */
export const NOMBRES = ['Maca', 'Eze', 'Rodri', 'Erik', 'Dai', 'Elvin', 'Diogo', 'Javi'];
export const idDe = n => n.toLowerCase();
export const EQUIPOS = { A: ['maca', 'eze', 'dai', 'elvin'], B: ['erik', 'rodri', 'diogo', 'javi'] };
export const nombreDe = id => NOMBRES.find(n => idDe(n) === id) || id;

export const REGALOS = [
  { n: 'Mini parlante', e: '🔊' },
  { n: 'Súper parlante', e: '📢' },
  { n: 'Humidificador LED', e: '💨' },
  { n: 'Smartwatch', e: '⌚' },
  { n: 'Máquina corta pelo', e: '💈' },
  { n: 'Láser recargable', e: '🔦' },
  { n: 'Botella termo LED', e: '🧴' },
  { n: 'Auriculares', e: '🎧' }
];

/* ───── Basta (tutti frutti) ───── */
export const CATS = [
  'Ingrediente que hay en nuestra cocina',
  'Excusa para llegar tarde',
  'Nombre para una hamburguesa nueva',
  "Color que nunca va a estar en Shivo's",
  'Queja típica de clientes',
  'Canción para poner en la cocina'
];
export const LETRAS = 'ABCDEFGILMNOPRSTV'.split('');
export const RONDAS_BASTA = 4;

/* ───── Rosco (cada uno juega el suyo, todos al mismo tiempo) ─────
   t: 'E' empieza con la letra, 'C' contiene la letra. r: respuestas aceptadas. */
export const ROSCO = [
  { l: 'A', t: 'E', d: 'Acompañamiento típico del menú: ___ de cebolla', r: ['aros'] },
  { l: 'B', t: 'E', d: 'Cheeseburger doble', r: ['beautiful'] },
  { l: 'C', t: 'E', d: 'La hamburguesa más vendida del año', r: ['chipi chipi', 'chipichipi', 'chipi'] },
  { l: 'D', t: 'E', d: 'Si una hamburguesa lleva dos medallones, es…', r: ['doble'] },
  { l: 'E', t: 'E', d: 'Canción de Shakira que también es un mes', r: ['enero', 'dia de enero'] },
  { l: 'F', t: 'E', d: 'El sistema que usamos en la compu del local', r: ['fudo'] },
  { l: 'G', t: 'E', d: 'La hamburguesa más rica del año', r: ['gualicho'] },
  { l: 'H', t: 'E', d: 'Ingrediente para hacer el alioli', r: ['huevo', 'huevos'] },
  { l: 'I', t: 'E', d: 'El mejor de todos', r: ['ivan'] },
  { l: 'J', t: 'E', d: 'El cliente que más propina nos deja, una vez a la semana', r: ['javi'] },
  { l: 'L', t: 'E', d: 'Crocante, a veces sucia, a veces perfecta. Puede estar en la Ruleta', r: ['lechuga'] },
  { l: 'M', t: 'E', d: 'Mes del Día de la Hamburguesa', r: ['mayo'] },
  { l: 'N', t: 'E', d: 'Las papas de acá', r: ['noisettes', 'noisette', 'nosetes', 'noaset', 'noisete', 'noisetes'] },
  { l: 'O', t: 'E', d: 'Cómo se dice cebolla en inglés', r: ['onion'] },
  { l: 'P', t: 'E', d: 'Artefacto para cocinar las hamburguesas', r: ['plancha'] },
  { l: 'R', t: 'E', d: "Color que está prohibido usar en Shivo's", r: ['rojo'] },
  { l: 'S', t: 'E', d: 'La marca de la mejor provoleta del país', r: ['santa rosa', 'santarosa'] },
  { l: 'T', t: 'E', d: 'La calle donde está el local', r: ['tinogasta'] },
  { l: 'U', t: 'E', d: 'Cantidad de medallones que lleva una hamburguesa cuando es simple', r: ['uno', '1'] },
  { l: 'V', t: 'E', d: 'La triple', r: ['vicio'] },
  { l: 'Z', t: 'C', d: 'Harina y queso, placer total', r: ['pizza', 'piza'] }
];

export const MEMES = [
  { pista: 'Ivan cuando me mando una cagada' },
  { pista: 'Ivan saludándome cuando llego tarde' },
  { pista: 'Ivan cuando le toca laburar en cocina' },
  { pista: 'Cliente enojado porque la hamburguesa llegó mal' }
];
/* Stickers para el meme: emojis y fotos del local */
export const STICKERS = [
  { img: 'stickers/ivan-sobrador.webp' }, { img: 'stickers/ivan-enojado.webp' }, { e: '⏰' }, { img: 'stickers/burger.webp' }, { e: '🍔' },
  { img: 'stickers/beautiful.webp' }, { img: 'stickers/vicio.webp' }, { img: 'stickers/gualicho.webp' }, { img: 'stickers/papas.webp' }, { img: 'stickers/aros.webp' },
  { e: '😂' }, { e: '😭' }, { e: '😡' }, { e: '🤡' }, { e: '💀' }, { e: '🔥' }, { e: '💩' }, { e: '👑' }, { e: '🤯' }, { e: '🥵' },
  { e: '😴' }, { e: '🙄' }, { e: '👀' }, { e: '🛵' }, { e: '🍟' }, { e: '🧅' }, { e: '🧀' }, { e: '💸' }, { e: '❤️' }
];

export const DUR = { dibujo: 180, votoMeme: 15, rosco: 240, sorteo: 7.2 };

/* ───── Firestore ───── */
export const salaRef = () => doc(db, 'fiesta', SALA);
export const sub = (c, id) => doc(db, 'fiesta', SALA, c, id);
export const subCol = c => collection(db, 'fiesta', SALA, c);

export function escuchar(cb) {
  const st = { sala: null, j: {}, c: {}, v: {}, m: {} };
  let listo = 0;
  const emit = () => { if (listo >= 5) cb(st); };
  const marcar = (() => { const v = new Set(); return k => { if (!v.has(k)) { v.add(k); listo++; } }; })();
  onSnapshot(salaRef(), s => { st.sala = s.exists() ? s.data() : null; st.recibido = Date.now(); marcar('s'); emit(); }, err);
  for (const c of ['j', 'c', 'v', 'm']) {
    onSnapshot(subCol(c), q => { st[c] = {}; q.forEach(d => st[c][d.id] = d.data()); marcar(c); emit(); }, err);
  }
}
function err(e) { console.error(e); const el = document.getElementById('error'); if (el) { el.textContent = 'Sin conexión con la fiesta. Revisá internet y recargá.'; el.hidden = false; } }

export const setSala = d => setDoc(salaRef(), { ...d, upd: Date.now() }, { merge: true });

/* ───── Utilidades ───── */
export const $ = s => document.querySelector(s);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const mezclar = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
/* Segundos que faltan de una etapa con reloj: se cuenta desde que este aparato recibió el cambio (no depende de la hora de cada celu). */
const vistos = {};
export function restante(clave, dur) {
  if (!clave) return dur;
  if (!(clave in vistos)) vistos[clave] = Date.now();
  return Math.max(0, Math.ceil(dur - (Date.now() - vistos[clave]) / 1000));
}

/* ───── Texto: comparar respuestas sin importar tildes, mayúsculas ni artículos ───── */
export const norm = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9ñ ]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^(el|la|los|las|un|una|unos|unas) /, '');
function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
export function correcta(preg, resp) {
  const x = norm(resp).replace(/ /g, ''); if (!x) return false;
  return preg.r.some(r => { const y = norm(r).replace(/ /g, ''); const tol = y.length >= 9 ? 2 : y.length >= 5 ? 1 : 0; return x === y || lev(x, y) <= tol; });
}

/* ───── Basta: respuestas y puntos ───── */
export const escriba = (s, eq) => EQUIPOS[eq][((s.b?.n || 1) - 1 + (s.b?.off?.[eq] || 0)) % EQUIPOS[eq].length];
export const respBasta = (st, n, eq) => CATS.map((_, i) => st.c[`b${n}_${eq}_${i}`]?.txt || '');
export function evalBasta(st, n) {
  const b = st.sala?.b || {}, letra = n === b.n ? b.letra : (b.letras || [])[n - 1];
  const out = { A: [], B: [], pts: { A: 0, B: 0 } };
  const A = respBasta(st, n, 'A'), B = respBasta(st, n, 'B');
  CATS.forEach((_, i) => {
    const val = (txt, eq) => { const x = norm(txt); return !!x && x[0] === norm(letra)[0] && !(b.anul || {})[`${n}_${eq}_${i}`]; };
    const vA = val(A[i], 'A'), vB = val(B[i], 'B');
    const igual = vA && vB && norm(A[i]) === norm(B[i]);
    const pA = vA ? (igual ? 5 : 10) : 0, pB = vB ? (igual ? 5 : 10) : 0;
    out.A.push({ txt: A[i], ok: vA, p: pA }); out.B.push({ txt: B[i], ok: vB, p: pB });
    out.pts.A += pA; out.pts.B += pB;
  });
  return out;
}
export function totalBasta(st) {
  const b = st.sala?.b; if (!b) return { A: 0, B: 0 };
  const hasta = ['revision', 'podio'].includes(b.estado) ? b.n : b.n - 1;
  const t = { A: 0, B: 0 };
  for (let n = 1; n <= hasta; n++) { const e = evalBasta(st, n); t.A += e.pts.A; t.B += e.pts.B; }
  return t;
}

/* ───── Rosco: estado de cada jugador ───── */
export function rosco(st, pid) {
  const res = {}; let ok = 0, mal = 0;
  for (const p of ROSCO) { const v = st.v['k_' + pid + '_' + p.l]?.a; if (v) { res[p.l] = v; v === 'ok' ? ok++ : mal++; } }
  return { res, ok, mal, fin: ok + mal === ROSCO.length };
}

/* ───── Memes dibujados: votos y puntaje (👍 suma, 👎 resta, 😐 no cambia) ───── */
export const memesRonda = (st, r) => Object.values(st.m).filter(x => x.r === r && x.img);
export const votoId = (r, autor, votante) => `m${r}_${autor}_${votante}`;
export function votosDe(st, r, autor) {
  const out = { up: 0, no: 0, meh: 0, quien: [] };
  for (const [id, v] of Object.entries(st.v)) if (id.startsWith(`m${r}_${autor}_`) && out[v.a] != null) { out[v.a]++; out.quien.push(v.pid); }
  return out;
}
export const puntaje = (st, r, autor) => { const v = votosDe(st, r, autor); return v.up - v.no; };
export function puntosMeme(st) {
  const r = st.sala?.r; if (!r) return {};
  const hasta = ['resultado', 'ranking'].includes(r.estado) ? r.n : r.n - 1;
  const p = {};
  for (let n = 1; n <= hasta; n++) for (const x of memesRonda(st, n)) p[x.pid] = (p[x.pid] || 0) + puntaje(st, n, x.pid);
  return p;
}

/* ───── Regalos: reparto que deja a todos lo más conformes posible ─────
   Prueba todas las combinaciones (8! = 40.320) y elige la de menor "decepción":
   cada puesto cuesta su número al cuadrado, así nadie se come su 7° u 8° si se puede evitar.
   Los empates se definen por sorteo. */
export function repartir(st) {
  const ids = NOMBRES.map(idDe).filter(id => st.j[id]);
  const n = REGALOS.length;
  const costo = ids.map(id => {
    const rk = st.j[id].rank;
    return REGALOS.map((_, g) => {
      const pos = Array.isArray(rk) && rk.length === n ? rk.indexOf(g) : 3.5;
      return (pos < 0 ? 3.5 : pos) ** 2 + Math.random() * 1e-3;
    });
  });
  let mejor = null, mejorC = Infinity;
  const usado = new Array(n).fill(false), act = [];
  (function rec(i, c) {
    if (c >= mejorC) return;
    if (i === ids.length) { mejorC = c; mejor = act.slice(); return; }
    for (let g = 0; g < n; g++) if (!usado[g]) { usado[g] = true; act.push(g); rec(i + 1, c + costo[i][g]); act.pop(); usado[g] = false; }
  })(0, 0);
  const asign = {};
  ids.forEach((id, i) => asign[id] = mejor[i]);
  return { asign, orden: mezclar(ids), revelados: 0 };
}
export function puestoDe(st, id, g) {
  const rk = st.j[id]?.rank;
  return Array.isArray(rk) ? rk.indexOf(g) + 1 : 0;
}

/* ───── Acciones del anfitrión (las usan la tele y el control) ───── */
export const H = {
  async reiniciar() {
    for (const c of ['j', 'c', 'v', 'm']) {
      const q = await getDocs(subCol(c));
      const b = writeBatch(db); q.forEach(d => b.delete(d.ref)); await b.commit();
    }
    await setDoc(salaRef(), { fase: 'lobby', upd: Date.now() });
  },
  lobby: () => setSala({ fase: 'lobby' }),

  /* Basta */
  empezarBasta: () => setSala({ fase: 'basta', b: { n: 0, estado: 'intro', letras: [], anul: {}, off: { A: 0, B: 0 } } }),
  rondaBasta(st) {
    const b = st.sala.b, usadas = b.letras || [];
    const libres = LETRAS.filter(l => !usadas.includes(l));
    const letra = libres[Math.floor(Math.random() * libres.length)];
    return setSala({ b: { ...b, n: b.n + 1, letra, letras: [...usadas, letra], estado: 'sorteo', quien: null, k: 'b' + (b.n + 1) + '-' + Date.now() } });
  },
  ya: st => st.sala.b.estado === 'sorteo' && updateDoc(salaRef(), { 'b.estado': 'jugando', upd: Date.now() }),
  basta: (st, eq) => st.sala.b.estado === 'jugando' && updateDoc(salaRef(), { 'b.estado': 'revision', 'b.quien': eq || null, upd: Date.now() }),
  anular: (st, clave) => updateDoc(salaRef(), { ['b.anul.' + clave]: !(st.sala.b.anul || {})[clave], upd: Date.now() }),
  cambiarEscriba: (st, eq) => updateDoc(salaRef(), { ['b.off.' + eq]: ((st.sala.b.off || {})[eq] || 0) + 1, upd: Date.now() }),
  podioBasta: () => updateDoc(salaRef(), { 'b.estado': 'podio', upd: Date.now() }),

  /* Rosco */
  empezarRosco: () => setSala({ fase: 'rosco', k: { estado: 'intro' } }),
  arrancarRosco: () => setSala({ k: { estado: 'jugando', k: 'k-' + Date.now() } }),
  finRosco: st => setSala({ k: { ...st.sala.k, estado: 'fin' } }),

  /* Memes */
  empezarMemes: () => setSala({ fase: 'meme', r: { n: 1, estado: 'intro' } }),
  arrancarMemes: () => setSala({ r: { n: 1, estado: 'dibujando', k: 'r1-' + Date.now() } }),
  aVotar(st) {
    const r = st.sala.r, orden = mezclar(memesRonda(st, r.n).map(x => x.pid));
    if (!orden.length) return setSala({ r: { ...r, estado: 'resultado', orden: [] } });
    return setSala({ r: { ...r, estado: 'votando', orden, i: 0, k: 'v' + r.n + '-0-' + Date.now() } });
  },
  siguienteVoto(st) {
    const r = st.sala.r;
    if (r.i + 1 >= r.orden.length) return setSala({ r: { ...r, estado: 'resultado' } });
    return setSala({ r: { ...r, i: r.i + 1, k: 'v' + r.n + '-' + (r.i + 1) + '-' + Date.now() } });
  },
  siguienteMeme(st) {
    const n = st.sala.r.n + 1;
    if (n > MEMES.length) return setSala({ r: { n: st.sala.r.n, estado: 'ranking' } });
    return setSala({ r: { n, estado: 'dibujando', k: 'r' + n + '-' + Date.now() } });
  },

  /* Regalos */
  empezarRegalos: () => setSala({ fase: 'regalos', g: { estado: 'espera' } }),
  calcularReparto: st => setSala({ g: { estado: 'listo', ...repartir(st) } }),
  revelar(st) {
    const g = st.sala.g; if (g.revelados >= g.orden.length) return setSala({ g: { ...g, estado: 'resumen' } });
    return setSala({ g: { ...g, revelados: g.revelados + 1, estado: 'revelando', k: 'g' + g.revelados + '-' + Date.now() } });
  },
  fin: () => setSala({ fase: 'fin' })
};

/* Botones del anfitrión según el momento. Devuelve [{t: texto, f: acción, tipo}] */
export function botones(st) {
  const s = st.sala;
  if (!s) return [{ t: 'Abrir la fiesta', f: () => H.reiniciar() }];
  const jugadores = NOMBRES.filter(n => st.j[idDe(n)]).length;
  if (s.fase === 'lobby') return [{ t: `▶ Empezar: Basta (${jugadores}/8 conectados)`, f: () => H.empezarBasta(), tipo: 'go' }, { t: 'Ir a memes', f: () => H.empezarMemes() }, { t: 'Ir al rosco', f: () => H.empezarRosco() }, { t: 'Ir a premios', f: () => H.empezarRegalos() }];
  if (s.fase === 'basta') {
    const b = s.b || {};
    if (b.estado === 'intro') return [{ t: '▶ Ronda 1', f: () => H.rondaBasta(st), tipo: 'go' }];
    if (b.estado === 'sorteo') return [{ t: 'Saltar a ¡YA!', f: () => H.ya(st) }];
    if (b.estado === 'jugando') return [{ t: '✋ Cortar la ronda', f: () => H.basta(st, null), tipo: 'no' }, { t: 'Cambiar quién escribe (Amarillo)', f: () => H.cambiarEscriba(st, 'A') }, { t: 'Cambiar quién escribe (Azul)', f: () => H.cambiarEscriba(st, 'B') }];
    if (b.estado === 'revision') return b.n < RONDAS_BASTA ? [{ t: `▶ Ronda ${b.n + 1}`, f: () => H.rondaBasta(st), tipo: 'go' }] : [{ t: '🏁 Ver ganador', f: () => H.podioBasta(), tipo: 'go' }];
    if (b.estado === 'podio') return [{ t: '▶ Seguir con los memes', f: () => H.empezarMemes(), tipo: 'go' }];
  }
  if (s.fase === 'meme') {
    const r = s.r;
    if (r.estado === 'intro') return [{ t: '▶ ¡A dibujar!', f: () => H.arrancarMemes(), tipo: 'go' }];
    if (r.estado === 'dibujando') return [{ t: `▶ Cerrar y votar (${memesRonda(st, r.n).length} listos)`, f: () => H.aVotar(st), tipo: 'go' }];
    if (r.estado === 'votando') return [{ t: r.i + 1 < r.orden.length ? `▶ Siguiente meme (${r.i + 2} de ${r.orden.length})` : '▶ Ver resultado', f: () => H.siguienteVoto(st), tipo: 'go' }];
    if (r.estado === 'resultado') return [{ t: r.n < MEMES.length ? '▶ Siguiente meme' : '▶ Ver ranking final', f: () => H.siguienteMeme(st), tipo: 'go' }];
    if (r.estado === 'ranking') return [{ t: '▶ Seguir con el rosco', f: () => H.empezarRosco(), tipo: 'go' }];
  }
  if (s.fase === 'rosco') {
    const k = s.k || {};
    if (k.estado === 'intro') return [{ t: '▶ ¡Arranca el rosco!', f: () => H.arrancarRosco(), tipo: 'go' }];
    if (k.estado === 'jugando') return [{ t: '🏁 Terminar el rosco', f: () => H.finRosco(st), tipo: 'no' }];
    if (k.estado === 'fin') return [{ t: '▶ Seguir con los premios 🎁', f: () => H.empezarRegalos(), tipo: 'go' }];
  }
  if (s.fase === 'regalos') {
    const g = s.g || {};
    const ordenaron = NOMBRES.filter(n => st.j[idDe(n)]?.rank?.length === REGALOS.length).length;
    if (g.estado === 'espera') return [{ t: `▶ Calcular reparto (${ordenaron}/8 ordenaron)`, f: () => H.calcularReparto(st), tipo: 'go' }];
    if (g.estado === 'listo' || g.estado === 'revelando') return [{ t: g.revelados < g.orden.length ? `▶ Revelar premio ${g.revelados + 1} de ${g.orden.length}` : '▶ Ver resumen', f: () => H.revelar(st), tipo: 'go' }];
    if (g.estado === 'resumen') return [{ t: '🎉 Cerrar la noche', f: () => H.fin(), tipo: 'go' }];
  }
  if (s.fase === 'fin') return [{ t: 'Volver al inicio', f: () => H.lobby() }];
  // Estado viejo o desconocido (por ejemplo, de una versión anterior): no dejar la pantalla trabada.
  return [{ t: '↺ Volver al inicio', f: () => H.lobby(), tipo: 'go' }];
}
