addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('filtros');
  const tarjetas = [...document.querySelectorAll('#resultados > article')];
  const recuento = document.getElementById('recuento'), vacio = document.getElementById('sin-resultados'), mas = document.getElementById('ver-mas');
  const CAMPOS = ['q', 'coleccion', 'edades', 'area', 'finalidad', 'etapa', 'categoria', 'tema', 'tipo', 'contenido', 'etiqueta'];
  const PASO = 24;
  let limite = PASO;
  const limpio = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

  const params = new URLSearchParams(location.search);
  for (const c of CAMPOS) if (params.get(c)) form.elements[c].value = params.get(c);
  if (['etapa', 'categoria', 'tema', 'contenido', 'etiqueta'].some((c) => params.get(c))) form.querySelector('details').open = true;

  function aplicar() {
    const v = Object.fromEntries(CAMPOS.map((c) => [c, form.elements[c].value]));
    const palabras = limpio(v.q).split(/\s+/).filter(Boolean);
    let n = 0;
    for (const t of tarjetas) {
      const ok = palabras.every((p) => t.dataset.texto.includes(p)) &&
        CAMPOS.slice(1).every((c) => !v[c] || t.dataset[c].split(' ').includes(v[c]));
      if (ok) n++;
      t.hidden = !ok || n > limite;
    }
    recuento.textContent = n === 1 ? '1 contenido' : `${n} contenidos`;
    vacio.hidden = n > 0;
    mas.hidden = n <= limite;
    const q = new URLSearchParams(Object.entries(v).filter(([, x]) => x));
    history.replaceState(null, '', location.pathname + (q.size ? '?' + q : '') + location.hash);
  }
  const reiniciar = () => { limite = PASO; aplicar(); };
  form.addEventListener('input', reiniciar);
  form.addEventListener('change', reiniciar);
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('reset', () => setTimeout(reiniciar));
  mas.addEventListener('click', () => { limite += PASO; aplicar(); });
  aplicar();
});
