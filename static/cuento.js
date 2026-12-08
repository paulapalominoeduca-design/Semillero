addEventListener('DOMContentLoaded', () => {
  const caja = document.getElementById('cuento');
  const E = {
    inicio: ['Había una semilla pequeña en una maceta. Quería ser árbol, y quería serlo ya.', [['Regarla un poco', 'agua'], ['Regarla con toda la jarra', 'charco']]],
    charco: ['La semilla flotaba. «¡Demasiado!», dijo. A veces, querer ayudar mucho no es lo que alguien necesita.', [['Esperar a que la tierra se seque', 'agua']]],
    agua: ['La tierra quedó húmeda y blanda. Pasó un día y no se veía nada.', [['Escarbar para mirar', 'mirar'], ['Ponerla junto a la ventana y esperar', 'esperar']]],
    mirar: ['La semilla se asustó con tanta luz de golpe. Por dentro estaba ocurriendo algo que todavía no se veía.', [['Taparla con cuidado y esperar', 'esperar']]],
    esperar: ['Una mañana apareció un hilo verde. La semilla había estado creciendo primero hacia abajo: estaba haciendo raíces.', [['¿Qué necesitará ahora?', 'fin']]],
    fin: ['Fin. Para conversar: ¿qué cosas tuyas crecen aunque todavía no se vean?', [['Volver a empezar', 'inicio']]],
  };
  function ir(k, mover) {
    const [txt, ops] = E[k];
    caja.innerHTML = `<div class="escena escena--${k}" aria-hidden="true"><i class="sol"></i><i class="tallo"></i><i class="grano"></i><i class="tierra"></i></div><p class="relato" tabindex="-1">${txt}</p><div class="acciones">${ops.map(([t, d]) => `<button type="button" class="boton boton--linea" data-ir="${d}">${t}</button>`).join('')}</div>`;
    if (mover) caja.querySelector('.relato').focus();
  }
  caja.addEventListener('click', (e) => { const b = e.target.closest('[data-ir]'); if (b) ir(b.dataset.ir, true); });
  ir('inicio');
});
