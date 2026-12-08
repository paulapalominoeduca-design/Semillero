# Semillero: plataforma de recursos educativos

- Publicación: comando de compilación `node build.mjs`, carpeta de salida `dist`. Sin dependencias.
- Contenido: `content/` (un archivo por recurso, proyecto o artículo). Imágenes y documentos: `media/`.
- Editor visual: `.pages.yml` (Pages CMS). Si añades un campo al contenido, añádelo también ahí o el editor lo borrará al guardar.
- Categorías: `src/taxonomia.mjs` (si las cambias, actualiza también las listas de `.pages.yml`).
- Diseño: `static/estilos.css`. Plantillas: `build.mjs` y `src/marca.mjs`. Sistema gráfico: `src/arte.mjs`.
- Marca: semilla, brote, raíz, anillos y vaina. Estados: Semilla (idea), Brote (diseñada), Fruto (realizada).
- Vista previa sin servidor: `node build.mjs --local` y abrir `vista-previa/index.html`.
- Tipografías Fraunces y DM Sans con licencia SIL OFL (ver `static/fonts`).

Instrucciones sin programar: GUIA.pdf
