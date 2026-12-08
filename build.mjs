// Generador de la web. No necesita instalar nada: node build.mjs
import { readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync, cpSync, existsSync, statSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { INFANTIL, PRIMARIA, TIPOS, TEMAS, HERRAMIENTAS, ETAPAS, AREAS, ESTADOS, LINEAS, COLECCIONES, EDADES, FINALIDADES, TEMAS_REVISTA, TIPOS_DEMO } from './src/taxonomia.mjs';
import { esc, slug, lista, urlSegura, fechaLarga, texto } from './src/util.mjs';
import { portada, insignia, heroArte, franja, GLIFOS, MARCA, icono } from './src/arte.mjs';

const LOCAL = process.argv.includes('--local'); // vista previa que se abre con doble clic
const SALIDA = LOCAL ? 'vista-previa' : 'dist';
const avisos = [];

function leerJSON(ruta, defecto) {
  if (!existsSync(ruta)) return defecto;
  try { return JSON.parse(readFileSync(ruta, 'utf8')); }
  catch (e) { console.error(`\nERROR: el archivo "${ruta}" tiene un fallo de formato (una coma o unas comillas).\n${e.message}\n`); process.exit(1); }
}
const AJ = leerJSON('content/ajustes.json', {});
const SOBRE = leerJSON('content/sobre-mi.json', {});
const SITIO = AJ.nombre || 'Semillero';
const BASE = String(AJ.url || '').replace(/\/+$/, '');

function coleccion(carpeta, seccion, clase) {
  const dir = join('content', carpeta), vistos = new Set();
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => {
    const d = leerJSON(join(dir, f), {});
    const id = slug(f.replace(/\.json$/, ''));
    if (vistos.has(id)) avisos.push(`Nombre de archivo repetido: ${f}`);
    vistos.add(id);
    return { ...d, id, clase, url: `/${seccion}/${id}/`, titulo: d.titulo || id, etapa: lista(d.etapa), categorias: lista(d.categorias), temas: lista(d.temas), lineas: lista(d.lineas), colecciones: lista(d.colecciones), edades: lista(d.edades), finalidades: lista(d.finalidades), etiquetas: lista(d.etiquetas) };
  }).filter((d) => !d.borrador).sort((a, b) => String(b.fecha || '').localeCompare(String(a.fecha || '')) || a.titulo.localeCompare(b.titulo, 'es'));
}
const recursos = coleccion('recursos', 'recursos', 'Recurso');
const proyectos = coleccion('proyectos', 'proyectos', 'Proyecto');
const publicaciones = coleccion('publicaciones', 'revista', 'Artículo');
const experimentos = coleccion('experimentos', 'laboratorio', 'Experimento');
const demos = coleccion('demos', 'demos', 'Demostración').map((d) => ({ ...d, destino: urlSegura(d.enlace) }));
const porOrden = (a, b) => (a.orden ?? 99) - (b.orden ?? 99);
proyectos.sort(porOrden); experimentos.sort(porOrden); demos.sort(porOrden);
const todo = [...recursos, ...proyectos, ...experimentos, ...demos, ...publicaciones].sort((a, b) => String(b.fecha || '').localeCompare(String(a.fecha || '')));
const hayEjemplos = todo.some((d) => d.ejemplo);

const nombreDe = (arr, id) => arr.find((x) => x.id === id)?.nombre;
const nombreCategoria = (c) => { const [e, ...r] = c.split(':'); return nombreDe(e === 'infantil' ? INFANTIL : PRIMARIA, r.join(':')); };
for (const d of todo) for (const c of d.categorias) if (!nombreCategoria(c)) avisos.push(`${d.url}: categoría desconocida "${c}"`);

function archivoExiste(ruta, donde) {
  if (!ruta) return false;
  if (!ruta.startsWith('/media/')) return !!urlSegura(ruta);
  const real = decodeURIComponent(ruta.slice(1));
  if (!existsSync(real)) { avisos.push(`${donde}: no encuentro el archivo ${ruta}`); return false; }
  return true;
}
const peso = (ruta) => {
  if (!ruta?.startsWith('/media/')) return '';
  const b = statSync(decodeURIComponent(ruta.slice(1))).size;
  return b > 1e6 ? `${(b / 1e6).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(b / 1024))} KB`;
};

// ---------- piezas comunes ----------
const ambienteDe = (d) => LINEAS.find((l) => l.id === d.lineas?.[0])?.ambiente;
const imagen = (d, clase = '', cargaPronta = false) => {
  const carga = cargaPronta ? 'fetchpriority="high"' : 'loading="lazy"';
  if (d.portada && archivoExiste(d.portada, d.url)) return `<img class="foto ${clase}" src="${esc(d.portada)}" alt="${esc(d.portadaAlt || '')}" width="800" height="600" ${carga} decoding="async">`;
  if (d.lamina && archivoExiste(d.lamina, d.url)) return `<div class="mesa mesa--${ambienteDe(d) || 'arena'} ${clase}">${portada(d.id, { ambiente: ambienteDe(d) })}<img src="${esc(d.lamina)}" alt="Vista del material descargable" ${carga} decoding="async"></div>`;
  return d.ilustracion ? insignia(d.ilustracion, clase) : portada(d.id || d.titulo, { clase });
};
const estado = (d, largo = false) => {
  if (!['Proyecto', 'Experimento'].includes(d.clase)) return '';
  const e = ESTADOS.find((x) => x.id === d.estado) || ESTADOS[0];
  return `<span class="estado estado--${e.id}">${GLIFOS[e.glifo]}<span>${e.nombre}${largo ? ` · ${e.desc.toLowerCase()}` : ''}</span></span>`;
};
const leyenda = () => `<ul class="leyenda" aria-label="Estados de crecimiento">${ESTADOS.map((e) => `<li class="estado--${e.id}">${GLIFOS[e.glifo]}<span><strong>${e.nombre}</strong> ${e.desc}</span></li>`).join('')}</ul>`;

const marcaEjemplo = (d) => (d.ejemplo ? '<span class="ejemplo">Ejemplo</span>' : '');
const etapasTxt = (d) => d.etapa.map((e) => (e === 'infantil' ? 'Infantil' : 'Primaria')).join(' y ');
const sobretitulo = (d) => [d.clase === 'Recurso' ? nombreDe(TIPOS, d.tipo) || 'Recurso' : d.clase === 'Artículo' ? nombreDe(TEMAS_REVISTA, d.seccion) || 'Artículo' : d.clase, etapasTxt(d)].filter(Boolean).join(' · ');

const bajarRapido = (d) => {
  const a = lista(d.archivos).find((x) => x?.archivo?.startsWith('/media/') && archivoExiste(x.archivo, d.url));
  return a ? `<a class="bajar" href="${esc(a.archivo)}" download>${icono('bajar')} Descargar<span class="oculto"> ${esc(d.titulo)}</span></a>` : '';
};
const tarjeta = (d, variante = 'normal', h = 'h3', datos = '') => `<article class="tarjeta tarjeta--${variante}"${datos}>
  <div class="tarjeta__img">${imagen(d)}</div>
  <div class="tarjeta__txt"><p class="meta">${esc(sobretitulo(d))} ${marcaEjemplo(d)}</p>
  <${h} class="tarjeta__t"><a href="${d.url}">${esc(d.titulo)}</a></${h}>
  <p>${esc(d.resumen || '')}</p>${estado(d)}${d.clase === 'Recurso' ? bajarRapido(d) : ''}</div></article>`;

const fila = (d) => `<li class="fila"><p class="meta">${esc(fechaLarga(d.fecha))}</p><div><h3><a href="${d.url}">${esc(d.titulo)}</a></h3><p>${esc(sobretitulo(d))} ${marcaEjemplo(d)}</p></div>${icono('flecha')}</li>`;

const rejilla = (items, variante) => `<div class="rejilla">${items.map((d) => tarjeta(d, variante)).join('')}</div>`;
const vacio = (que = 'esta categoría') => `<div class="vacio">${franja('vacio-' + que)}<h2>Estamos preparando materiales</h2><p>Todavía no hay contenidos publicados en ${esc(que)}.</p><a class="boton" href="/recursos/">Explorar toda la biblioteca</a></div>`;
const seccionCab = (titulo, href, etiqueta) => `<div class="cab-sec"><h2>${titulo}</h2>${href ? `<a class="mas" href="${href}">${etiqueta} ${icono('flecha')}</a>` : ''}</div>`;
const etiquetasHTML = (tags) => (tags.length ? `<ul class="etiquetas" aria-label="Etiquetas">${tags.map((t) => `<li><a href="/etiquetas/${slug(t)}/">${esc(t)}</a></li>`).join('')}</ul>` : '');

const NAV = [['/recursos/', 'Recursos'], ['/demos/', 'Jugar'], ['/proyectos/', 'Proyectos'], ['/laboratorio/', 'Laboratorio'], ['/revista/', 'Revista'], ['/sobre-mi/', 'Sobre mí']];
const MUNDOS = [['/estudio/', 'estudio'], ['/proyectos/', 'proyectos'], ['/laboratorio/', 'laboratorio'], ['/revista/', 'revista'], ['/demos/', 'demos'], ['/juegos/', 'demos'], ['/centros/', 'centros'], ['/sobre-mi/', 'centros']];

const paginas = [];
function pagina({ url, titulo, descripcion, cuerpo, migas = [], datos = [], imagenOG, tipoOG = 'website', indexar = true, scripts = [], archivo }) {
  const tituloSEO = url === '/' ? `${SITIO} | ${titulo}` : `${titulo} | ${SITIO}`;
  const desc = String(descripcion || AJ.descripcion || '').slice(0, 160);
  const abs = (u) => (/^https?:/.test(u) ? u : BASE + u);
  const og = imagenOG && /\.(jpe?g|png|webp)$/i.test(imagenOG) ? imagenOG : '/assets/img/compartir.png';
  const ld = [...datos];
  if (migas.length && BASE) ld.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['/', 'Inicio'], ...migas].map(([u, n], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: BASE + (u || url) })) });
  const migasHTML = migas.length ? `<nav class="migas cont" aria-label="Migas de pan"><ol><li><a href="/">Inicio</a></li>${migas.map(([u, n]) => (u ? `<li><a href="${u}">${esc(n)}</a></li>` : `<li aria-current="page">${esc(n)}</li>`)).join('')}</ol></nav>` : '';
  const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(tituloSEO)}</title>
<meta name="description" content="${esc(desc)}">
${AJ.autora ? `<meta name="author" content="${esc(AJ.autora)}">` : ''}
${indexar ? '' : '<meta name="robots" content="noindex, follow">'}
${BASE ? `<link rel="canonical" href="${esc(BASE + url)}">\n<meta property="og:url" content="${esc(BASE + url)}">` : ''}
<meta property="og:type" content="${tipoOG}">
<meta property="og:locale" content="es_ES">
<meta property="og:site_name" content="${esc(SITIO)}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(abs(og))}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0F4C5C">
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="${esc(SITIO)}" href="/feed.xml">
<link rel="preload" href="/assets/fonts/fraunces-600.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/estilos.css">
${ld.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('')}
<script src="/assets/web.js"></script>
${scripts.map((s) => `<script src="${s}" defer></script>`).join('')}
</head>
<body data-mundo="${MUNDOS.find(([u]) => url.startsWith(u))?.[1] || 'base'}">
<a class="saltar" href="#contenido">Saltar al contenido</a>
<header class="cabecera"><div class="cont cabecera__in">
  <a class="logo" href="/">${MARCA}<span>${esc(SITIO)}<small>${esc(AJ.lema || '')}</small></span></a>
  <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav" hidden>${icono('menu')}<span>Menú</span></button>
  <nav id="nav" class="nav" aria-label="Principal"><ul>${NAV.map(([u, n]) => `<li><a href="${u}"${url.startsWith(u) ? ' aria-current="page"' : ''}>${n}</a></li>`).join('')}</ul></nav>
  <a class="lupa" href="/recursos/#buscar" aria-label="Buscar recursos">${icono('buscar')}</a>
</div></header>
<main id="contenido">
${migasHTML}
${cuerpo}
</main>
<footer class="pie"><div class="cont pie__in">
  <div><a class="logo logo--pie" href="/">${MARCA}<span>${esc(SITIO)}<small>${esc(AJ.lema || '')}</small></span></a><p>${esc(AJ.descripcion || '')}</p></div>
  <nav aria-label="Explorar"><h2>Explorar</h2><ul>${[...NAV, ['/estudio/', 'Estudio'], ['/centros/', 'Colaborar']].map(([u, n]) => `<li><a href="${u}">${n}</a></li>`).join('')}</ul></nav>
  <nav aria-label="Más"><h2>Más</h2><ul><li><a href="/infantil/">Infantil</a></li><li><a href="/primaria/">Primaria</a></li><li><a href="/descargas/">Descargas</a></li><li><a href="/innovacion/">Innovación</a></li><li><a href="/digitales/">Herramientas digitales</a></li><li><a href="/novedades/">Novedades</a></li><li><a href="/etiquetas/">Etiquetas</a></li><li><a href="/contacto/">Contacto</a></li><li><a href="/feed.xml">Canal RSS</a></li></ul></nav>
  <nav aria-label="Legal"><h2>Legal</h2><ul><li><a href="/aviso-legal/">Aviso legal</a></li><li><a href="/privacidad/">Privacidad</a></li><li><a href="/cookies/">Cookies</a></li></ul></nav>
</div><p class="cont pie__c">© ${new Date().getFullYear()} ${esc(SITIO)}${AJ.autora ? ` · Un proyecto de ${esc(AJ.autora)}` : ''}${hayEjemplos ? ' · Los contenidos marcados como «Ejemplo» son de demostración.' : ''}</p></footer>
</body>
</html>`;
  paginas.push({ url, html, indexar, archivo });
}

const cabecera = (titulo, intro, semilla, extra = '', arte = '') => `<header class="portadilla"><div class="cont portadilla__in"><div><h1>${esc(titulo)}</h1><p class="entradilla">${esc(intro)}</p>${extra}</div><div class="vaina">${arte || portada(semilla)}</div></div></header>`;

await (await import('./src/marca.mjs')).default({ pagina, cabecera, tarjeta, fila, rejilla, imagen, estado, leyenda, vacio, seccionCab, nombreDe, archivoExiste, etiquetasHTML, recursos, proyectos, experimentos, demos, publicaciones, todo, AJ, SOBRE, SITIO, BASE, leerJSON });

// ---------- etapas y categorías ----------
for (const [etapa, nombre, cats, intro] of [
  ['infantil', 'Educación Infantil', INFANTIL, 'Propuestas para aprender jugando, explorando y conviviendo en las primeras edades.'],
  ['primaria', 'Educación Primaria', PRIMARIA, 'Materiales y proyectos para comprender, crear y cooperar de 6 a 12 años.'],
]) {
  const deEtapa = todo.filter((d) => d.etapa.includes(etapa));
  const de = (c) => todo.filter((d) => d.categorias.includes(`${etapa}:${c}`));
  pagina({ url: `/${etapa}/`, titulo: `Recursos de ${nombre}`, descripcion: intro, migas: [[null, nombre]],
    cuerpo: `${cabecera(nombre, intro, etapa + '-cab')}<section class="cont bloque"><h2 class="oculto">Categorías</h2><ul class="categorias">${cats.map((c, i) => `<li><a href="/${etapa}/${c.id}/"><span class="categorias__forma f${i % 6}" aria-hidden="true"></span><h3>${c.nombre}</h3><p>${c.desc}</p><small>${de(c.id).length === 1 ? '1 contenido' : de(c.id).length ? de(c.id).length + ' contenidos' : 'En preparación'}</small></a></li>`).join('')}</ul></section>
<section class="cont bloque">${seccionCab('Lo último en la etapa', `/recursos/?etapa=${etapa}`, 'Filtrar la etapa')}${deEtapa.length ? rejilla(deEtapa.slice(0, 6)) : vacio('esta etapa')}</section>` });
  for (const c of cats) {
    const items = de(c.id);
    pagina({ url: `/${etapa}/${c.id}/`, titulo: `${c.nombre} en ${nombre}`, descripcion: c.desc, indexar: items.length > 0, migas: [[`/${etapa}/`, nombre], [null, c.nombre]],
      cuerpo: `${cabecera(c.nombre, c.desc, etapa + c.id)}<section class="cont bloque"><h2 class="oculto">Contenidos</h2>${items.length ? rejilla(items) : vacio('esta categoría')}</section>` });
  }
}

// ---------- biblioteca con buscador y filtros ----------
{
  const opciones = (arr) => arr.map(([v, n]) => `<option value="${esc(v)}">${esc(n)}</option>`).join('');
  const select = (id, etiqueta, ops) => `<div class="campo"><label for="f-${id}">${etiqueta}</label><select id="f-${id}" name="${id}"><option value="">Todo</option>${ops}</select></div>`;
  const usadas = [...new Map(todo.flatMap((d) => d.etiquetas).map((t) => [slug(t), t])).entries()].sort((a, b) => a[1].localeCompare(b[1], 'es'));
  const datos = (d) => {
    const busc = [d.titulo, d.resumen, d.descripcion, d.cuerpo, d.area, d.nivel, d.edad, etapasTxt(d), ...d.etiquetas, ...d.categorias.map(nombreCategoria), ...d.temas.map((t) => nombreDe(TEMAS, t)), nombreDe(TIPOS, d.tipo), nombreDe(HERRAMIENTAS, d.herramienta)].filter(Boolean).join(' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    return ` data-texto="${esc(busc)}" data-contenido="${slug(d.clase)}" data-etapa="${d.etapa.join(' ')}" data-categoria="${d.categorias.join(' ')}" data-tema="${d.temas.join(' ')}" data-tipo="${d.clase === 'Recurso' ? esc(d.tipo || '') : ''}" data-edades="${d.edades.join(' ')}" data-coleccion="${d.colecciones.join(' ')}" data-finalidad="${d.finalidades.join(' ')}" data-area="${slug(d.area || '')}" data-etiqueta="${d.etiquetas.map(slug).join(' ')}"`;
  };
  pagina({ url: '/recursos/', titulo: 'Recursos educativos propios', descripcion: 'Busca y filtra recursos de Infantil y Primaria por etapa, categoría, temática y tipo de material.', migas: [[null, 'Recursos']], scripts: ['/assets/biblioteca.js'],
    cuerpo: `<div class="cont bib-cab"><h1>Biblioteca de <em>recursos</em></h1><p class="entradilla">Materiales organizados por colección, edad, área y finalidad. También puedes buscar proyectos, experimentos y artículos.</p></div>
<form class="cont filtros" id="filtros" role="search">
  <div class="buscador" id="buscar">${icono('buscar')}<label for="f-q" class="oculto">Buscar</label><input id="f-q" name="q" type="search" placeholder="Busca por título, tema o etiqueta" autocomplete="off"></div>
  <fieldset class="colecciones"><legend class="oculto">Colección</legend>${[['', 'Todo'], ...COLECCIONES.map((c) => [c.id, c.nombre])].map(([v, n]) => `<label><input type="radio" name="coleccion" value="${v}"${v ? '' : ' checked'}><span>${n}</span></label>`).join('')}</fieldset>
  <div class="filtros__sel">
  ${select('edades', 'Edad', opciones(EDADES.map((e) => [e.id, e.nombre])))}
  ${select('area', 'Área', opciones(AREAS.map((a) => [slug(a), a])))}
  ${select('tipo', 'Tipo de recurso', opciones(TIPOS.map((t) => [t.id, t.nombre])))}
  ${select('finalidad', 'Finalidad educativa', opciones(FINALIDADES.map((f) => [f.id, f.nombre])))}
  </div>
  <details class="mas-filtros"><summary>Más filtros</summary><div class="filtros__sel">
  ${select('etapa', 'Etapa', opciones(ETAPAS.map((e) => [e.id, e.nombre])))}
  ${select('categoria', 'Categoría', `<optgroup label="Infantil">${opciones(INFANTIL.map((c) => ['infantil:' + c.id, c.nombre]))}</optgroup><optgroup label="Primaria">${opciones(PRIMARIA.map((c) => ['primaria:' + c.id, c.nombre]))}</optgroup>`)}
  ${select('tema', 'Temática', opciones(TEMAS.map((t) => [t.id, t.nombre])))}
  ${select('contenido', 'Contenido', opciones([['recurso', 'Recursos'], ['proyecto', 'Proyectos'], ['experimento', 'Experimentos'], ['demostracion', 'Demostraciones'], ['articulo', 'Artículos']]))}
  ${select('etiqueta', 'Etiqueta', opciones(usadas))}
  </div></details>
  <div class="filtros__estado"><p id="recuento" role="status">${todo.length} contenidos</p><button type="reset" class="enlace">Quitar filtros</button></div>
</form>
<div class="cont bloque bloque--corto"><h2 class="oculto">Resultados</h2><div class="rejilla" id="resultados">${todo.map((d) => tarjeta(d, 'normal', 'h3', datos(d))).join('')}</div>
<div class="vacio" id="sin-resultados" hidden><h2>No hay coincidencias</h2><p>Prueba con otra palabra o quita algún filtro.</p></div>
<p class="centro"><button type="button" class="boton boton--linea" id="ver-mas" hidden>Mostrar más</button></p></div>` });
}

// ---------- descargas, innovación, digitales ----------
function indiceYDetalle({ base, nombre, titulo, intro, grupos, items, estilo }) {
  const principales = grupos.filter((g) => g.id !== 'propuesta');
  const conArchivo = base === 'descargas' ? recursos.filter((r) => lista(r.archivos).length) : [];
  pagina({ url: `/${base}/`, titulo, descripcion: intro, migas: [[null, nombre]],
    cuerpo: `${cabecera(nombre, intro, base + '-cab')}<section class="cont bloque"><h2 class="oculto">Apartados</h2><ul class="${estilo}">${principales.map((g, i) => `<li><a href="/${base}/${g.id}/"><span class="categorias__forma f${i % 6}" aria-hidden="true"></span><h3>${g.nombre}</h3><p>${g.desc}</p><small>${items(g.id).length ? items(g.id).length + (items(g.id).length === 1 ? ' contenido' : ' contenidos') : 'En preparación'}</small></a></li>`).join('')}</ul></section>
${conArchivo.length ? `<section class="cont bloque">${seccionCab('Descargas directas')}<ul class="archivos">${conArchivo.flatMap((r) => lista(r.archivos).map((a) => descarga(a, r, r.titulo))).join('')}</ul></section>` : ''}
${base === 'digitales' ? `<section class="cont bloque">${seccionCab('Juega ahora')}<div class="juego-promo">${portada('juego-series')}<div><h3>Sigue la serie</h3><p>Un juego de patrones para Infantil y primer ciclo. Funciona en pizarra digital, tableta y móvil.</p><a class="boton" href="/juegos/series/">Abrir el juego</a></div></div></section>` : ''}` });
  for (const g of principales) {
    const its = items(g.id);
    pagina({ url: `/${base}/${g.id}/`, titulo: `${g.nombre}: recursos educativos`, descripcion: g.desc, indexar: its.length > 0 || base === 'innovacion', migas: [[`/${base}/`, nombre], [null, g.nombre]],
      cuerpo: `${cabecera(g.nombre, g.desc, base + g.id)}<section class="cont bloque">${g.url ? `<p><a class="boton boton--linea" href="${g.url}" target="_blank" rel="noopener">Web oficial de ${g.nombre} ${icono('fuera')}<span class="oculto">(se abre en otra pestaña)</span></a></p>` : ''}${g.id === 'juegos-interactivos' ? '<p><a class="boton" href="/juegos/series/">Jugar a «Sigue la serie»</a></p>' : ''}<h2 class="oculto">Contenidos</h2>${its.length ? rejilla(its) : vacio('este apartado')}</section>` });
  }
}
function descarga(a, d, contexto) {
  if (!a?.archivo || !archivoExiste(a.archivo, d.url)) return '';
  const ext = extname(a.archivo).slice(1).toUpperCase() || 'ARCHIVO';
  const local = a.archivo.startsWith('/media/');
  return `<li><a href="${esc(a.archivo)}" ${local ? 'download' : 'target="_blank" rel="noopener"'}><span class="archivos__ext">${esc(ext.slice(0, 4))}</span><span><strong>${esc(a.nombre || 'Descargar archivo')}</strong><small>${esc([contexto, peso(a.archivo)].filter(Boolean).join(' · '))}</small></span>${icono(local ? 'bajar' : 'fuera')}</a></li>`;
}
indiceYDetalle({ base: 'descargas', nombre: 'Recursos descargables', titulo: 'Recursos educativos descargables', intro: 'Una biblioteca organizada de materiales para imprimir y llevar al aula.', grupos: TIPOS, items: (id) => recursos.filter((r) => r.tipo === id), estilo: 'categorias' });
indiceYDetalle({ base: 'innovacion', nombre: 'Innovación educativa', titulo: 'Innovación educativa en Infantil y Primaria', intro: 'Metodologías y tecnología al servicio del aprendizaje, no al revés.', grupos: TEMAS, items: (id) => todo.filter((d) => d.temas.includes(id)), estilo: 'categorias categorias--dos' });
indiceYDetalle({ base: 'digitales', nombre: 'Recursos digitales', titulo: 'Actividades digitales e interactivas', intro: 'Actividades creadas con herramientas digitales, listas para abrir y adaptar.', grupos: HERRAMIENTAS, items: (id) => todo.filter((d) => d.herramienta === id), estilo: 'categorias' });

// ---------- fichas ----------
const relacionados = (d) => todo.filter((o) => o.url !== d.url && o.clase !== 'Demostración').map((o) => [o, o.etiquetas.filter((t) => d.etiquetas.includes(t)).length * 2 + o.categorias.filter((c) => d.categorias.includes(c)).length * 2 + o.temas.filter((t) => d.temas.includes(t)).length]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([o]) => o);

function ficha(d, seccion, nombreSec, bloques) {
  const datos = [['Estado', d.estado !== undefined || ['Proyecto', 'Experimento'].includes(d.clase) ? (ESTADOS.find((e) => e.id === d.estado) || ESTADOS[0]).desc : ''], ['Línea de trabajo', d.lineas.map((l) => nombreDe(LINEAS, l)).filter(Boolean).join(', ')], ['Etapa', etapasTxt(d)], ['Nivel', d.nivel], ['Edad recomendada', d.edad], ['Área', d.area], ['Temática', d.temas.map((t) => nombreDe(TEMAS, t)).filter(Boolean).join(', ')], ['Tipo', nombreDe(TIPOS, d.tipo)], ['Duración', d.duracion], ['Publicado', fechaLarga(d.fecha)]].filter(([, v]) => v);
  const items = (v) => (lista(v).length ? `<ul>${lista(v).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '');
  const archivos = lista(d.archivos).map((a) => descarga(a, d)).join('');
  const enlaces = lista(d.enlaces).filter((e) => urlSegura(e.url)).map((e) => { const fuera = /^https?:/.test(e.url); return `<li><a href="${esc(urlSegura(e.url))}" ${fuera ? 'target="_blank" rel="noopener"' : ''}>${esc(e.texto || e.url)} ${icono(fuera ? 'fuera' : 'flecha')}</a></li>`; }).join('');
  const galeria = lista(d.galeria).filter((g) => archivoExiste(g.imagen, d.url)).map((g) => `<figure><img src="${esc(g.imagen)}" alt="${esc(g.alt || '')}" loading="lazy" decoding="async">${g.pie ? `<figcaption>${esc(g.pie)}</figcaption>` : ''}</figure>`).join('');
  const sec = [
    ['descripcion', 'Descripción', texto(d.descripcion || d.cuerpo)],
    ...bloques(d, items),
    ['galeria', 'Fotografías', galeria && `<div class="galeria">${galeria}</div>`],
    ['archivos', 'Archivos descargables', archivos && `<ul class="archivos">${archivos}</ul>`],
    ['enlaces', 'Actividades y enlaces', enlaces && `<ul class="enlaces">${enlaces}</ul>`],
  ].filter(([, , h]) => h);
  const rel = relacionados(d);
  pagina({ url: d.url, titulo: d.titulo, descripcion: d.resumen, tipoOG: 'article', imagenOG: d.portada, migas: [[`/${seccion}/`, nombreSec], [null, d.titulo]],
    datos: BASE ? [{ '@context': 'https://schema.org', '@type': d.clase === 'Artículo' ? 'Article' : 'LearningResource', name: d.titulo, headline: d.titulo, description: d.resumen, inLanguage: 'es', datePublished: d.fecha, url: BASE + d.url, ...(d.clase !== 'Artículo' && { educationalLevel: etapasTxt(d), keywords: d.etiquetas.join(', '), isAccessibleForFree: true }), ...(SOBRE.nombre && !SOBRE.pendiente && { author: { '@type': 'Person', name: SOBRE.nombre } }) }] : [],
    cuerpo: `<article class="ficha ficha--${slug(d.clase)}"><header class="cont ficha__cab"><div><p class="meta">${esc(sobretitulo(d))}</p><h1>${esc(d.titulo)}</h1><p class="entradilla">${esc(d.resumen || '')}</p>
${estado(d, true)}
${d.revision ? '<p class="aviso"><strong>Borrador inicial.</strong> Pendiente de que la autora lo revise y lo haga suyo. No se ha llevado al aula.</p>' : ''}
${d.ejemplo ? '<p class="aviso"><strong>Contenido de ejemplo.</strong> Sirve para mostrar cómo queda una ficha. Revísalo, adáptalo o elimínalo antes de difundir la web.</p>' : ''}
<div class="acciones">${archivos ? `<a class="boton" href="#archivos">${icono('bajar')} Descargar</a>` : ''}<button type="button" class="boton boton--linea" data-copiar-enlace hidden>Copiar enlace</button><button type="button" class="boton boton--linea" data-imprimir hidden>Imprimir ficha</button></div></div>
<div class="ficha__img vaina">${imagen(d, '', true)}</div></header>
<div class="cont ficha__cuerpo"><aside class="ficha__lado">${datos.length ? `<dl>${datos.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}${sec.length > 2 ? `<nav aria-label="En esta página"><h2>En esta página</h2><ul>${sec.map(([id, t]) => `<li><a href="#${id}">${t}</a></li>`).join('')}</ul></nav>` : ''}</aside>
<div class="ficha__texto">${sec.map(([id, t, h]) => `<section id="${id}"><h2>${t}</h2>${h}</section>`).join('')}${etiquetasHTML(d.etiquetas)}</div></div></article>
${rel.length ? `<section class="cont bloque">${seccionCab('También te puede interesar')}${rejilla(rel)}</section>` : ''}` });
}
for (const d of recursos) ficha(d, 'recursos', 'Recursos', (r, items) => [
  ['utilidad', 'Utilidad pedagógica', texto(r.utilidad)],
  ['objetivos', 'Objetivos didácticos', items(r.objetivos)],
  ['competencias', 'Competencias específicas', texto(r.competencias)],
  ['saberes', 'Saberes básicos', texto(r.saberes)],
  ['materiales', 'Materiales necesarios', items(r.materiales)],
  ['desarrollo', 'Instrucciones y desarrollo', texto(r.desarrollo)],
  ['adaptaciones', 'Adaptaciones y atención a la diversidad', texto(r.adaptaciones)],
]);
for (const d of proyectos) ficha(d, 'proyectos', 'Proyectos', (r, items) => [
  ['justificacion', 'Justificación pedagógica', texto(r.justificacion)],
  ['objetivos', 'Objetivos', items(r.objetivos)],
  ['competencias', 'Competencias', texto(r.competencias)],
  ['metodologia', 'Metodología', texto(r.metodologia)],
  ['desarrollo', 'Secuencia de experiencias', texto(r.desarrollo)],
  ['materiales', 'Materiales', items(r.materiales)],
  ['evaluacion', 'Evaluación', texto(r.evaluacion)],
  ['adaptaciones', 'Atención a la diversidad', texto(r.adaptaciones)],
  ['centros', 'Cómo adaptarlo a otros centros', texto(r.adaptacionCentros)],
  ['resultados', 'Resultados', r.estado === 'fruto' ? texto(r.resultados) : ''],
]);
for (const d of experimentos) ficha(d, 'laboratorio', 'Laboratorio de Ideas', (r, items) => [
  ['problema', 'El problema', texto(r.problema)],
  ['idea', 'La idea', texto(r.idea)],
  ['objetivos', 'Objetivos', items(r.objetivos)],
  ['competencias', 'Competencias', texto(r.competencias)],
  ['materiales', 'Materiales', items(r.materiales)],
  ['desarrollo', 'Paso a paso', texto(r.desarrollo)],
  ['evaluacion', 'Evaluación y evidencias', texto(r.evaluacion)],
  ['mejoras', 'Mejoras y adaptaciones', texto(r.mejoras)],
]);
for (const d of publicaciones) ficha(d, 'revista', 'Revista', () => []);

pagina({ url: '/novedades/', titulo: 'Novedades', descripcion: 'Los últimos recursos, proyectos y artículos publicados.', migas: [[null, 'Novedades']],
  cuerpo: `${cabecera('Novedades', 'Lo último que se ha publicado en la plataforma.', 'novedades-cab')}<section class="cont bloque estrecho"><h2 class="oculto">Listado</h2><ol class="filas">${todo.slice(0, 40).map(fila).join('')}</ol></section>` });

// ---------- etiquetas ----------
const tags = new Map();
for (const d of todo) for (const t of d.etiquetas) { const k = slug(t); if (!tags.has(k)) tags.set(k, { nombre: t, items: [] }); tags.get(k).items.push(d); }
pagina({ url: '/etiquetas/', titulo: 'Etiquetas', descripcion: 'Explora los recursos por etiquetas.', migas: [[null, 'Etiquetas']],
  cuerpo: `${cabecera('Etiquetas', 'Otra forma de recorrer la biblioteca.', 'etiquetas-cab')}<section class="cont bloque"><h2 class="oculto">Todas</h2><ul class="etiquetas etiquetas--nube">${[...tags].sort((a, b) => a[1].nombre.localeCompare(b[1].nombre, 'es')).map(([k, v]) => `<li><a href="/etiquetas/${k}/">${esc(v.nombre)} <small>${v.items.length}</small></a></li>`).join('')}</ul></section>` });
for (const [k, v] of tags) pagina({ url: `/etiquetas/${k}/`, titulo: `Recursos sobre ${v.nombre}`, descripcion: `Recursos educativos etiquetados como ${v.nombre}.`, indexar: v.items.length > 1, migas: [['/etiquetas/', 'Etiquetas'], [null, v.nombre]],
  cuerpo: `${cabecera(v.nombre, 'Contenidos con esta etiqueta.', 'tag-' + k)}<section class="cont bloque"><h2 class="oculto">Contenidos</h2>${rejilla(v.items)}</section>` });

// ---------- sobre mí, contacto, legales, juego, 404 ----------
{
  const hitos = (arr) => `<ol class="hitos">${lista(arr).map((h) => `<li><span>${esc(h.periodo || '')}</span><div><h3>${esc(h.titulo || '')}</h3><p>${esc(h.detalle || '')}</p></div></li>`).join('')}</ol>`;
  pagina({ url: '/sobre-mi/', titulo: 'Sobre mí', descripcion: SOBRE.presentacion, migas: [[null, 'Sobre mí']], indexar: !SOBRE.pendiente,
    cuerpo: `<section class="cont sobre"><div class="sobre__img vaina">${SOBRE.foto && archivoExiste(SOBRE.foto, '/sobre-mi/') ? `<img src="${esc(SOBRE.foto)}" alt="${esc(SOBRE.nombre || '')}">` : portada('retrato', { ambiente: 'salvia' })}</div><div><h1>${esc(SOBRE.nombre || 'Sobre mí')}</h1><p class="meta">${esc(SOBRE.cargo || '')}</p>${SOBRE.pendiente ? '<p class="aviso"><strong>Pendiente de completar.</strong> Los textos entre corchetes son huecos para rellenar.</p>' : ''}<p class="entradilla">${esc(SOBRE.presentacion || '')}</p><h2>Filosofía educativa</h2>${texto(SOBRE.filosofia)}</div></section>
<section class="cont bloque dos"><h2>Formación</h2>${hitos(SOBRE.formacion)}</section><section class="cont bloque dos"><h2>Experiencia</h2>${hitos(SOBRE.experiencia)}</section>
${[['Especialidades', SOBRE.especialidades], ['Competencias', SOBRE.competencias], ['Herramientas que uso', SOBRE.herramientas]].filter(([, v]) => lista(v).length).map(([t, v]) => `<section class="cont bloque bloque--corto dos"><h2>${t}</h2><ul class="etiquetas">${lista(v).map((x) => `<li><span>${esc(x)}</span></li>`).join('')}</ul></section>`).join('')}
<section class="cont bloque llamada"><p><a href="/centros/">Ideas para compartir</a> · <a href="/contacto/">Escríbeme</a></p></section>` });

  const correo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(AJ.correo || '') ? AJ.correo : '';
  const endpoint = /^https:\/\//.test(AJ.formulario || '') ? AJ.formulario : '';
  pagina({ url: '/contacto/', titulo: 'Contacto', descripcion: 'Contacto para docentes y centros educativos.', migas: [[null, 'Contacto']],
    cuerpo: `<section class="cont contacto"><div><h1>Escríbeme</h1><p class="entradilla">Una duda sobre un material, una idea que quieras compartir o simplemente saludar.</p>${correo ? `<p>Correo: <a href="mailto:${esc(correo)}">${esc(correo)}</a></p>` : '<p class="aviso"><strong>Pendiente:</strong> falta añadir el correo de contacto en Ajustes. Mientras tanto, el formulario solo permite copiar el mensaje.</p>'}${urlSegura(AJ.instagram) ? `<p><a href="${esc(AJ.instagram)}" target="_blank" rel="noopener">Instagram ${icono('fuera')}</a></p>` : ''}${portada('contacto-semillero')}</div>
<form class="formulario" id="contacto" ${endpoint ? `action="${esc(endpoint)}" method="post"` : `data-correo="${esc(correo)}"`}>
<div class="campo"><label for="c-nombre">Nombre</label><input id="c-nombre" name="nombre" autocomplete="name" required></div>
<div class="campo"><label for="c-email">Tu correo</label><input id="c-email" name="email" type="email" autocomplete="email" required></div>
<div class="campo"><label for="c-centro">Centro educativo (opcional)</label><input id="c-centro" name="centro" autocomplete="organization"></div>
<div class="campo"><label for="c-msg">Mensaje</label><textarea id="c-msg" name="mensaje" rows="6" required></textarea></div>
<label class="check"><input type="checkbox" required> <span>He leído la <a href="/privacidad/">política de privacidad</a>.</span></label>
<div class="acciones">${endpoint || correo ? `<button class="boton" type="submit">${endpoint ? 'Enviar mensaje' : 'Preparar correo'}</button>` : ''}${endpoint ? '' : '<button class="boton boton--linea" type="button" id="copiar-mensaje">Copiar mensaje</button>'}</div>
${endpoint ? '' : correo ? '<p class="nota">Se abrirá tu programa de correo con el mensaje escrito. No se envía nada hasta que tú lo confirmes.</p>' : ''}
<p id="estado-contacto" class="nota" role="status"></p></form></section>` });
}
for (const [id, titulo] of [['aviso-legal', 'Aviso legal'], ['privacidad', 'Política de privacidad'], ['cookies', 'Política de cookies']]) {
  const t = leerJSON(`content/legal/${id}.json`, { texto: '' });
  pagina({ url: `/${id}/`, titulo, descripcion: `${titulo} de ${SITIO}.`, indexar: false, migas: [[null, titulo]],
    cuerpo: `<article class="cont legal"><h1>${titulo}</h1>${t.pendiente ? '<p class="aviso"><strong>Texto pendiente de completar y revisar.</strong> No es asesoramiento jurídico: debe adaptarse a tu situación y a la normativa aplicable antes de difundir la web.</p>' : ''}${texto(t.texto)}</article>` });
}
pagina({ url: '/juegos/series/', titulo: 'Sigue la serie: juego de patrones', descripcion: 'Juego interactivo gratuito para trabajar series y patrones en Infantil y primer ciclo de Primaria.', migas: [['/digitales/', 'Recursos digitales'], [null, 'Sigue la serie']], scripts: ['/assets/series.js'],
  cuerpo: `<section class="cont juego"><h1>Sigue la serie</h1><p class="entradilla">Observa el patrón y elige la pieza que va después.</p><div id="juego"><noscript><p class="aviso">Este juego necesita JavaScript.</p></noscript></div></section>` });
pagina({ url: '/404.html', archivo: '404.html', titulo: 'Página no encontrada', indexar: false, cuerpo: `<section class="cont bloque llamada">${franja('404')}<h1>Esta página no existe</h1><p>Puede que haya cambiado de dirección.</p><a class="boton" href="/recursos/">Ir a la biblioteca</a></section>` });

// ---------- escritura ----------
rmSync(SALIDA, { recursive: true, force: true });
mkdirSync(SALIDA, { recursive: true });
cpSync('static', join(SALIDA, 'assets'), { recursive: true });
if (existsSync('media')) cpSync('media', join(SALIDA, 'media'), { recursive: true });
if (existsSync('raiz')) cpSync('raiz', SALIDA, { recursive: true }); // archivos que deben ir en la raíz (p. ej. verificación de Google)

for (const p of paginas) {
  const archivo = p.archivo || join(p.url.slice(1), 'index.html');
  let html = p.html;
  if (LOCAL) {
    const sube = '../'.repeat(archivo.split('/').length - 1) || './';
    html = html.replace(/(href|src|action)="\/(?!\/)([^"?#]*)([^"]*)"/g, (_, at, ruta, cola) => `${at}="${sube}${ruta === '' || ruta.endsWith('/') ? ruta + 'index.html' : ruta}${cola}"`);
  }
  mkdirSync(dirname(join(SALIDA, archivo)), { recursive: true });
  writeFileSync(join(SALIDA, archivo), html);
}
const x = (s) => esc(s);
const indexables = paginas.filter((p) => p.indexar);
if (BASE) writeFileSync(join(SALIDA, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexables.map((p) => `<url><loc>${x(BASE + p.url)}</loc></url>`).join('\n')}\n</urlset>\n`);
else avisos.push('Falta la dirección de la web en Ajustes: sin ella no se genera sitemap.xml.');
writeFileSync(join(SALIDA, 'robots.txt'), `User-agent: *\nAllow: /\n${BASE ? `Sitemap: ${BASE}/sitemap.xml\n` : ''}`);
writeFileSync(join(SALIDA, 'feed.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>${x(SITIO)}</title><link>${x(BASE || '/')}</link><description>${x(AJ.descripcion || '')}</description><language>es</language>${todo.slice(0, 20).map((d) => `<item><title>${x(d.titulo)}</title><link>${x(BASE + d.url)}</link><guid isPermaLink="false">${x(d.url)}</guid><description>${x(d.resumen || '')}</description></item>`).join('')}</channel></rss>\n`);
writeFileSync(join(SALIDA, '_headers'), `/*\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: SAMEORIGIN\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n  Content-Security-Policy: default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; frame-src https://view.genially.com https://view.genial.ly https://scratch.mit.edu https://edu.delightex.com https://app.delightex.com https://edu.cospaces.io; form-action 'self' https: mailto:; base-uri 'self'; object-src 'none'\n`);

if (existsSync('media/imagenes')) for (const f of readdirSync('media/imagenes')) if (statSync(join('media/imagenes', f)).size > 600_000) avisos.push(`La imagen ${f} pesa más de 600 KB: redúcela para que la web cargue rápido.`);
console.log(`Web generada en "${SALIDA}": ${paginas.length} páginas, ${recursos.length} recursos, ${proyectos.length} proyectos, ${publicaciones.length} artículos.`);
if (avisos.length) console.log('\nAvisos:\n- ' + [...new Set(avisos)].join('\n- '));
