export const esc = (v = '') => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const slug = (v = '') => String(v).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
export const lista = (v) => (Array.isArray(v) ? v : v ? [v] : []).filter((x) => x !== '' && x != null);
export const urlSegura = (u = '') => (/^(https?:\/\/|mailto:|\/(?!\/))/i.test(String(u).trim()) ? String(u).trim() : '');
export const fechaLarga = (f) => {
  const d = new Date(String(f).slice(0, 10) + 'T12:00:00Z');
  return isNaN(d) ? '' : d.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
};

// Formato sencillo para los textos largos: "## Subtítulo", "- elemento", "1. paso", **negrita**, [texto](https://...)
export function texto(md = '') {
  const linea = (s) => esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]*)\)/g, '<a href="$2">$1</a>');
  let out = '', abierta = '', parrafo = [];
  const cierraP = () => { if (parrafo.length) out += `<p>${parrafo.map(linea).join(' ')}</p>`; parrafo = []; };
  const cierraL = () => { if (abierta) out += `</${abierta}>`; abierta = ''; };
  for (const bruta of String(md || '').split(/\r?\n/)) {
    const l = bruta.trim();
    const li = l.match(/^(?:([-*•])|\d+[.)])\s+(.*)/);
    if (!l) { cierraP(); cierraL(); }
    else if (l.startsWith('#')) { cierraP(); cierraL(); out += `<h3>${linea(l.replace(/^#+\s*/, ''))}</h3>`; }
    else if (li) {
      cierraP();
      const tipo = li[1] ? 'ul' : 'ol';
      if (abierta !== tipo) { cierraL(); out += `<${tipo}>`; abierta = tipo; }
      out += `<li>${linea(li[2])}</li>`;
    } else { cierraL(); parrafo.push(l); }
  }
  cierraP(); cierraL();
  return out;
}
