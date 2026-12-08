// Sistema gráfico de Semillero: semilla, brote, raíz, anillos y vaina.
// Las composiciones se generan a partir del nombre de cada contenido: cada ficha tiene la suya y no cambia.
const C = { petroleo: '#0F4C5C', noche: '#0A323D', salvia: '#9DB29A', bosque: '#5F7D63', arena: '#EBE3D5', marfil: '#F8F5EF', melocoton: '#E9B8A0', terracota: '#C96F52', mantequilla: '#EFD98F', lila: '#C9BEDD', cielo: '#B9D3DC' };
// fondo, planta, hoja, semilla, trazo
const AMBIENTES = {
  arena: [C.arena, C.petroleo, C.salvia, C.terracota, C.petroleo],
  salvia: [C.salvia, C.noche, C.marfil, C.mantequilla, C.noche],
  noche: [C.noche, C.salvia, C.cielo, C.mantequilla, C.salvia],
  melocoton: ['#F1D3C3', C.petroleo, C.terracota, C.marfil, C.petroleo],
  cielo: [C.cielo, C.petroleo, C.marfil, C.terracota, C.petroleo],
  lila: ['#DDD5EA', C.noche, C.bosque, C.terracota, C.noche],
  mantequilla: ['#F4E7AE', C.petroleo, C.bosque, C.terracota, C.petroleo],
};
function azar(semilla) {
  let h = 2166136261;
  for (const c of semilla) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
}
const n = (v) => Math.round(v * 10) / 10;
const semillaF = (x, y, s, giro, color, extra = '') => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(giro)}) scale(${n(s)})"><path class="mece" d="M0-22C13-14 16 6 0 22C-16 6-13-14 0-22Z" fill="${color}" ${extra}/></g>`;
const hoja = (x, y, s, giro, color, nervio) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(giro)}) scale(${n(s)})"><g class="mece"><path d="M0 0C-26-18-24-56 0-74C24-56 26-18 0 0Z" fill="${color}"/><path d="M0-4V-54" stroke="${nervio}" stroke-width="1.6" fill="none"/></g></g>`;
const trazo = (d, color, ancho = 3, clase = 'raiz') => `<path class="${clase}" pathLength="1" d="${d}" fill="none" stroke="${color}" stroke-width="${ancho}" stroke-linecap="round" stroke-linejoin="round"/>`;
const anillos = (x, y, r0, k, color, op = 0.5) => Array.from({ length: k }, (_, i) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r0 + i * 17}" fill="none" stroke="${color}" stroke-width="1.5" opacity="${n(op - i * (op / (k + 1)))}"/>`).join('');
function raices(r, x, y, color, largo) {
  let out = '';
  for (let i = -2; i <= 2; i++) {
    const fx = x + i * (34 + r() * 20), fy = y + largo * (0.55 + r() * 0.45) - Math.abs(i) * 8;
    out += trazo(`M${n(x)} ${y}C${n(x)} ${n(y + 30)} ${n(fx)} ${n(y + 20)} ${n(fx)} ${n(fy)}`, color, i === 0 ? 3 : 2);
    out += `<circle cx="${n(fx)}" cy="${n(fy)}" r="3.5" fill="${color}"/>`;
  }
  return out;
}
function planta(r, x, y, alto, p) {
  const cima = y - alto, curva = (r() - 0.5) * 50;
  let out = trazo(`M${x} ${y}C${n(x + curva)} ${n(y - alto * 0.35)} ${n(x - curva)} ${n(y - alto * 0.7)} ${x} ${cima}`, p[1], 4);
  const pares = 2 + Math.floor(r() * 2);
  for (let i = 0; i < pares; i++) {
    const t = (i + 0.7) / (pares + 0.6), py = y - alto * t, s = 0.9 - i * 0.14;
    out += hoja(x, py, s, -52 - r() * 20, i % 2 ? p[1] : p[2], p[0]) + hoja(x, py - 8, s * 0.9, 52 + r() * 20, i % 2 ? p[2] : p[1], p[0]);
  }
  return out + semillaF(x, cima - 12, 1.15, curva / 3, p[3]);
}
const lienzo = (clase, fondo, dentro, w = 400, h = 300) => `<svg class="arte ${clase}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><rect width="${w}" height="${h}" fill="${fondo}"/>${dentro}</svg>`;

export function portada(clave, { ambiente, clase = '' } = {}) {
  const r = azar(clave), nombres = Object.keys(AMBIENTES);
  const p = AMBIENTES[ambiente] || AMBIENTES[nombres[Math.floor(r() * nombres.length)]];
  const tipo = Math.floor(r() * 5);
  let d = '';
  if (tipo === 0) { // brote con raíces
    const x = 150 + r() * 100;
    d = anillos(x, 175, 34, 6, p[4], 0.35) + `<path d="M0 190C90 176 160 204 240 190S350 180 400 192" fill="none" stroke="${p[4]}" stroke-width="1.5"/>` + planta(r, n(x), 190, 105 + r() * 30, p) + raices(r, n(x), 190, p[4], 85);
  } else if (tipo === 1) { // anillos de crecimiento
    const x = 90 + r() * 220, y = 70 + r() * 160;
    d = anillos(x, y, 26, 14, p[4], 0.8) + semillaF(x, y, 1.7, r() * 60 - 30, p[3]);
    for (let i = 0; i < 4; i++) { const a = r() * 6.28, rad = 43 + 17 * (i * 2); d += semillaF(x + Math.cos(a) * rad, y + Math.sin(a) * rad, 0.55, r() * 360, i % 2 ? p[1] : p[2]); }
  } else if (tipo === 2) { // filotaxis: semillas en espiral
    const x = 120 + r() * 160, y = 110 + r() * 80;
    for (let i = 4; i < 92; i++) { const a = i * 2.39996, rad = 17 * Math.sqrt(i); d += semillaF(x + Math.cos(a) * rad, y + Math.sin(a) * rad, 0.24 + i / 270, (a * 180) / Math.PI + 90, i % 13 === 0 ? p[3] : i % 3 === 0 ? p[2] : p[1]); }
  } else if (tipo === 3) { // sendero de semillas
    const y1 = 60 + r() * 50, y2 = 210 + r() * 40;
    d = trazo(`M-10 ${n(y2)}C90 ${n(y2)} 90 ${n(y1)} 200 ${n(y1 + 40)}S310 ${n(y2)} 410 ${n(y1)}`, p[4], 2.5);
    d += semillaF(62, y2 - 34, 1.2, 30, p[2]) + semillaF(200, y1 + 40, 2.4, -20 + r() * 40, p[3]) + semillaF(335, y2 - 30, 1.5, 50, p[1]);
    d += hoja(122, y1 + 55, 0.9, -35, p[1], p[0]) + hoja(278, y2 - 20, 0.8, 150, p[2], p[0]) + anillos(200, y1 + 40, 55, 3, p[4], 0.45);
  } else { // vivero: varios brotes
    [70, 165, 262, 340].forEach((x, i) => { const alto = 40 + r() * 120; d += planta(r, x, 232, n(alto), i % 2 ? [p[0], p[2], p[1], p[3], p[4]] : p); d += raices(r, x, 232, p[4], 38); });
    d += `<path d="M0 232H400" stroke="${p[4]}" stroke-width="1.5"/>`;
  }
  return lienzo(clase, p[0], d);
}

// Ilustraciones propias de los cinco proyectos insignia
export function insignia(id, clase = '') {
  let d = '';
  if (id === 'demo-camino') {
    for (let x = 0; x < 4; x++) for (let y = 0; y < 3; y++) d += `<rect x="${66 + x * 70}" y="${50 + y * 70}" width="62" height="62" rx="12" fill="${C.marfil}" opacity=".75"/>`;
    d += trazo('M97 221H167V151H307V81', C.petroleo, 5) + semillaF(97, 221, 1.1, 0, C.terracota) + `<path d="M307 58c20 24 20 42 0 42s-20-18 0-42Z" fill="${C.petroleo}"/>`;
    return lienzo(clase, C.cielo, d);
  }
  if (id === 'demo-serie') {
    [0, 1, 2, 3, 4].forEach((i) => { const x = 60 + i * 70; d += i === 4 ? `<circle cx="${x}" cy="150" r="30" fill="none" stroke="${C.petroleo}" stroke-width="3" stroke-dasharray="7 7"/>` : i % 2 ? `<rect x="${x - 26}" y="124" width="52" height="52" rx="8" fill="${C.petroleo}"/>` : semillaF(x, 150, 1.5, 0, C.terracota); });
    d += trazo('M30 215C120 195 270 235 370 205', C.bosque, 3) + hoja(120, 210, .7, -30, C.bosque, C.arena) + hoja(285, 220, .7, 35, C.salvia, C.arena);
    return lienzo(clase, '#F4E7AE', d);
  }
  if (id === 'pensamiento') {
    for (let x = 0; x < 5; x++) for (let y = 0; y < 4; y++) d += `<circle cx="${60 + x * 70}" cy="${45 + y * 70}" r="4" fill="${C.salvia}" opacity=".6"/>`;
    d += trazo(`M60 255V185H130V115H270V45H340`, C.mantequilla, 4);
    d += semillaF(60, 255, 1.3, 0, C.melocoton) + semillaF(130, 185, .8, 45, C.cielo) + semillaF(200, 115, .8, 90, C.cielo) + semillaF(270, 80, .8, 0, C.cielo);
    d += hoja(340, 45, .55, -40, C.salvia, C.noche) + hoja(340, 45, .55, 40, C.salvia, C.noche);
    return lienzo(clase, C.noche, d);
  }
  if (id === 'historias') {
    d = anillos(200, 130, 50, 5, C.petroleo, .3) + `<path d="M200 238C165 212 105 206 55 222V250C105 236 165 242 200 268C235 242 295 236 345 250V222C295 206 235 212 200 238Z" fill="${C.marfil}"/><path d="M200 238V268" stroke="${C.petroleo}" stroke-width="2"/>`;
    d += trazo('M200 238C200 190 168 168 200 128S224 78 205 52', C.petroleo, 4) + hoja(193, 185, 1, -60, C.petroleo, C.marfil) + hoja(188, 142, .85, 55, C.bosque, C.marfil) + hoja(210, 98, .8, -55, C.terracota, C.marfil) + semillaF(205, 40, 1.2, 10, C.terracota);
    d += semillaF(92, 90, .9, -35, C.petroleo) + semillaF(316, 120, 1.2, 40, C.marfil) + semillaF(290, 60, .6, 70, C.terracota);
    return lienzo(clase, '#F1D3C3', d);
  }
  if (id === 'museo') {
    const arco = (x, w, h, f) => `<path d="M${x} 250V${250 - h + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V250Z" fill="${f}"/>`;
    d = arco(34, 96, 170, C.marfil) + arco(150, 100, 215, C.noche) + arco(270, 96, 150, C.mantequilla);
    d += anillos(82, 175, 10, 3, C.petroleo, .9) + semillaF(82, 175, .8, 20, C.terracota);
    d += trazo('M200 250V125', C.salvia, 4) + hoja(200, 205, .8, -50, C.salvia, C.noche) + hoja(200, 170, .75, 50, C.cielo, C.noche) + semillaF(200, 108, 1.3, 0, C.melocoton);
    for (let i = 0; i < 16; i++) { const a = i * 2.39996, rad = 9 * Math.sqrt(i); d += semillaF(318 + Math.cos(a) * rad, 183 + Math.sin(a) * rad, .26, (a * 180) / Math.PI, C.petroleo); }
    d += `<path d="M0 250H400" stroke="${C.noche}" stroke-width="3"/>`;
    return lienzo(clase, C.salvia, d);
  }
  if (id === 'inmersivas') {
    ['#16485A', '#23606F', '#4F8590', '#8FB6BF', C.cielo, C.marfil].forEach((f, i) => { const w = 360 - i * 56, h = 280 - i * 40; d += `<path d="M${200 - w / 2} 300V${300 - h + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V300Z" fill="${f}"/>`; });
    d += trazo('M200 300V262', C.petroleo, 3) + hoja(200, 275, .45, -50, C.petroleo, C.marfil) + hoja(200, 270, .45, 50, C.bosque, C.marfil) + semillaF(200, 250, .7, 0, C.terracota);
    d += semillaF(66, 70, 1, 35, C.mantequilla) + semillaF(335, 105, .7, -30, C.melocoton) + semillaF(305, 40, .45, 20, C.cielo);
    return lienzo(clase, C.noche, d);
  }
  if (id === 'emociones') {
    const piedra = (y, w, h, f, g) => `<g transform="rotate(${g} 200 ${y})"><rect x="${200 - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="${f}"/></g>`;
    d = anillos(200, 150, 62, 7, C.noche, .35) + piedra(246, 210, 48, C.petroleo, 0) + piedra(200, 160, 44, C.terracota, -3) + piedra(160, 118, 38, C.bosque, 4) + piedra(127, 76, 30, C.marfil, -5);
    d += trazo('M200 112V76', C.noche, 3) + hoja(200, 90, .55, -55, C.bosque, C.marfil) + hoja(200, 86, .55, 55, C.petroleo, C.marfil) + semillaF(200, 62, .7, 0, C.mantequilla);
    return lienzo(clase, '#DDD5EA', d);
  }
  return portada(id, { clase });
}

// Portada del estudio: un corte de tierra con tres estados de crecimiento
export function heroArte() {
  const r = azar('semillero-hero');
  let d = `<circle cx="380" cy="165" r="78" fill="${C.mantequilla}"/>` + anillos(380, 165, 98, 5, C.petroleo, .3);
  d += `<path d="M0 372C90 346 170 392 270 372S420 352 500 368V600H0Z" fill="${C.petroleo}"/>`;
  d += semillaF(80, 420, 1.8, 28, C.melocoton) + raices(r, 80, 446, C.salvia, 92);
  d += planta(r, 205, 372, 112, ['#EBE3D5', C.petroleo, C.salvia, C.terracota]) + raices(r, 205, 372, C.salvia, 150);
  d += planta(r, 372, 366, 250, ['#EBE3D5', C.bosque, C.salvia, C.terracota]) + raices(r, 372, 366, C.cielo, 190);
  d += semillaF(318, 150, 1, -35, C.terracota) + semillaF(440, 235, .8, 30, C.petroleo) + semillaF(130, 130, .7, 55, C.bosque) + semillaF(92, 205, .45, -20, C.terracota);
  return lienzo('hero-svg', C.arena, d, 500, 600);
}

export const franja = (clave) => {
  const r = azar(clave);
  let d = trazo('M-10 55C140 5 220 95 380 50S620 10 760 60S920 70 1010 35', C.petroleo, 2);
  for (let i = 0; i < 17; i++) { const x = 25 + i * 59; d += semillaF(x, 22 + r() * 58, .45 + r() * .65, r() * 120 - 60, [C.salvia, C.melocoton, C.petroleo, C.mantequilla, C.terracota][i % 5]); }
  return `<svg class="franja" viewBox="0 0 1000 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${d}</svg>`;
};

const g = (d) => `<svg class="glifo" viewBox="0 0 48 48" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
export const GLIFOS = {
  raiz: g('<path d="M24 5v20M24 25c0 8-12 6-13 17M24 25c0 8 12 6 13 17M24 25v18"/><path d="M24 15c-7 0-10-4-10-9 7 0 10 3 10 9Zm0 0c7 0 10-4 10-9-7 0-10 3-10 9Z" fill="currentColor"/>'),
  reticula: g('<path d="M10 38V24h14V10h14"/><circle cx="10" cy="10" r="3"/><circle cx="24" cy="38" r="3"/><circle cx="38" cy="38" r="3"/><circle cx="38" cy="24" r="3"/><circle cx="38" cy="10" r="5" fill="currentColor"/><circle cx="10" cy="38" r="5" fill="currentColor"/>'),
  anillos: g('<circle cx="24" cy="24" r="5" fill="currentColor"/><circle cx="24" cy="24" r="12"/><circle cx="24" cy="24" r="20"/>'),
  brote: g('<path d="M24 43V23"/><path d="M23 24C12 24 5 17 5 7c11 0 18 6 18 17Zm2 0c0-11 7-17 18-17 0 10-7 17-18 17Z" fill="currentColor"/><path d="M10 43h28"/>'),
  vaina: g('<path d="M6 34C8 14 28 5 43 8c0 18-14 35-37 26Z"/><circle cx="17" cy="29" r="4" fill="currentColor"/><circle cx="26" cy="22" r="5" fill="currentColor"/><circle cx="35" cy="15" r="3.5" fill="currentColor"/>'),
  semilla: g('<path d="M24 8c11 7 14 22 0 32C10 30 13 15 24 8Z" fill="currentColor"/>'),
  fruto: g('<circle cx="24" cy="29" r="14" fill="currentColor"/><path d="M24 15V8M24 12c2-6 8-8 13-6-1 6-7 8-13 6Z"/>'),
};
export const MARCA = '<svg class="marca" viewBox="0 0 40 40" aria-hidden="true" focusable="false"><path d="M19 21C9 21 2 14 2 4c10 0 17 7 17 17Z" fill="#9DB29A"/><path d="M21 21c0-10 7-17 17-17 0 10-7 17-17 17Z" fill="#0F4C5C"/><path d="M4 25h32c-2 7-8 12-16 12S6 32 4 25Z" fill="#E9B8A0"/></svg>';
const trazos = { buscar: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>', flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>', atras: '<path d="M19 12H5M11 6l-6 6 6 6"/>', bajar: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>', fuera: '<path d="M8 16 17 7M9 7h8v8"/>', menu: '<path d="M4 8h16M4 16h16"/>' };
export const icono = (k) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${trazos[k]}</svg>`;
