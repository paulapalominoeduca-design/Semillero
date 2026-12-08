addEventListener('DOMContentLoaded', () => {
  const caja = document.getElementById('camino');
  const NIVELES = [
    { ini: [0, 3], meta: [3, 3], rocas: [] },
    { ini: [0, 3], meta: [2, 1], rocas: [[1, 3]] },
    { ini: [0, 0], meta: [3, 3], rocas: [[1, 1], [2, 1], [2, 3]] },
    { ini: [3, 3], meta: [0, 0], rocas: [[3, 2], [1, 2], [1, 1], [2, 0]] },
  ];
  const DIR = { arriba: [0, -1, '↑'], abajo: [0, 1, '↓'], izquierda: [-1, 0, '←'], derecha: [1, 0, '→'] };
  let nivel = 0, pasos = [], pos, ocupado = false;
  const igual = (a, b) => a[0] === b[0] && a[1] === b[1];

  function pintar(mensaje = '') {
    const n = NIVELES[nivel];
    let celdas = '';
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      const p = [x, y], roca = n.rocas.some((r) => igual(r, p));
      const cont = igual(p, pos) ? '<i class="ficha-semilla"></i>' : igual(p, n.meta) ? '<i class="ficha-agua"></i>' : roca ? '<i class="ficha-roca"></i>' : '';
      const nombre = igual(p, pos) ? 'semilla' : igual(p, n.meta) ? 'agua' : roca ? 'piedra' : 'vacía';
      celdas += `<span class="casilla" role="img" aria-label="Fila ${y + 1}, columna ${x + 1}: ${nombre}">${cont}</span>`;
    }
    caja.innerHTML = `<p>Reto ${nivel + 1} de ${NIVELES.length}. Lleva la semilla hasta el agua sin pisar las piedras.</p>
      <div class="cuadricula">${celdas}</div>
      <p class="secuencia" aria-live="polite">${pasos.length ? pasos.map((p) => `<span aria-label="${p}">${DIR[p][2]}</span>`).join('') : 'Tu programa está vacío.'}</p>
      <div class="mandos">${Object.entries(DIR).map(([k, v]) => `<button type="button" data-d="${k}" aria-label="Añadir ${k}">${v[2]}</button>`).join('')}</div>
      <div class="acciones"><button type="button" class="boton" data-a="probar">Probar</button><button type="button" class="boton boton--linea" data-a="borrar">Borrar último</button></div>
      <p class="juego__msg" role="status">${mensaje}</p>`;
  }
  const reiniciar = (msg) => { pos = [...NIVELES[nivel].ini]; pintar(msg); };
  caja.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b || ocupado) return;
    if (b.dataset.d && pasos.length < 12) { pasos.push(b.dataset.d); reiniciar(); }
    else if (b.dataset.a === 'borrar') { pasos.pop(); reiniciar(); }
    else if (b.dataset.a === 'siguiente') { nivel = (nivel + 1) % NIVELES.length; pasos = []; reiniciar(); }
    else if (b.dataset.a === 'probar') {
      if (!pasos.length) return reiniciar('Añade al menos una flecha.');
      ocupado = true;
      const n = NIVELES[nivel];
      pos = [...n.ini];
      let fallo = 0;
      for (let i = 0; i < pasos.length; i++) {
        const sig = [pos[0] + DIR[pasos[i]][0], pos[1] + DIR[pasos[i]][1]];
        if (sig.some((v) => v < 0 || v > 3) || n.rocas.some((r) => igual(r, sig))) { fallo = i + 1; break; }
        pos = sig; pintar();
        await new Promise((r) => setTimeout(r, 380));
      }
      ocupado = false;
      if (!fallo && igual(pos, n.meta)) {
        pintar('¡La semilla ha llegado al agua!');
        const s = document.createElement('button');
        s.type = 'button'; s.className = 'boton'; s.dataset.a = 'siguiente'; s.textContent = nivel === NIVELES.length - 1 ? 'Volver a empezar' : 'Siguiente reto';
        caja.append(s); s.focus();
      } else pintar(fallo ? `El paso ${fallo} no se puede hacer. ¿Qué cambiarías?` : 'Aún no ha llegado. ¿Qué falta?');
    }
  });
  reiniciar();
});
