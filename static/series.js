addEventListener('DOMContentLoaded', () => {
  const caja = document.getElementById('juego');
  const PIEZAS = [
    ['círculo melocotón', '<circle cx="20" cy="20" r="17" fill="#D9886A"/>'],
    ['cuadrado petróleo', '<rect x="4" y="4" width="32" height="32" fill="#0F4C5C"/>'],
    ['triángulo amarillo', '<path d="M20 3 38 36H2Z" fill="#D8B632"/>'],
    ['semicírculo verde', '<path d="M2 29a18 18 0 0 1 36 0Z" fill="#6F8F6B"/>'],
  ];
  const PATRONES = ['AB', 'AAB', 'ABB', 'ABC', 'AABB', 'ABCD'];
  const svg = (i) => `<svg viewBox="0 0 40 40" aria-hidden="true">${PIEZAS[i][1]}</svg>`;
  const barajar = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
  let nivel = 0;
  function ronda() {
    const patron = PATRONES[nivel], orden = barajar([0, 1, 2, 3]);
    const largo = Math.max(5, patron.length * 2 + 1);
    const serie = Array.from({ length: largo + 1 }, (_, i) => orden['ABCD'.indexOf(patron[i % patron.length])]);
    const solucion = serie.pop();
    caja.innerHTML = `<p>Serie ${nivel + 1} de ${PATRONES.length}</p>
      <div class="serie" role="img" aria-label="Serie: ${serie.map((i) => PIEZAS[i][0]).join(', ')} y un hueco">${serie.map((i) => `<span class="celda">${svg(i)}</span>`).join('')}<span class="celda celda--hueco">?</span></div>
      <div class="opciones">${barajar([0, 1, 2, 3]).map((i) => `<button type="button" class="celda" data-i="${i}" aria-label="${PIEZAS[i][0]}">${svg(i)}</button>`).join('')}</div>
      <p class="juego__msg" role="status"></p><p class="siguiente"></p>`;
    const msg = caja.querySelector('.juego__msg');
    caja.querySelectorAll('button[data-i]').forEach((b) => b.addEventListener('click', () => {
      if (Number(b.dataset.i) !== solucion) { msg.textContent = 'Mira otra vez cómo se repite.'; return; }
      const hueco = caja.querySelector('.celda--hueco');
      hueco.innerHTML = svg(solucion);
      caja.querySelectorAll('button[data-i]').forEach((x) => (x.disabled = true));
      const fin = nivel === PATRONES.length - 1;
      msg.textContent = fin ? '¡Has completado todas las series!' : '¡Muy bien!';
      const s = document.createElement('button');
      s.type = 'button'; s.className = 'boton'; s.textContent = fin ? 'Volver a empezar' : 'Siguiente serie';
      s.addEventListener('click', () => { nivel = fin ? 0 : nivel + 1; ronda(); });
      caja.querySelector('.siguiente').append(s); s.focus();
    }));
  }
  ronda();
});
