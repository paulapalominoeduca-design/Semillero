document.documentElement.classList.add('js');
addEventListener('DOMContentLoaded', () => {
  const btn = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
  if (btn) {
    btn.hidden = false;
    const poner = (abierto) => { nav.classList.toggle('abierto', abierto); btn.setAttribute('aria-expanded', abierto); };
    btn.addEventListener('click', () => poner(!nav.classList.contains('abierto')));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('abierto')) { poner(false); btn.focus(); } });
  }
  const copiar = async (txt) => {
    try { await navigator.clipboard.writeText(txt); return true; }
    catch { const t = document.createElement('textarea'); t.value = txt; document.body.append(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok; }
  };
  const enlace = document.querySelector('[data-copiar-enlace]');
  if (enlace) { enlace.hidden = false; enlace.addEventListener('click', async () => { enlace.textContent = (await copiar(location.href)) ? 'Enlace copiado' : 'No se pudo copiar'; }); }
  const imp = document.querySelector('[data-imprimir]');
  if (imp) { imp.hidden = false; imp.addEventListener('click', () => print()); }

  const form = document.getElementById('contacto');
  if (form && !form.getAttribute('action')) {
    const estado = document.getElementById('estado-contacto');
    const mensaje = () => { const d = new FormData(form); return `${d.get('mensaje')}\n\n${d.get('nombre')}\n${d.get('email')}${d.get('centro') ? '\n' + d.get('centro') : ''}`; };
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      location.href = `mailto:${form.dataset.correo}?subject=${encodeURIComponent('Consulta desde la web')}&body=${encodeURIComponent(mensaje())}`;
      estado.textContent = 'Si no se abre tu programa de correo, usa «Copiar mensaje».';
    });
    document.getElementById('copiar-mensaje').addEventListener('click', async () => {
      if (!form.elements.mensaje.value.trim()) { estado.textContent = 'Escribe primero el mensaje.'; return; }
      estado.textContent = (await copiar(mensaje())) ? 'Mensaje copiado.' : 'No se pudo copiar.';
    });
  }
});

// Carril de líneas de trabajo y aparición de las raíces
addEventListener('DOMContentLoaded', () => {
  for (const c of document.querySelectorAll('[data-carril]')) {
    const pista = c.firstElementChild, botones = c.querySelector('.carril__botones');
    const ver = () => { botones.hidden = pista.scrollWidth <= pista.clientWidth + 4; };
    ver(); addEventListener('resize', ver);
    botones.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) pista.scrollBy({ left: Number(b.dataset.dir) * pista.clientWidth * 0.7, behavior: 'smooth' }); });
  }
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { threshold: 0.15 });
  document.querySelectorAll('.obra, .preguntas li, .hero__arte').forEach((el) => { el.classList.add('brotable'); io.observe(el); });
});
