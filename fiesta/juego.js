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

export const FRASES = [
  'Entran 4 pedidos de Rappi juntos',
  'Se cortó la luz con la plancha llena',
  'Cliente que pide sin cebolla, sin tomate, sin lechuga… y con extra cheddar',
  'El delivery que no encuentra la dirección',
  'Beautiful Day a las 21 hs',
  'Dar vuelta 20 medallones al mismo tiempo',
  'Se terminó el pan un sábado a la noche',
  'Limpiar la plancha al cierre',
  'La freidora salpicando',
  'Atender el teléfono con las manos llenas de salsa',
  'Viene a retirar y el pedido no está',
  'Armar una Chipi Chipi',
  'Cerrar la caja y que no cuadre',
  'Sacar la basura bajo la lluvia',
  'Fichar con selfie en la tablet',
  'Ivan grabando un TikTok en plena hora pico',
  'Ivan diciendo "esto lo subimos a historias"',
  'Probar la burger nueva de la Línea Gold',
  'Pelearse con la impresora de comandas',
  'Se cayó Fudo',
  'Llega la carne y no entra en la heladera',
  'Cliente que pide descuento porque es amigo de Ivan',
  'Meter 10 burgers en una sola bolsa',
  'El repartidor en moto bajo la lluvia',
  'Decir "ya sale" cuando la burger ni está en la plancha',
  'Comerse una papa del pedido antes de que salga'
];

export const MEMES = [
  { img: '../img/ivan.webp', pista: '¿Qué está pensando Ivan en esta foto?' },
  { img: '../img/hero/09-w.webp', pista: 'Ponele el texto: el cliente cuando…' },
  { img: '../img/eventos/stand-dia.webp', pista: 'El Festival del Sándwich resumido en una frase' },
  { img: '../img/hero/02-w.webp', pista: 'El que pidió "una burger chiquita, nada más" recibió esto. ¿Qué dijo?' },
  { img: '../img/hero/12-w.webp', pista: 'Inventale nombre y descripción a esta papa para el menú' }
];

export const DUR = { mimica: 60, meme: 75, voto: 30 };

/* ───── Firestore ───── */
export const salaRef = () => doc(db, 'fiesta', SALA);
export const sub = (c, id) => doc(db, 'fiesta', SALA, c, id);
export const subCol = c => collection(db, 'fiesta', SALA, c);

export function escuchar(cb) {
  const st = { sala: null, j: {}, c: {}, v: {} };
  let listo = 0;
  const emit = () => { if (listo >= 4) cb(st); };
  const marcar = (() => { const v = new Set(); return k => { if (!v.has(k)) { v.add(k); listo++; } }; })();
  onSnapshot(salaRef(), s => { st.sala = s.exists() ? s.data() : null; st.recibido = Date.now(); marcar('s'); emit(); }, err);
  for (const c of ['j', 'c', 'v']) {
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

/* ───── Memes: puntaje ───── */
export function votosRonda(st, r) {
  const cuenta = {};
  for (const v of Object.values(st.v)) if (v.r === r && v.a) cuenta[v.a] = (cuenta[v.a] || 0) + 1;
  return cuenta;
}
export function captionsRonda(st, r) {
  return Object.values(st.c).filter(c => c.r === r && c.txt && c.txt.trim());
}
export function puntosMeme(st) {
  /* Solo cuentan las rondas cuyo resultado ya se mostró. */
  const r = st.sala?.r; if (!r) return {};
  const hasta = ['resultado', 'ranking'].includes(r.estado) ? r.n : r.n - 1;
  const p = {};
  for (const v of Object.values(st.v)) if (v.a && v.r <= hasta) p[v.a] = (p[v.a] || 0) + 1;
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
    for (const c of ['j', 'c', 'v']) {
      const q = await getDocs(subCol(c));
      const b = writeBatch(db); q.forEach(d => b.delete(d.ref)); await b.commit();
    }
    await setDoc(salaRef(), { fase: 'lobby', upd: Date.now() });
  },
  lobby: () => setSala({ fase: 'lobby' }),

  /* Mímica */
  armarEquipos(st) {
    const ids = mezclar(NOMBRES.map(idDe).filter(id => st.j[id]).concat(NOMBRES.map(idDe).filter(id => !st.j[id])));
    const A = [], B = [];
    ids.forEach((id, i) => (i % 2 ? B : A).push(id));
    return setSala({ fase: 'mimica', equipos: { A, B }, puntos: { A: 0, B: 0 }, m: { turno: 0, estado: 'equipos', usadas: [] } });
  },
  siguienteTurno(st) {
    const s = st.sala, m = s.m || {}, t = (m.turno || 0) + 1;
    const eq = t % 2 ? 'A' : 'B';
    const lista = s.equipos[eq];
    const actor = lista[Math.floor((t - 1) / 2) % lista.length];
    const usadas = m.usadas || [];
    let libres = FRASES.map((_, i) => i).filter(i => !usadas.includes(i));
    if (!libres.length) libres = FRASES.map((_, i) => i);
    const f = libres[Math.floor(Math.random() * libres.length)];
    return setSala({ m: { turno: t, equipo: eq, actor, frase: f, usadas: [...usadas, f], estado: 'listo', cambio: 0, k: 'm' + t + '-' + Date.now() } });
  },
  otraFrase(st) {
    const m = st.sala.m; if (m.estado !== 'listo' || m.cambio >= 1) return;
    let libres = FRASES.map((_, i) => i).filter(i => !m.usadas.includes(i));
    if (!libres.length) return;
    const f = libres[Math.floor(Math.random() * libres.length)];
    return updateDoc(salaRef(), { 'm.frase': f, 'm.usadas': [...m.usadas, f], 'm.cambio': 1, upd: Date.now() });
  },
  arrancarMimica: st => st.sala.m.estado === 'listo' && updateDoc(salaRef(), { 'm.estado': 'jugando', 'm.k': 'mj' + st.sala.m.turno + '-' + Date.now(), upd: Date.now() }),
  adivinaron(st) {
    const m = st.sala.m; if (m.estado !== 'jugando') return;
    return updateDoc(salaRef(), { 'm.estado': 'fin', 'm.ok': true, ['puntos.' + m.equipo]: (st.sala.puntos[m.equipo] || 0) + 1, upd: Date.now() });
  },
  tiempo: st => st.sala.m.estado === 'jugando' && updateDoc(salaRef(), { 'm.estado': 'fin', 'm.ok': false, upd: Date.now() }),
  finMimica: () => updateDoc(salaRef(), { 'm.estado': 'podio', upd: Date.now() }),

  /* Memes */
  empezarMemes: () => setSala({ fase: 'meme', r: { n: 1, estado: 'escribiendo', k: 'r1-' + Date.now() } }),
  aVotar: st => setSala({ r: { ...st.sala.r, estado: 'votando', k: 'v' + st.sala.r.n + '-' + Date.now() } }),
  resultado: st => setSala({ r: { ...st.sala.r, estado: 'resultado' } }),
  siguienteMeme(st) {
    const n = st.sala.r.n + 1;
    if (n > MEMES.length) return setSala({ r: { n: st.sala.r.n, estado: 'ranking' } });
    return setSala({ r: { n, estado: 'escribiendo', k: 'r' + n + '-' + Date.now() } });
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
  if (s.fase === 'lobby') return [{ t: `▶ Empezar mímica (${jugadores}/8 conectados)`, f: () => H.armarEquipos(st), tipo: 'go' }, { t: 'Ir a memes', f: () => H.empezarMemes() }, { t: 'Ir a premios', f: () => H.empezarRegalos() }];
  if (s.fase === 'mimica') {
    const m = s.m || {};
    if (m.estado === 'equipos') return [{ t: '▶ Primer turno', f: () => H.siguienteTurno(st), tipo: 'go' }, { t: '🔀 Rearmar equipos', f: () => H.armarEquipos(st) }];
    if (m.estado === 'listo') return [{ t: '▶ ¡Arranca el reloj!', f: () => H.arrancarMimica(st), tipo: 'go' }, ...(m.cambio ? [] : [{ t: 'Cambiar frase', f: () => H.otraFrase(st) }])];
    if (m.estado === 'jugando') return [{ t: '✓ ¡Adivinaron!', f: () => H.adivinaron(st), tipo: 'go' }, { t: '✗ No adivinaron', f: () => H.tiempo(st), tipo: 'no' }];
    if (m.estado === 'fin') return [{ t: '▶ Siguiente turno', f: () => H.siguienteTurno(st), tipo: 'go' }, { t: '🏁 Terminar mímica', f: () => H.finMimica() }];
    if (m.estado === 'podio') return [{ t: '▶ Seguir con los memes', f: () => H.empezarMemes(), tipo: 'go' }, { t: 'Jugar otra vuelta', f: () => updateDoc(salaRef(), { 'm.estado': 'fin', upd: Date.now() }) }];
  }
  if (s.fase === 'meme') {
    const r = s.r;
    if (r.estado === 'escribiendo') return [{ t: '▶ Cerrar y votar', f: () => H.aVotar(st), tipo: 'go' }];
    if (r.estado === 'votando') return [{ t: '▶ Ver resultado', f: () => H.resultado(st), tipo: 'go' }];
    if (r.estado === 'resultado') return [{ t: r.n < MEMES.length ? '▶ Siguiente meme' : '▶ Ver ranking final', f: () => H.siguienteMeme(st), tipo: 'go' }];
    if (r.estado === 'ranking') return [{ t: '▶ Seguir con los premios 🎁', f: () => H.empezarRegalos(), tipo: 'go' }];
  }
  if (s.fase === 'regalos') {
    const g = s.g || {};
    const ordenaron = NOMBRES.filter(n => st.j[idDe(n)]?.rank?.length === REGALOS.length).length;
    if (g.estado === 'espera') return [{ t: `▶ Calcular reparto (${ordenaron}/8 ordenaron)`, f: () => H.calcularReparto(st), tipo: 'go' }];
    if (g.estado === 'listo' || g.estado === 'revelando') return [{ t: g.revelados < g.orden.length ? `▶ Revelar premio ${g.revelados + 1} de ${g.orden.length}` : '▶ Ver resumen', f: () => H.revelar(st), tipo: 'go' }];
    if (g.estado === 'resumen') return [{ t: '🎉 Cerrar la noche', f: () => H.fin(), tipo: 'go' }];
  }
  if (s.fase === 'fin') return [{ t: 'Volver al inicio', f: () => H.lobby() }];
  return [];
}
