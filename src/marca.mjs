// Páginas de marca: inicio, estudio, proyectos, laboratorio, demos, revista y centros.
import { LINEAS, ESTADOS, TEMAS_REVISTA, TIPOS_DEMO, TEMAS } from './taxonomia.mjs';
import { esc, lista, texto, urlSegura, fechaLarga } from './util.mjs';
import { portada, insignia, franja, GLIFOS, icono } from './arte.mjs';

// Los huecos entre [corchetes] no se muestran a los centros
const relleno = (v) => typeof v === 'string' && v.trim() !== '' && !v.trim().startsWith('[');
const DOMINIOS = ['view.genially.com', 'view.genial.ly', 'scratch.mit.edu', 'edu.delightex.com', 'app.delightex.com', 'edu.cospaces.io'];
const incrustable = (u) => { try { const x = new URL(u); return x.protocol === 'https:' && DOMINIOS.includes(x.hostname) ? x.href : ''; } catch { return ''; } };

export default async function paginasDeMarca(c) {
  const { pagina, cabecera, tarjeta, rejilla, imagen, estado, leyenda, vacio, recursos, proyectos, experimentos, demos, publicaciones, todo, AJ, SOBRE, BASE, leerJSON } = c;
  const CENTROS = leerJSON('content/centros.json', {});
  const mas = (href, txt) => `<a class="mas" href="${href}">${txt} ${icono('flecha')}</a>`;
  const insignes = proyectos.filter((p) => p.destacado);

  const lineas = () => `<div class="carril" data-carril><div class="carril__pista" tabindex="0" role="region" aria-label="Líneas de trabajo">${LINEAS.map((l) => `<article class="linea linea--${l.id}"><div class="linea__forma">${GLIFOS[l.glifo]}</div><p class="linea__letra">${l.letra}</p><h3><a href="/estudio/${l.id}/">${l.nombre}</a></h3><p class="linea__sub">${l.sub}</p><p>${l.desc}</p></article>`).join('')}</div>
  <div class="cont carril__botones" hidden><button type="button" data-dir="-1" aria-label="Anterior">${icono('atras')}</button><button type="button" data-dir="1" aria-label="Siguiente">${icono('flecha')}</button></div></div>`;

  const vitrina = (items) => `<div class="vitrina">${items.map((p, i) => `<article class="obra"><div class="obra__img vaina">${imagen(p)}</div><div class="obra__txt"><p class="obra__num">${String(i + 1).padStart(2, '0')}</p><h3><a href="${p.url}">${esc(p.titulo)}</a></h3><p>${esc(p.resumen || '')}</p>${estado(p, true)}</div></article>`).join('')}</div>`;

  const preguntas = (items) => `<ol class="preguntas">${items.map((e, i) => `<li><span class="preguntas__n">${String(i + 1).padStart(2, '0')}</span><div><h3><a href="${e.url}">${esc(e.titulo)}</a></h3><p>${esc([e.edad, e.resumen].filter(Boolean).join(' · '))}</p></div>${estado(e)}<div class="preguntas__img" aria-hidden="true">${imagen(e)}</div></li>`).join('')}</ol>`;

  const demoCard = (d) => `<article class="demo"><div class="demo__img">${imagen(d)}</div><div><p class="meta">${esc(TIPOS_DEMO.find((t) => t.id === d.tipo)?.nombre || 'Demostración')}${d.edad ? ` · ${esc(d.edad)}` : ''}</p><h3><a href="${d.url}">${esc(d.titulo)}</a></h3><p>${esc(d.resumen || '')}</p><p class="demo__fin"><strong>Para qué sirve:</strong> ${esc(d.finalidad || '')}</p></div></article>`;

  const revista = (items) => items.length ? `<div class="revista">${items.map((a, i) => `<article class="pieza-rev${i === 0 ? ' pieza-rev--abre' : ''}">${i < 2 ? `<div class="pieza-rev__img">${imagen(a)}</div>` : ''}<p class="meta">${esc(TEMAS_REVISTA.find((t) => t.id === a.seccion)?.nombre || 'Artículo')} · ${esc(fechaLarga(a.fecha))}${a.ejemplo ? ' <span class="ejemplo">Ejemplo</span>' : ''}</p><h3><a href="${a.url}">${esc(a.titulo)}</a></h3><p>${esc(a.resumen || '')}</p></article>`).join('')}</div>` : vacio('la revista');

  // ---------- inicio ----------
  const puertas = [
    ['/recursos/', 'Recursos', 'Descargar materiales', portada('puerta-recursos', { ambiente: 'mantequilla' }), 'semilla'],
    ['/demos/', 'Jugar', 'Probar ahora', insignia('demo-camino'), 'hoja'],
    ['/proyectos/', 'Proyectos', 'Ideas con recorrido', insignia('historias'), 'flor'],
    ['/laboratorio/', 'Laboratorio', 'Preguntas por probar', insignia('pensamiento'), 'vainap'],
    ['/revista/', 'Revista', 'Leer y pensar', portada('puerta-revista', { ambiente: 'lila' }), 'gota'],
  ];
  pagina({
    url: '/', titulo: 'Ideas para Infantil y primer ciclo de Primaria', descripcion: AJ.descripcion,
    datos: BASE ? [{ '@context': 'https://schema.org', '@type': 'WebSite', name: AJ.nombre, url: BASE + '/', inLanguage: 'es', ...(AJ.autora && { author: { '@type': 'Person', name: AJ.autora } }), potentialAction: { '@type': 'SearchAction', target: BASE + '/recursos/?q={q}', 'query-input': 'required name=q' } }] : [],
    cuerpo: `<section class="cont entrada"><h1>Ideas que <span class="subraya">echan raíces<svg viewBox="0 0 300 30" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" class="raiz" d="M3 14C70 4 150 22 297 9M96 13c4 7 2 10-3 15M190 14c-2 6 3 9 9 12"/></svg></span> en el aula</h1>
<p class="entradilla">${esc(AJ.presentacion || '')}</p>
<form class="buscador" action="/recursos/" role="search"><label for="q-inicio" class="oculto">Buscar</label>${icono('buscar')}<input id="q-inicio" name="q" type="search" placeholder="¿Qué buscas? emociones, series, cuentos…"><button class="boton" type="submit">Buscar</button></form></section>
<nav class="cont puertas" aria-label="Qué quieres hacer">${puertas.map(([u, n, s, arte, forma]) => `<a class="puerta puerta--${forma}" href="${u}"><span class="puerta__forma">${AJ.fotoPortada && forma === 'semilla' && c.archivoExiste(AJ.fotoPortada, '/') ? `<img src="${esc(AJ.fotoPortada)}" alt="">` : arte}</span><strong>${n}</strong><small>${s}</small></a>`).join('')}</nav>
<section class="banda banda--arena"><div class="cont bloque"><div class="cab-sec"><h2>Para llevarte a clase</h2>${mas('/recursos/', 'Ver todos')}</div><div class="rejilla">${recursos.filter((r) => r.destacado).slice(0, 4).map((d) => tarjeta(d)).join('')}</div></div></section>
<section class="cont bloque"><div class="cab-sec"><h2>Lo que estoy imaginando</h2>${mas('/proyectos/', 'Ver los proyectos')}</div><div class="rejilla">${insignes.slice(0, 3).map((d) => tarjeta(d)).join('')}</div></section>`,
  });

  // ---------- estudio ----------
  pagina({ url: '/estudio/', titulo: 'Estudio de diseño pedagógico', descripcion: 'Cinco líneas de trabajo: Learning Design, EdTech, Inclusive Design, Creative Resources y School & Family.', migas: [[null, 'Estudio']],
    cuerpo: `${cabecera('El estudio', 'Parto de una necesidad real del aula, diseño, pruebo y mejoro.', 'estudio-cab')}
<section class="cont bloque"><ol class="proceso">${[['Escuchar', 'Qué ocurre en el aula y qué se quiere cambiar.'], ['Diseñar', 'Objetivos, experiencias, materiales y barreras previsibles.'], ['Prototipar', 'Una primera versión sencilla que se pueda probar.'], ['Observar y mejorar', 'Recoger evidencias y revisar la propuesta.']].map(([t, d]) => `<li><h2>${t}</h2><p>${d}</p></li>`).join('')}</ol></section>
<section class="bloque estudio-inicio"><div class="cont"><h2>Líneas de trabajo</h2></div>${lineas()}</section>` });
  for (const l of LINEAS) {
    const its = todo.filter((d) => d.lineas.includes(l.id));
    pagina({ url: `/estudio/${l.id}/`, titulo: `${l.nombre}: ${l.sub.toLowerCase()}`, descripcion: l.desc, migas: [['/estudio/', 'Estudio'], [null, l.nombre]],
      cuerpo: `<div class="mundo-linea linea--${l.id}">${cabecera(l.nombre, l.desc, 'linea-' + l.id, `<ul class="entrega">${l.entrega.map((e) => `<li>${e}</li>`).join('')}</ul>`, portada('linea-' + l.id, { ambiente: l.ambiente }))}</div><section class="cont bloque"><h2>En esta línea</h2>${its.length ? rejilla(its) : vacio('esta línea')}</section>` });
  }

  // ---------- proyectos y laboratorio ----------
  pagina({ url: '/proyectos/', titulo: 'Proyectos educativos insignia', descripcion: 'Proyectos propios para Educación Infantil y primer ciclo de Primaria, con su estado de desarrollo.', migas: [[null, 'Proyectos']],
    cuerpo: `${cabecera('Proyectos insignia', 'Propuestas con recorrido: del concepto a la evaluación.', 'proyectos-cab', leyenda())}<section class="cont bloque"><h2 class="oculto">Listado</h2>${proyectos.length ? vitrina(proyectos) : vacio('proyectos')}</section>` });
  pagina({ url: '/laboratorio/', titulo: 'Laboratorio de Ideas', descripcion: 'Experimentos educativos: programación sin pantallas, museo en el aula, matemáticas, autorregulación e inteligencia artificial.', migas: [[null, 'Laboratorio de Ideas']],
    cuerpo: `${cabecera('Laboratorio de Ideas', 'Aquí las propuestas empiezan como preguntas. Cada ficha explica el problema, la idea, cómo probarla y qué observar.', 'laboratorio-cab', leyenda())}<section class="cont bloque"><h2 class="oculto">Experimentos</h2>${experimentos.length ? preguntas(experimentos) : vacio('el laboratorio')}</section>` });

  // ---------- demostraciones ----------
  pagina({ url: '/demos/', titulo: 'Demostraciones interactivas', descripcion: 'Juegos, cuentos interactivos y actividades de pensamiento computacional para probar.', migas: [[null, 'Demos']],
    cuerpo: `${cabecera('Zona de demostraciones', 'No hace falta imaginarlo: pruébalo. Cada demostración explica su finalidad educativa.', 'demos-cab')}
<section class="cont bloque"><h2 class="oculto">Disponibles</h2><div class="demos">${demos.map(demoCard).join('')}</div></section>
${TIPOS_DEMO.some((t) => !demos.some((d) => d.tipo === t.id)) ? `<section class="cont bloque"><h2>En preparación</h2><ul class="pendientes">${TIPOS_DEMO.filter((t) => !demos.some((d) => d.tipo === t.id)).map((t) => `<li>${GLIFOS.semilla}<div><h3>${t.nombre}</h3><p>${t.desc}</p></div></li>`).join('')}</ul></section>` : ''}
<section class="cont bloque llamada"><h2>Recursos descargables</h2><a class="boton" href="/descargas/">Ir a las descargas</a></section>` });
  for (const d of demos) {
    const marco = incrustable(d.incrustar);
    const cuerpoDemo = d.juego === 'camino' || d.juego === 'cuento' ? `<div id="${d.juego}" class="tablero"><noscript><p class="aviso">Esta demostración necesita JavaScript.</p></noscript></div>`
      : `${marco ? `<div class="marco" data-src="${esc(marco)}" data-titulo="${esc(d.titulo)}">${portada(d.id)}<p>Al cargarla se conecta con un servicio externo, que puede usar cookies.</p><button type="button" class="boton">Cargar aquí</button></div>` : ''}${d.destino ? `<p><a class="boton${marco ? ' boton--linea' : ''}" href="${esc(d.destino)}" ${/^https?:/.test(d.destino) ? 'target="_blank" rel="noopener"' : ''}>Abrir la demostración ${icono(/^https?:/.test(d.destino) ? 'fuera' : 'flecha')}</a></p>` : marco ? '' : '<p class="aviso">Esta demostración todavía no tiene enlace.</p>'}`;
    pagina({ url: d.url, titulo: d.titulo, descripcion: d.finalidad || d.resumen, migas: [['/demos/', 'Demos'], [null, d.titulo]], scripts: d.juego === 'camino' || d.juego === 'cuento' ? [`/assets/${d.juego}.js`] : marco ? ['/assets/marco.js'] : [],
      cuerpo: `<section class="cont juego"><h1>${esc(d.titulo)}</h1><p class="entradilla">${esc(d.resumen || '')}</p>${d.revision ? '<p class="aviso"><strong>Borrador inicial</strong> pendiente de revisión por la autora.</p>' : ''}${cuerpoDemo}<div class="finalidad"><h2>Finalidad educativa</h2><p>${esc(d.finalidad || '')}</p></div></section>` });
  }

  // ---------- revista ----------
  const bloqueRevista = (url, titulo, items, migas) => pagina({ url, titulo, descripcion: 'Análisis breves sobre metodologías, tecnología, inclusión, evaluación y Educación Infantil.', migas, indexar: items.length > 0,
    cuerpo: `<header class="cont cabeza-revista"><h1>${url === '/revista/' ? 'Revista <em>Semillero</em>' : esc(titulo)}</h1><p class="entradilla">Investigación y tendencias en educación, explicadas con rigor y sin promesas mágicas.</p><nav aria-label="Temas de la revista"><ul>${TEMAS_REVISTA.map((t) => `<li><a href="/revista/tema/${t.id}/"${url.endsWith(`/tema/${t.id}/`) ? ' aria-current="page"' : ''}>${t.nombre}</a></li>`).join('')}</ul></nav></header><section class="cont bloque"><h2 class="oculto">Artículos</h2>${revista(items)}</section>` });
  bloqueRevista('/revista/', 'Revista de innovación educativa', publicaciones, [[null, 'Revista']]);
  for (const t of TEMAS_REVISTA) bloqueRevista(`/revista/tema/${t.id}/`, t.nombre, publicaciones.filter((p) => p.seccion === t.id), [['/revista/', 'Revista'], [null, t.nombre]]);

  // ---------- colaborar (discreto: solo en el pie y en «Sobre mí») ----------
  pagina({ url: '/centros/', titulo: CENTROS.titular || 'Ideas para compartir', descripcion: CENTROS.intro, migas: [[null, 'Colaborar']],
    cuerpo: `${cabecera(CENTROS.titular || 'Ideas para compartir', CENTROS.intro || '', 'centros-cab')}
<section class="cont bloque"><h2>Cosas que me apetece pensar en compañía</h2><ol class="aportes">${lista(CENTROS.propuestas).map((p) => `<li><h3>${esc(p.titulo)}</h3><p>${esc(p.detalle)}</p><p class="aportes__entrega"><strong>Qué podríamos preparar:</strong> ${esc(p.entrega)}</p>${urlSegura(p.enlace) ? mas(esc(p.enlace), 'Ver por dónde voy') : ''}</li>`).join('')}</ol><p class="centro"><a href="/contacto/">Escríbeme</a></p></section>` });
}
