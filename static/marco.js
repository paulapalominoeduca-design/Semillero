addEventListener('DOMContentLoaded', () => {
  for (const m of document.querySelectorAll('.marco')) m.querySelector('button').addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = m.dataset.src; f.title = m.dataset.titulo; f.allow = 'fullscreen; xr-spatial-tracking'; f.allowFullscreen = true;
    m.replaceChildren(f); m.classList.add('marco--activo');
  });
});
