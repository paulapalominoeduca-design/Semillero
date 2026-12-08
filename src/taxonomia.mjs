// Categorías de la web. Cada línea: [identificador, nombre, descripción].
// El identificador no debe cambiarse una vez publicado (forma parte de la dirección web).
const t = (filas) => filas.map(([id, nombre, desc]) => ({ id, nombre, desc }));

export const INFANTIL = t([
  ['situaciones-de-aprendizaje', 'Situaciones de aprendizaje', 'Propuestas con un reto cercano que da sentido a lo que se aprende.'],
  ['unidades-didacticas', 'Unidades didácticas', 'Secuencias organizadas en torno a un tema, con sesiones y evaluación.'],
  ['proyectos-educativos', 'Proyectos educativos', 'Investigaciones que nacen de las preguntas del grupo.'],
  ['cuentos-y-narraciones', 'Cuentos y narraciones', 'Relatos para escuchar, conversar, dramatizar e inventar.'],
  ['lectoescritura', 'Lectoescritura', 'Conciencia fonológica, nombre propio y primeros textos con sentido.'],
  ['logico-matematica', 'Lógico-matemática', 'Clasificar, seriar, contar, medir y pensar con las manos.'],
  ['educacion-emocional', 'Educación emocional', 'Reconocer, nombrar y acompañar lo que sentimos.'],
  ['rincones-y-ambientes', 'Rincones y ambientes de aprendizaje', 'Espacios que invitan a elegir, explorar y convivir.'],
  ['psicomotricidad', 'Psicomotricidad', 'Movimiento, equilibrio y conocimiento del propio cuerpo.'],
  ['recursos-manipulativos', 'Recursos manipulativos', 'Materiales para tocar, construir y experimentar.'],
  ['atencion-a-la-diversidad', 'Atención a la diversidad', 'Apoyos y ajustes para que todo el alumnado participe.'],
  ['dua', 'DUA', 'Diseño Universal para el Aprendizaje aplicado a la etapa.'],
]);

export const PRIMARIA = t([
  ['proyectos-interdisciplinares', 'Proyectos interdisciplinares', 'Un mismo reto trabajado desde varias áreas.'],
  ['situaciones-de-aprendizaje', 'Situaciones de aprendizaje', 'Contextos reales en los que aplicar lo aprendido.'],
  ['actividades-por-areas', 'Actividades por áreas', 'Propuestas concretas para integrar en el día a día.'],
  ['lengua', 'Recursos de lengua', 'Comprensión, expresión oral, escritura y gusto por leer.'],
  ['matematicas', 'Matemáticas', 'Razonamiento, resolución de problemas y manipulación.'],
  ['ciencias', 'Ciencias', 'Observar, preguntar, experimentar y explicar.'],
  ['educacion-artistica', 'Educación artística', 'Crear con la imagen, el sonido y el cuerpo.'],
  ['competencia-digital', 'Competencia digital', 'Usar la tecnología con criterio, seguridad y creatividad.'],
  ['aprendizaje-cooperativo', 'Aprendizaje cooperativo', 'Estructuras para aprender con y de los demás.'],
  ['gamificacion', 'Gamificación', 'Elementos del juego al servicio de objetivos claros.'],
]);

export const TIPOS = t([
  ['fichas', 'Fichas', 'Hojas de trabajo breves y listas para imprimir.'],
  ['plantillas', 'Plantillas', 'Estructuras editables o para completar.'],
  ['imprimibles', 'Materiales imprimibles', 'Material de aula para imprimir y reutilizar.'],
  ['carteles', 'Carteles', 'Apoyos visuales para las paredes del aula.'],
  ['organizadores-graficos', 'Organizadores gráficos', 'Mapas y esquemas para ordenar ideas.'],
  ['juegos', 'Juegos', 'Propuestas lúdicas, de mesa o interactivas.'],
  ['tarjetas', 'Tarjetas educativas', 'Tarjetas para clasificar, asociar y conversar.'],
  ['manipulativos', 'Materiales manipulativos', 'Piezas y soportes para construir el aprendizaje.'],
  ['documentos', 'Documentos PDF', 'Guías, registros y documentos de apoyo.'],
  ['propuesta', 'Propuesta didáctica', 'Descripción completa de una experiencia de aula.'],
]);

export const TEMAS = t([
  ['pensamiento-computacional', 'Pensamiento computacional', 'Descomponer problemas, reconocer patrones, abstraer y diseñar pasos ordenados. Puede empezar sin pantallas: con el cuerpo, con tarjetas o en una cuadrícula.'],
  ['robotica', 'Robótica educativa', 'Programar un robot permite anticipar, probar y corregir. El error deja de ser un final y se convierte en información para el siguiente intento.'],
  ['inteligencia-artificial', 'Inteligencia artificial en la educación', 'Herramientas que pueden ayudar al profesorado a preparar y adaptar materiales. Exigen revisar lo que generan y proteger los datos del alumnado.'],
  ['abp', 'Aprendizaje basado en proyectos', 'El alumnado investiga una pregunta o reto durante un tiempo prolongado y comparte un producto final con un público real.'],
  ['gamificacion', 'Gamificación', 'Aplicar narrativa, retos y retroalimentación propios del juego a situaciones de aprendizaje, sin reducirlo todo a puntos y premios.'],
  ['aprendizaje-cooperativo', 'Aprendizaje cooperativo', 'Equipos con interdependencia positiva y responsabilidad individual: cada persona es necesaria para que el grupo avance.'],
  ['metodologias-activas', 'Metodologías activas', 'Enfoques en los que el alumnado hace, decide y reflexiona, y el profesorado diseña, observa y acompaña.'],
  ['dua', 'Diseño Universal para el Aprendizaje', 'Planificar desde el inicio múltiples formas de implicación, de representación y de acción y expresión.'],
  ['competencia-digital', 'Competencia digital', 'Buscar, crear, comunicar y protegerse en entornos digitales de forma crítica y responsable.'],
  ['recursos-tecnologicos', 'Recursos tecnológicos', 'Dispositivos y programas elegidos por lo que permiten aprender, no por su novedad.'],
]);

export const HERRAMIENTAS = [
  { id: 'genially', nombre: 'Genially', desc: 'Presentaciones, escape rooms y materiales interactivos.', url: 'https://genially.com/' },
  { id: 'scratch', nombre: 'Scratch', desc: 'Programación por bloques para crear historias y juegos.', url: 'https://scratch.mit.edu/' },
  { id: 'bee-bot', nombre: 'Bee-Bot', desc: 'Robot de suelo para iniciarse en la programación.', url: 'https://www.tts-group.co.uk/bee-bot-programmable-floor-robot/1015268.html' },
  { id: 'delightex', nombre: 'Delightex', desc: 'Escenas en 3D, realidad virtual y aumentada creadas por el alumnado.', url: 'https://www.delightex.com/' },
  { id: 'canva', nombre: 'Canva', desc: 'Diseño de carteles, infografías y materiales visuales.', url: 'https://www.canva.com/' },
  { id: 'creacion-digital', nombre: 'Creación digital', desc: 'Otras herramientas para crear audio, vídeo, cómics y más.' },
  { id: 'juegos-interactivos', nombre: 'Juegos interactivos', desc: 'Actividades que se juegan directamente en el navegador.' },
];

export const AREAS = ['Lengua', 'Matemáticas', 'Ciencias', 'Educación artística', 'Educación Física', 'Lengua extranjera', 'Tutoría', 'Crecimiento en armonía', 'Descubrimiento y exploración del entorno', 'Comunicación y representación de la realidad', 'Interdisciplinar'];
export const ETAPAS = [{ id: 'infantil', nombre: 'Educación Infantil' }, { id: 'primaria', nombre: 'Educación Primaria' }];

// ---------- Marca ----------
export const ESTADOS = [
  { id: 'semilla', nombre: 'Semilla', desc: 'Idea en desarrollo', glifo: 'semilla' },
  { id: 'brote', nombre: 'Brote', desc: 'Propuesta diseñada', glifo: 'brote' },
  { id: 'fruto', nombre: 'Fruto', desc: 'Experiencia realizada', glifo: 'fruto' },
];
export const LINEAS = [
  { id: 'learning-design', letra: 'A', nombre: 'Learning Design', sub: 'Diseño de aprendizaje', glifo: 'raiz', ambiente: 'arena', desc: 'Situaciones de aprendizaje, proyectos interdisciplinares, experiencias inmersivas y propuestas didácticas completas.', entrega: ['Situaciones de aprendizaje', 'Proyectos interdisciplinares', 'Experiencias inmersivas', 'Secuencias didácticas completas'] },
  { id: 'edtech', letra: 'B', nombre: 'EdTech & Digital Innovation', sub: 'Tecnología e innovación digital', glifo: 'reticula', ambiente: 'cielo', desc: 'Tecnología con propósito: 3D y realidad virtual, robótica, pensamiento computacional, programación desenchufada e inteligencia artificial.', entrega: ['Experiencias 3D y realidad virtual', 'Robótica educativa', 'Pensamiento computacional y programación desenchufada', 'Inteligencia artificial y herramientas digitales'] },
  { id: 'inclusive-design', letra: 'C', nombre: 'Inclusive Design', sub: 'Diseño inclusivo', glifo: 'anillos', ambiente: 'lila', desc: 'Diseñar desde el principio para que haya muchas formas de acceder, participar y expresarse.', entrega: ['Diseño Universal para el Aprendizaje', 'Accesibilidad cognitiva', 'Comunicación visual', 'Materiales adaptados'] },
  { id: 'creative-resources', letra: 'D', nombre: 'Creative Resources', sub: 'Recursos creativos', glifo: 'brote', ambiente: 'mantequilla', desc: 'Materiales manipulativos, juegos, cuentos interactivos, paneles y herramientas de aula.', entrega: ['Materiales manipulativos', 'Juegos educativos', 'Cuentos interactivos', 'Paneles y herramientas de aula'] },
  { id: 'school-family', letra: 'E', nombre: 'School & Family', sub: 'Escuela y familia', glifo: 'vaina', ambiente: 'melocoton', desc: 'Puentes entre el centro y las familias: talleres, experiencias compartidas y comunicación más clara.', entrega: ['Talleres con familias', 'Experiencias compartidas', 'Proyectos de colaboración', 'Propuestas de comunicación'] },
];
export const COLECCIONES = t([
  ['robotica', 'Robótica educativa', ''], ['pensamiento-computacional', 'Pensamiento computacional', ''], ['educacion-emocional', 'Educación emocional', ''],
  ['matematicas-manipulativas', 'Matemáticas manipulativas', ''], ['lectoescritura', 'Lectoescritura', ''], ['cuentos', 'Cuentos y narrativas', ''],
  ['inclusion', 'Inclusión y accesibilidad', ''], ['ciencia', 'Ciencia y experimentación', ''], ['juegos-de-aula', 'Juegos de aula', ''], ['recursos-digitales', 'Recursos digitales', ''],
]);
export const EDADES = t([['3-4', '3-4 años', ''], ['4-5', '4-5 años', ''], ['5-6', '5-6 años', ''], ['6-8', '6-8 años (primer ciclo)', ''], ['8-12', '8-12 años', '']]);
export const FINALIDADES = t([['introducir', 'Introducir un aprendizaje', ''], ['practicar', 'Practicar y consolidar', ''], ['investigar', 'Investigar y crear', ''], ['cooperar', 'Cooperar y convivir', ''], ['autorregular', 'Autorregularse', ''], ['evaluar', 'Observar y evaluar', ''], ['accesibilidad', 'Facilitar el acceso', '']]);
export const TEMAS_REVISTA = t([['metodologias', 'Metodologías', ''], ['neuroeducacion', 'Neuroeducación', ''], ['tecnologia', 'Tecnología educativa', ''], ['ia', 'Inteligencia artificial', ''], ['infantil', 'Educación Infantil', ''], ['inclusion', 'Inclusión', ''], ['evaluacion', 'Evaluación formativa', ''], ['pensamiento-computacional', 'Pensamiento computacional', '']]);
export const TIPOS_DEMO = t([
  ['juego', 'Juegos interactivos', 'Para jugar directamente aquí.'], ['pensamiento', 'Pensamiento computacional', 'Anticipar, ordenar instrucciones y corregir.'], ['cuento', 'Cuentos interactivos', 'Historias en las que se decide.'],
  ['genially', 'Experiencias Genially', 'Pequeñas experiencias navegables.'], ['delightex', 'Escenarios 3D en Delightex', 'Espacios para recorrer.'], ['scratch', 'Demostraciones de Scratch', 'Programas para probar y reinventar.'],
]);
