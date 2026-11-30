import type { CoreCatalog } from './en.ts';

/** Español (tratamiento de tú). Comillas angulares «…», como recomienda la RAE. */
export const es: CoreCatalog = {
  'status.attention': 'Requiere atención',
  'status.review': 'Vale la pena revisarlo',
  'status.good': 'Todo bien',
  'status.info': 'Conviene saberlo',

  'metric.clicks': 'Clics',
  'metric.impressions': 'Impresiones',
  'metric.ctr': 'Porcentaje de clics',
  'metric.position': 'Posición media',
  'metric.clicks.help':
    'Cuántas veces la gente hizo clic para llegar a tu sitio desde la Búsqueda de Google.',
  'metric.impressions.help':
    'Cuántas veces apareció un enlace a tu sitio en resultados de búsqueda que alguien vio.',
  'metric.ctr.help':
    'De cada 100 veces que tu sitio apareció en los resultados de búsqueda, cuántas veces alguien hizo clic.',
  'metric.position.help':
    'Dónde apareció tu sitio normalmente en los resultados. Cuanto menor el número, mejor: 1 es lo más alto.',

  'evidence.recent-period': 'Periodo reciente',
  'evidence.previous-period': 'Periodo anterior',
  'evidence.period': '{range}',
  'evidence.change': 'Variación',
  'evidence.first-day': 'Primer día',
  'evidence.last-day': 'Último día',
  'evidence.impressions-on': 'Impresiones del {day}',
  'evidence.typical-impressions': 'Día habitual',
  'evidence.head-breaker': 'Elemento fuera de lugar',
  'evidence.title': 'Título de la página',
  'evidence.description': 'Descripción para los resultados de búsqueda',
  'evidence.viewport': 'Ajuste para móviles (viewport)',
  'evidence.canonical': 'Etiqueta de dirección principal (canonical)',
  'evidence.heading': 'Encabezado',
  'evidence.heading-level': 'h{level}',
  'evidence.status': 'Código de respuesta del servidor',
  'evidence.final-address': 'Dirección final',
  'evidence.redirect': 'Redirecciones',
  'evidence.header': 'Instrucción del servidor',
  'evidence.robots-rule': 'Regla de robots.txt',
  'evidence.response-time': 'Tiempo de respuesta (segundos)',
  'table.query': 'Consulta',
  'table.page': 'Página',
  'table.text': '{text}',
  'table.typical-ctr': 'Habitual en tu sitio',
  'table.primary-period': 'Periodo principal',
  'table.comparison-period': 'Periodo comparado',
  'table.tag': 'Etiqueta',
  'table.image': 'Imagen',
  'table.link': 'Enlace',

  'ref.gsc-metrics': 'Ayuda de Search Console: qué significan impresiones, posición y clics',
  'ref.gsc-performance': 'Ayuda de Search Console: informe de rendimiento',
  'ref.title-links': 'Google Search Central: cómo influir en los enlaces de título',
  'ref.snippets': 'Google Search Central: fragmentos y metadescripciones',
  'ref.robots-meta': 'Google Search Central: metaetiqueta robots',
  'ref.canonical': 'Google Search Central: URLs canónicas',
  'ref.hreflang': 'Google Search Central: versiones localizadas de las páginas',
  'ref.structured-data': 'Google Search Central: introducción a los datos estructurados',
  'ref.rich-results-test': 'Prueba de resultados enriquecidos de Google',
  'ref.images': 'Google Search Central: prácticas recomendadas para imágenes',
  'ref.valid-metadata': 'Google Search Central: usa metadatos de página válidos',
  'ref.crawlable-links': 'Google Search Central: enlaces rastreables',
  'ref.wcag-language': 'WCAG 2.2: Idioma de la página (3.1.1)',
  'ref.wcag-non-text': 'WCAG 2.2: Contenido no textual (1.1.1)',
  'ref.wcag-resize': 'WCAG 2.2: Cambio de tamaño del texto (1.4.4)',
  'ref.wcag-link-purpose': 'WCAG 2.2: Propósito de los enlaces (2.4.4)',
  'ref.wcag-structure': 'WCAG 2.2: Información y relaciones (1.3.1)',
  'ref.viewport': 'MDN: la metaetiqueta viewport',
  'ref.open-graph': 'El protocolo Open Graph',
  'ref.robots-txt': 'Google Search Central: introducción a robots.txt',
  'ref.http-status': 'Google Search Central: códigos de estado HTTP y errores de red',
  'ref.https': 'web.dev: por qué importa HTTPS',

  'gsc.headline.method':
    'Comparamos {current} con {previous}, emparejando cada día con el mismo día de la semana.',
  'gsc.headline.up-up': 'Más personas encontraron tus páginas y las visitaron.',
  'gsc.headline.up-flat':
    'Más personas hicieron clic, mientras tus páginas aparecían con una frecuencia similar.',
  'gsc.headline.up-down': 'Los clics aumentaron aunque tus páginas aparecieron menos.',
  'gsc.headline.flat-up':
    'Tus páginas aparecieron más a menudo en la búsqueda, pero los clics se mantuvieron más o menos igual.',
  'gsc.headline.flat-flat':
    'Tus páginas aparecieron más o menos tanto como antes y recibieron más o menos los mismos clics.',
  'gsc.headline.flat-down':
    'Tus páginas aparecieron menos, pero los clics se mantuvieron más o menos igual.',
  'gsc.headline.down-up':
    'Tus páginas aparecieron más a menudo, pero menos personas hicieron clic.',
  'gsc.headline.down-flat':
    'Menos personas hicieron clic, mientras tus páginas aparecían con una frecuencia similar.',
  'gsc.headline.down-down': 'Tus páginas aparecieron menos y recibieron menos clics.',
  'gsc.headline.impressions-up':
    'Tus páginas aparecieron más a menudo en la búsqueda. Todavía hay muy pocos clics para compararlos.',
  'gsc.headline.impressions-flat':
    'Tus páginas aparecieron más o menos tanto como antes. Todavía hay muy pocos clics para compararlos.',
  'gsc.headline.impressions-down':
    'Tus páginas aparecieron menos en la búsqueda. Todavía hay muy pocos clics para compararlos.',
  'gsc.headline.insufficient':
    'Todavía no hay suficientes datos de búsqueda para comparar periodos con fiabilidad.',

  'gsc.check.growth-drivers':
    'Busca las páginas y las búsquedas (consultas) que impulsan el crecimiento, y mantén esas páginas correctas y actualizadas.',
  'gsc.check.queries-gained':
    'Compara las búsquedas (consultas) de los dos periodos: ¿con cuáles aparecieron más tus páginas, y encajan con lo que ofrecen?',
  'gsc.check.titles':
    'Revisa los títulos y las descripciones de las páginas implicadas. Es lo que la gente lee antes de decidir si hace clic.',
  'gsc.check.position-shift':
    'Mira la posición media. Cuando tus páginas empiezan a aparecer en búsquedas nuevas, suelen salir muy abajo en los resultados, donde poca gente hace clic. Si el número subió, por ejemplo de 8 a 12, probablemente por eso tus páginas aparecieron más pero no recibieron más clics.',
  'gsc.check.lost-visibility':
    'Busca las páginas y las búsquedas (consultas) que perdieron impresiones. Comprueba que esas páginas siguen abriéndose y que nada indica a los buscadores que las dejen fuera.',
  'gsc.check.site-changes':
    'Piensa en cambios recientes del sitio, como un rediseño, páginas movidas o eliminadas, o nuevas reglas en tu archivo robots.txt.',
  'gsc.check.seasonality':
    'Compara con las mismas semanas del año anterior. El interés por muchos temas sube y baja según la temporada.',
  'gsc.check.serp-features':
    'Busca tú mismo tus consultas principales. Los anuncios, vídeos o respuestas generadas por IA en la página de resultados pueden restar clics.',
  'gsc.check.opportunities':
    'Consulta abajo las oportunidades de consultas y páginas que podrían conseguir más clics.',
  'gsc.check.export-longer':
    'Exporta un intervalo de fechas más largo desde Search Console, idealmente los últimos 3 meses, para tener una imagen más clara.',
  'gsc.check.focused-page':
    'Asegúrate de que una única página, clara y actualizada, responda a cada consulta, y enlázala desde páginas relacionadas.',
  'gsc.check.search-intent':
    'Busca las consultas por las que aparecen estas páginas y comprueba si responden a lo que la gente quiere.',

  'gsc.change.clicks.up': 'Los clics subieron un {change}, hasta {current}.',
  'gsc.change.clicks.down': 'Los clics bajaron un {change}, hasta {current}.',
  'gsc.change.clicks.flat': 'Los clics se mantuvieron más o menos igual, en {current}.',
  'gsc.change.clicks.started': 'Los clics pasaron de ninguno a {current}.',
  'gsc.change.impressions.up': 'Las impresiones subieron un {change}, hasta {current}.',
  'gsc.change.impressions.down': 'Las impresiones bajaron un {change}, hasta {current}.',
  'gsc.change.impressions.flat': 'Las impresiones se mantuvieron más o menos igual, en {current}.',
  'gsc.change.impressions.started': 'Las impresiones pasaron de ninguna a {current}.',
  'gsc.change.ctr.up': 'El porcentaje de clics subió de {previous} a {current}.',
  'gsc.change.ctr.down': 'El porcentaje de clics bajó de {previous} a {current}.',
  'gsc.change.ctr.flat': 'El porcentaje de clics se mantuvo más o menos igual, en {current}.',
  'gsc.change.position.better': 'La posición media mejoró de {previous} a {current}.',
  'gsc.change.position.worse': 'La posición media empeoró de {previous} a {current}.',
  'gsc.change.position.flat': 'La posición media se mantuvo más o menos igual, en {current}.',
  'gsc.daybyday.higher':
    'El valor fue más alto en {count} de {days} días que el mismo día de la semana del periodo anterior.',
  'gsc.daybyday.lower':
    'El valor fue más bajo en {count} de {days} días que el mismo día de la semana del periodo anterior.',
  'gsc.daybyday.uneven':
    'Día a día, el cambio fue irregular ({higher} días más alto, {lower} días más bajo), así que unos pocos días podrían explicar la mayor parte.',

  'gsc.limit.weekday-matching':
    'Cada periodo abarca semanas completas, para que las diferencias entre días laborables y fines de semana no distorsionen la comparación.',
  'gsc.limit.ctr-features':
    'El porcentaje de clics también depende de lo que muestre la página de resultados, como anuncios, vídeos o respuestas generadas por IA.',
  'gsc.limit.position-mix':
    'La posición media también cambia cuando cambia la combinación de búsquedas, no solo cuando se mueven las clasificaciones.',
  'gsc.limit.position-average':
    'La posición media resume muchas búsquedas. En búsquedas concretas, una página puede aparecer más arriba o más abajo.',

  'gsc.opportunity.low-ctr.query':
    '{count, plural, one {# consulta recibe} other {# consultas reciben}} menos clics que resultados similares',
  'gsc.opportunity.low-ctr.page':
    '{count, plural, one {# página recibe} other {# páginas reciben}} menos clics que resultados similares',
  'gsc.opportunity.low-ctr.summary':
    'Aparecen entre los diez primeros resultados, pero su porcentaje de clics no llega ni al {share} del que consiguen tus otros resultados en una posición similar.',
  'gsc.opportunity.near-top.query':
    '{count, plural, one {# consulta se posiciona} other {# consultas se posicionan}} justo por debajo de los diez primeros',
  'gsc.opportunity.near-top.page':
    '{count, plural, one {# página se posiciona} other {# páginas se posicionan}} justo por debajo de las diez primeras',
  'gsc.opportunity.near-top.summary':
    'Su posición media está entre {from} y {to}, y se buscan a menudo. Mejorar la página que las responde podría llevarla a los diez primeros resultados, donde se hace la mayoría de los clics.',
  'gsc.opportunity.zero-click-pages':
    '{count, plural, one {# página se ve, pero nunca recibe clics} other {# páginas se ven, pero nunca reciben clics}}',
  'gsc.opportunity.zero-click-pages.summary':
    'Cada una apareció al menos {min} veces en los resultados de búsqueda sin recibir ni un clic.',
  'gsc.movers.gains':
    '{kind, select, page {Páginas} other {Consultas}} con mayores aumentos de clics',
  'gsc.movers.losses':
    '{kind, select, page {Páginas} other {Consultas}} con mayores pérdidas de clics',

  'gsc.note.no-dates':
    'Esta exportación no tiene datos diarios, así que no se pueden mostrar tendencias.',
  'gsc.note.short-range':
    'Esta exportación abarca {days, plural, one {# día} other {# días}}: demasiado poco para comparar dos periodos.',
  'gsc.note.missing-days':
    '{count, plural, one {# día no tiene datos} other {# días no tienen datos}}',
  'gsc.note.missing-days.summary':
    'Los días sin fila normalmente no tuvieron impresiones. Los contamos como cero.',
  'gsc.note.incomplete-days':
    '{count, plural, one {El último día parece incompleto} other {Los últimos # días parecen incompletos}}',
  'gsc.note.incomplete-days.summary':
    'Es posible que Search Console aún esté procesando los datos recientes. Dejamos {count, plural, one {este día} other {estos días}} fuera de la comparación.',
  'gsc.note.anonymized-queries': 'La tabla Consultas cubre el {share} de todos los clics',
  'gsc.note.anonymized-queries.summary':
    'Search Console no muestra las consultas poco frecuentes para proteger la privacidad de quienes buscan, y exporta como máximo {limit} filas. Por eso, los totales de la tabla Consultas son más bajos que los del gráfico.',
  'gsc.note.row-limit':
    '{kind, select, query {La tabla Consultas} page {La tabla Páginas} country {La tabla Países} other {Una tabla}} llegó a {limit} filas',
  'gsc.note.row-limit.summary':
    'Es el límite de exportación de Search Console, así que pueden faltar {kind, select, query {consultas} page {páginas} country {países} other {filas}} menos frecuentes.',
  'gsc.note.partial-totals':
    'Los totales provienen de la tabla {kind, select, query {Consultas} page {Páginas} country {Países} device {Dispositivos} other {exportada}}',
  'gsc.note.partial-totals.summary':
    '{kind, select, query {Las consultas poco frecuentes se ocultan por privacidad, así que estos totales son más bajos que los totales reales de tu sitio.} page {Cuando varias de tus páginas aparecen en la misma búsqueda, cada una cuenta, así que estos totales pueden diferir de los de tu sitio.} other {Pueden diferir de los totales de tu sitio. Incluye la tabla de fechas para obtener los totales completos.}}',
  'gsc.note.comparison-export': 'Esta exportación compara «{primary}» con «{comparison}».',
  'gsc.note.comparison-export.unlabeled': 'Esta exportación compara dos intervalos de fechas.',
  'gsc.note.filters': 'Ajustes de la exportación',

  'page.limit.source':
    'Revisamos el código de página que nos diste. No incluye el texto que un programa (JavaScript) añade después de abrirse la página.',
  'page.limit.scope':
    'La configuración de tu servidor, tu archivo robots.txt, la velocidad y los enlaces desde otros sitios también cuentan para los buscadores. No forman parte de esta revisión.',
  'page.limit.width':
    'Los resultados de búsqueda miden la longitud en píxeles, no en caracteres; esto es una estimación.',
  'page.head.ok':
    'Las etiquetas importantes están todas en su sitio, al principio del código de la página',
  'page.head.broken':
    '{count, plural, one {# etiqueta importante está} other {# etiquetas importantes están}} en la parte equivocada del código de la página',
  'page.head.broken.summary':
    'El principio del código de la página, la sección <head>, contiene las etiquetas para los buscadores. Antes de {count, plural, one {esta etiqueta} other {estas etiquetas}} aparece algo que pertenece a la página visible, así que los navegadores cierran el <head> antes de tiempo y los buscadores {count, plural, one {la ignoran} other {las ignoran}}.',
  'page.head.noscript':
    '{count, plural, one {# etiqueta puede ignorarse} other {# etiquetas pueden ignorarse}} por un bloque noscript',
  'page.head.noscript.summary':
    'Un bloque noscript (contenido para navegadores que no ejecutan programas) tiene una imagen u otro elemento parecido en la sección <head>. Las herramientas que no ejecutan JavaScript dejan de leer el <head> ahí. Los navegadores normales no se ven afectados.',
  'page.check.head':
    'Baja el elemento fuera de lugar a la página visible (el <body>), o sube estas etiquetas por encima de él.',
  'page.check.noscript':
    'Mueve el bloque noscript al final de la sección <head>, después de las etiquetas importantes.',
  'page.robots.noindex': 'La página pide a los buscadores que no la muestren en los resultados',
  'page.robots.noindex.summary':
    'Las páginas con una etiqueta noindex nunca aparecen en los resultados de búsqueda. Es lo correcto para páginas privadas o duplicadas, y un error caro en cualquier otra.',
  'page.check.robots':
    'Si esta página debe aparecer en los buscadores, quita noindex de la etiqueta robots en su sección <head>, o desactiva «ocultar a los buscadores» en los ajustes de tu sitio.',
  'page.robots.nofollow': 'La página pide a los buscadores que no sigan sus enlaces',
  'page.robots.nofollow.summary':
    'Los buscadores no usarán los enlaces de esta página para encontrar tus otras páginas.',
  'page.robots.limited': 'La página limita cómo pueden mostrarla los buscadores',
  'page.robots.limited.summary':
    'Reglas como nosnippet o max-snippet cambian cuánto de la página aparece en los resultados de búsqueda.',
  'page.robots.indexable': 'Nada en el código de la página la oculta a los buscadores',
  'page.robots.indexable.summary':
    'No encontramos ninguna etiqueta noindex. Una instrucción así también puede venir de la configuración de tu servidor o de tu archivo robots.txt, que el código de la página no muestra.',
  'page.title.why':
    'El título es el enlace azul en el que la gente hace clic en los resultados de búsqueda, y el nombre de la página en la pestaña del navegador.',
  'page.check.title':
    'Escribe un título corto que diga lo que ofrece la página, con las palabras más importantes primero. Dale a cada página su propio título.',
  'page.title.missing': 'La página no tiene título',
  'page.title.empty': 'El título de la página está vacío',
  'page.title.multiple': 'La página tiene {count} títulos',
  'page.title.multiple.summary':
    'Los navegadores usan el primero y los buscadores pueden elegir cualquiera. Deja solo uno.',
  'page.title.short': 'El título es muy corto',
  'page.title.short.summary': 'Un título como «Inicio» no dice a la gente lo que ofrece la página.',
  'page.title.long': 'El título puede cortarse en los resultados de búsqueda',
  'page.title.long.summary':
    'Tiene unos {length} caracteres. Los resultados de búsqueda suelen mostrar unos {fit} antes de cortarlo.',
  'page.title.ok': 'El título existe y tiene una longitud razonable',
  'page.description.why':
    'Es el texto corto bajo el enlace azul en los resultados de búsqueda. Es opcional y Google a menudo escribe el suyo, pero uno bueno ayuda a que la gente elija tu página.',
  'page.check.description':
    'Escribe una o dos frases que digan a alguien en los resultados de búsqueda por qué merece la pena hacer clic en tu página.',
  'page.description.missing':
    'La página no tiene descripción para los resultados de búsqueda (meta descripción)',
  'page.description.empty': 'La descripción para los resultados de búsqueda está vacía',
  'page.description.multiple':
    'La página tiene {count} descripciones para los resultados de búsqueda',
  'page.description.multiple.summary': 'Deja solo una, para que quede claro cuál usar.',
  'page.description.long': 'La descripción puede cortarse en los resultados de búsqueda',
  'page.description.long.summary':
    'Tiene unos {length} caracteres. Bajo el enlace suelen caber unos {fit}.',
  'page.description.ok': 'La página tiene una descripción para los resultados de búsqueda',
  'page.lang.missing': 'La página no dice en qué idioma está',
  'page.lang.invalid': 'El código de idioma {value} no es válido',
  'page.lang.why':
    'Los lectores de pantalla lo usan para leer el texto en voz alta con la pronunciación correcta, y los navegadores para ofrecer una traducción.',
  'page.check.lang':
    'Añade el idioma a la primera etiqueta del código de la página, por ejemplo <html lang="es"> para español o <html lang="en"> para inglés.',
  'page.lang.ok': 'La página declara su idioma: {value}',
  'page.viewport.missing': 'La página no está preparada para móviles',
  'page.viewport.why':
    'Sin el ajuste para móviles (la etiqueta viewport), los móviles muestran la página alejada, como una diminuta página de escritorio. Google mira sobre todo la versión para móviles de las páginas.',
  'page.check.viewport':
    'Añade esta línea a la sección <head>, al principio del código de la página: <meta name="viewport" content="width=device-width, initial-scale=1">',
  'page.viewport.zoom-blocked': 'La página impide que los visitantes amplíen',
  'page.viewport.zoom-blocked.summary':
    'Las personas con baja visión amplían para leer, y esta página se lo impide.',
  'page.check.zoom':
    'En el ajuste para móviles (la etiqueta viewport), quita user-scalable=no y cualquier maximum-scale menor que 2.',
  'page.viewport.ok': 'La página está preparada para móviles',
  'page.canonical.missing': 'La página no tiene etiqueta de dirección principal (canonical)',
  'page.canonical.missing.summary':
    'Está bien en la mayoría de las páginas. Si la misma página se abre en varias direcciones, esta etiqueta dice a los buscadores cuál es la buena.',
  'page.canonical.multiple':
    'La página tiene {count} etiquetas de dirección principal (canonical) que no coinciden',
  'page.canonical.multiple.summary':
    'Cuando estas etiquetas apuntan a direcciones distintas, los buscadores pueden ignorarlas todas.',
  'page.canonical.invalid':
    'La etiqueta de dirección principal (canonical) contiene {href}, que no es una dirección válida',
  'page.canonical.relative':
    'La etiqueta de dirección principal (canonical) contiene una dirección incompleta',
  'page.canonical.relative.summary':
    'Una dirección incompleta funciona, pero una completa que empiece por https:// evita errores, y Google la recomienda.',
  'page.canonical.other-site':
    'La etiqueta de dirección principal (canonical) apunta a otro sitio web: {host}',
  'page.canonical.other-site.summary':
    'Los buscadores pueden mostrar la página de ese sitio en lugar de la tuya. Solo es correcto si esta página es una copia de aquella.',
  'page.canonical.other-page':
    'La etiqueta de dirección principal (canonical) apunta a otra página',
  'page.canonical.other-page.summary':
    'Los buscadores pueden tratar esta página como una copia y mostrar la otra en su lugar.',
  'page.canonical.self': 'La etiqueta de dirección principal (canonical) apunta a esta página',
  'page.canonical.present': 'La página tiene una etiqueta de dirección principal (canonical)',
  'page.h1.missing': 'La página no tiene encabezado principal (h1)',
  'page.h1.why':
    'El encabezado principal dice a cada visitante, también a quien usa un lector de pantalla, de qué trata la página.',
  'page.h1.multiple': 'La página tiene {count} encabezados principales (h1)',
  'page.h1.multiple.summary':
    'Está permitido, pero un solo encabezado principal suele hacer la página más clara.',
  'page.headings.skipped': 'Los encabezados se saltan un nivel: de h{from} a h{to}',
  'page.headings.skipped.summary':
    'Muchas personas que usan lectores de pantalla recorren una página por sus encabezados, como en un índice. Un nivel saltado hace pensar que falta algo.',
  'page.headings.empty':
    '{count, plural, one {# encabezado está vacío} other {# encabezados están vacíos}}',
  'page.headings.empty.summary':
    'Los lectores de pantalla anuncian estos encabezados, pero no dicen nada.',
  'page.headings.ok':
    '{count, plural, one {El encabezado forma} other {Los # encabezados forman}} un esquema claro',
  'page.images.missing-alt':
    '{count, plural, one {# imagen no tiene} other {# imágenes no tienen}} descripción (texto alternativo)',
  'page.images.missing-alt.summary':
    'Quienes no ven las imágenes, y los buscadores, no saben qué muestran.',
  'page.check.alt':
    'Describe cada imagen con unas palabras en su texto alternativo. Déjalo vacío en las imágenes que son solo decoración.',
  'page.images.ok':
    '{count, plural, one {La imagen tiene} other {Las # imágenes tienen}} descripción (texto alternativo)',
  'page.links.unnamed':
    '{count, plural, one {# enlace no tiene} other {# enlaces no tienen}} texto',
  'page.links.unnamed.summary':
    'Los lectores de pantalla anuncian estos enlaces sin decir adónde llevan.',
  'page.check.link-names':
    'Pon a cada enlace unas palabras visibles. Si un enlace es solo un icono, dale un nombre oculto (aria-label).',
  'page.links.javascript':
    '{count, plural, one {# enlace ejecuta} other {# enlaces ejecutan}} un programa en lugar de apuntar a una dirección',
  'page.links.javascript.summary':
    'Los buscadores no pueden seguir estos enlaces, así que pueden no encontrar las páginas a las que llevan.',
  'page.check.links-javascript':
    'Pon una dirección real en cada uno de estos enlaces, por ejemplo href="/contacto".',
  'page.links.summary':
    '{total, plural, =0 {La página no tiene enlaces} one {La página enlaza a # dirección: {internal} en este sitio y {external} en otros} other {La página enlaza a # direcciones: {internal} en este sitio y {external} en otros}}',
  'page.links.nofollow':
    '{count, plural, one {# enlace está marcado} other {# enlaces están marcados}} como nofollow: se pide a los buscadores que no {count, plural, one {lo} other {los}} sigan.',
  'page.structured-data.invalid':
    '{count, plural, one {# bloque de datos estructurados no se puede leer} other {# bloques de datos estructurados no se pueden leer}}',
  'page.structured-data.invalid.summary':
    'Los datos estructurados son código que describe tu página a los buscadores, y lo ignoran si tiene errores. La Prueba de resultados enriquecidos de Google muestra los errores.',
  'page.structured-data.found': 'La página tiene datos estructurados: {types}',
  'page.structured-data.untyped': 'La página tiene datos estructurados que no dicen qué describen',
  'page.structured-data.found.summary':
    'Comprobamos que se puede leer. La Prueba de resultados enriquecidos de Google muestra si puede añadir extras a tu resultado, como estrellas o precios.',
  'page.hreflang.invalid':
    'Algunas etiquetas de idioma (hreflang) usan códigos no válidos: {values}',
  'page.hreflang.invalid.summary':
    'Los buscadores ignoran las etiquetas de idioma con códigos que no conocen. El código del Reino Unido es GB, no UK.',
  'page.hreflang.no-self': 'Las etiquetas de idioma (hreflang) no incluyen esta página',
  'page.hreflang.no-self.summary':
    'Cada versión de idioma debe incluirse a sí misma además de a las demás.',
  'page.hreflang.ok':
    'La página indica {count, plural, one {# versión de idioma} other {# versiones de idioma}}',
  'page.hreflang.limit':
    'Solo podemos revisar esta página. Cada página que enumera debe enumerar también esta, o los buscadores ignoran las etiquetas.',
  'page.charset.missing': 'La página no dice cómo están codificadas sus letras',
  'page.charset.missing.summary':
    'Si tu servidor no lo indica, los navegadores pueden equivocarse y mostrar letras como ñ o á como símbolos raros.',
  'page.check.charset':
    'Añade <meta charset="utf-8"> como primera línea de la sección <head>, al principio del código de la página.',
  'page.charset.legacy': 'La página usa para sus letras la codificación antigua {value}',
  'page.charset.legacy.summary':
    'UTF-8 es el estándar en la web: cubre las letras de todos los idiomas.',
  'page.charset.ok': 'La página usa UTF-8, así que sus letras se ven bien',
  'page.social.missing': 'Los enlaces compartidos pueden verse incompletos: faltan {tags}',
  'page.social.missing.summary':
    'WhatsApp, las redes sociales y las apps de mensajería crean las vistas previas de enlaces a partir de estas etiquetas (Open Graph): un título, un texto corto y una imagen. No afectan a tu posición en los resultados de búsqueda.',
  'page.social.ok': 'La página tiene etiquetas para las vistas previas de enlaces',
  'page.limit.fetched':
    'Revisamos el código de página que tu servidor envió para esta dirección. No incluye el texto que un programa (JavaScript) añade después de abrirse la página.',
  'page.limit.scope.fetched':
    'La velocidad de carga y los enlaces desde otros sitios también influyen en la búsqueda. No forman parte de esta revisión.',

  'http.status': 'El servidor respondió con el código {status} en lugar de la página',
  'http.status.summary':
    'Los buscadores solo muestran páginas que se abren con normalidad (código 200). Los códigos de error, como 404 «no encontrada», y las redirecciones dejan esta dirección fuera de los resultados.',
  'http.check.status':
    'Abre la dirección en tu navegador. Si no aparece la página, revisa la configuración de tu sitio para esta dirección o pregunta a tu empresa de alojamiento.',
  'http.https': 'La página no está en una conexión segura (HTTPS)',
  'http.https.summary':
    'Los navegadores muestran «No seguro» junto a las páginas sin HTTPS, y los buscadores prefieren la versión segura de una página.',
  'http.check.https':
    'Activa un certificado SSL en el panel de tu alojamiento (a menudo gratis) y haz que cada dirección http:// abra sola su versión https://.',
  'http.x-robots-tag':
    'El servidor indica a los buscadores que no muestren la página en los resultados',
  'http.x-robots-tag.summary':
    'Tu servidor envía esta instrucción con la página en una cabecera oculta (X-Robots-Tag), así que no aparece en el código de la página y es fácil pasarla por alto.',
  'http.check.x-robots-tag':
    'Si esta página debe aparecer en los buscadores, quita noindex del ajuste X-Robots-Tag en la configuración de tu servidor, alojamiento o CDN, o pídeselo a quien la gestione.',
  'http.robots-txt': 'Tu archivo robots.txt impide que los buscadores lean esta página',
  'http.robots-txt.summary':
    'robots.txt es el archivo que dice a los buscadores qué páginas pueden visitar. Google no lee las páginas que bloquea, así que no puede ver el contenido de esta.',
  'http.check.robots-txt':
    'Si esta página debe aparecer en los buscadores, borra la regla de robots.txt o cámbiala para que solo bloquee lo que quieres ocultar.',
  'http.robots-txt.unreadable': 'No pudimos abrir el archivo robots.txt de tu sitio',
  'http.robots-txt.unreadable.summary':
    'Cuando robots.txt muestra un error del servidor, Google deja de leer todo tu sitio hasta que puede volver a abrir el archivo. Comprueba que se abre.',
  'http.redirects':
    'La dirección envía a los visitantes a otra {count, plural, one {una vez} other {# veces}} antes de abrir la página',
  'http.redirects.summary':
    'Cada redirección es un paso de más que hace la página más lenta para visitantes y buscadores. Enlaza directamente a la dirección final.',
  'http.ok': 'El servidor entrega la página sin problemas',
  'http.ok.summary':
    'Se abre con normalidad en una conexión segura (HTTPS), y ni tu archivo robots.txt ni la configuración de tu servidor alejan a los buscadores.',

  'analyst.do.status': 'Haz que esta dirección abra la página',
  'analyst.do.status.how':
    'Al abrir esta dirección, el servidor respondió con el código {status} en lugar de la página.\n1. Si la página se ha movido, envía a quien abra la dirección antigua a la nueva con una redirección permanente (301).\n2. Si la página se borró por error, recupérala.\n3. Si el servidor muestra un error, pide a tu empresa de alojamiento (hosting) que lo revise.',
  'analyst.do.https': 'Pasa el sitio a una conexión segura (HTTPS)',
  'analyst.do.https.how':
    '1. Activa un certificado SSL en el panel de tu alojamiento. Muchas empresas lo dan gratis (Let’s Encrypt).\n2. Haz que cada dirección http:// abra sola su versión https:// (redirección 301).\n3. Usa la dirección segura en tu mapa del sitio y en la etiqueta de dirección principal de la página (canonical): {url}',
  'analyst.do.header-noindex': 'Evita que el servidor oculte la página a los buscadores',
  'analyst.do.header-noindex.how':
    'La instrucción que envía tu servidor es: {header}.\n1. Búscala en la configuración de tu servidor, alojamiento o CDN (un CDN es un servicio como Cloudflare), o pídesela a quien la gestione.\n2. Quita de ahí la palabra noindex.\n3. Vuelve a revisar la página aquí para comprobarlo.',
  'analyst.do.robots-txt': 'Deja que los buscadores lean esta página',
  'analyst.do.robots-txt.how':
    'La regla {rule} de tu archivo robots.txt bloquea {path}.\n1. Abre el archivo robots.txt en la raíz de tu sitio, o el ajuste equivalente en las opciones de SEO de tu sitio.\n2. Borra esa línea, o cámbiala para que solo bloquee las páginas que de verdad quieres ocultar.',
  'analyst.do.robots-txt-error': 'Haz que tu archivo robots.txt se abra sin errores',
  'analyst.do.robots-txt-error.how':
    'Abre {url} en tu navegador.\n1. Debe abrirse rápido y mostrar una lista corta de reglas.\n2. Si no necesitas reglas, una página «no encontrada» (404) también vale.\n3. Nunca debe mostrar un error del servidor. Si lo hace, pide a tu empresa de alojamiento que lo arregle.',
  'analyst.do.redirects': 'Enlaza directamente a la dirección final',
  'analyst.do.redirects.how':
    '1. En tus menús, enlaces, mapa del sitio y en la etiqueta de dirección principal de la página (canonical), usa la dirección final: {url}\n2. Haz que cada dirección antigua lleve allí directamente, en un solo paso.',
  'analyst.do.noindex': 'Deja que los buscadores muestren la página',
  'analyst.do.noindex.how':
    '1. Busca la etiqueta robots en la sección `<head>`, al principio del código de la página, o la opción «ocultar a los buscadores» en los ajustes de tu sitio.\n2. Cambia la etiqueta por {snippet}, o desactiva la opción.',
  'analyst.do.nofollow': 'Decide si los buscadores deben seguir los enlaces de esta página',
  'analyst.do.nofollow.how':
    'Si quieres que los buscadores sigan los enlaces de esta página, quita nofollow de la etiqueta robots en la sección `<head>`, al principio del código de la página.',
  'analyst.do.head': 'Devuelve las etiquetas importantes al principio del código',
  'analyst.do.head.how':
    '1. Busca el elemento que se nombra abajo como prueba.\n2. Sácalo del `<head>` y llévalo a la página visible (el `<body>`), debajo de las etiquetas title, meta y link.',
  'analyst.do.title-missing': 'Ponle un título a la página',
  'analyst.do.title-missing.how':
    '1. Añade esta línea a la sección `<head>`, al principio del código de la página, o escríbela en el campo «título» de los ajustes de tu sitio: {snippet}\n2. {suggested, select, yes {Cambia las palabras para que suenen a ti.} other {En lugar de …, escribe lo que ofrece la página, en unos 60 caracteres como máximo.}}',
  'analyst.do.title': 'Reescribe el título de la página',
  'analyst.do.title.how':
    '1. Empieza por lo que ofrece la página y pon tu marca al final.\n2. No pases de unos 60 caracteres, o se corta en los resultados de búsqueda.{suggested, select, yes {\nPor ejemplo: {snippet}} other {}}',
  'analyst.do.description': 'Escribe una descripción corta para los resultados de búsqueda',
  'analyst.do.description.how':
    '1. Añade esta línea a la sección `<head>`, al principio del código de la página, o escríbela en el campo «descripción» de los ajustes de tu sitio: {snippet}\n2. {suggested, select, yes {Cambia las palabras para que suenen a ti.} other {En lugar de …, escribe una o dos frases que digan por qué vale la pena hacer clic en la página.}}',
  'analyst.do.lang': 'Indica a los navegadores en qué idioma está la página',
  'analyst.do.lang.how':
    'Haz que la primera etiqueta del código de la página sea {snippet}. En muchos creadores de sitios web es el ajuste «idioma del sitio».',
  'analyst.do.language-mismatch': 'Indica el idioma en el que de verdad está el texto',
  'analyst.do.language-mismatch.how':
    'La página dice estar en {declaredLanguage}, pero su texto está en {detectedLanguage}. Cambia la primera etiqueta del código de la página por {snippet}.',
  'analyst.do.viewport': 'Haz que la página se adapte a la pantalla del móvil',
  'analyst.do.viewport.how':
    '1. En la sección `<head>`, al principio del código de la página, busca la línea que empieza por `<meta name="viewport"`. Si no la hay, añade esta: {snippet}\n2. Si esa línea dice user-scalable=no o tiene un maximum-scale menor que 2, quita esa parte para que los visitantes puedan ampliar.',
  'analyst.do.zoom': 'Deja que los visitantes amplíen la página',
  'analyst.do.canonical': 'Corrige la etiqueta de dirección principal (canonical)',
  'analyst.do.canonical.how':
    'Cuando una página se abre en más de una dirección, esta etiqueta dice a los buscadores cuál es la buena.\n1. Deja una sola etiqueta de este tipo en la sección `<head>`, al principio del código de la página.\n2. Pon en ella la dirección completa que quieres que la gente vea en los resultados de búsqueda: {snippet}',
  'analyst.do.h1': 'Dale a la página un solo encabezado principal',
  'analyst.do.h1.how':
    'El encabezado principal es el título grande en lo alto de la página; en el código se llama h1.\nAñade uno arriba que diga lo que ofrece la página, por ejemplo {snippet}.',
  'analyst.do.generic-heading': 'Haz que el encabezado principal diga lo que ofrece la página',
  'analyst.do.generic-heading.how':
    '«{heading}» podría ser el encabezado de cualquier sitio web. Escribe en su lugar de qué trata esta página, por ejemplo {snippet}.',
  'analyst.do.heading-order': 'Ordena los encabezados',
  'analyst.do.heading-order.how':
    'Los encabezados funcionan como un índice: primero el encabezado principal (h1), luego los de cada sección (h2), luego los subencabezados dentro de una sección (h3).\nDa a cada sección un h2 y a cada parte de una sección un h3, sin saltarte ningún nivel.',
  'analyst.do.heading-empty': 'Rellena o quita los encabezados vacíos',
  'analyst.do.heading-empty.how':
    'Escribe unas palabras en cada encabezado vacío, o bórralo si solo sirve para dejar espacio.',
  'analyst.do.alt': 'Describe las imágenes importantes',
  'analyst.do.alt.how':
    '{count, plural, one {# imagen necesita} other {# imágenes necesitan}} una descripción (texto alternativo).\n1. Para cada imagen, escribe unas palabras sobre lo que muestra, por ejemplo «zapatillas de correr rojas, vista lateral».\n2. Si una imagen es solo decoración, deja su descripción vacía.\nEmpieza por {examples}.',
  'analyst.do.link-names': 'Ponle nombre a cada enlace',
  'analyst.do.link-names.how':
    '{count, plural, one {# enlace necesita} other {# enlaces necesitan}} un nombre.\n1. Pon a cada enlace unas palabras visibles, por ejemplo «Ver nuestros precios».\n2. Si un enlace es solo un icono, dale un nombre oculto para los lectores de pantalla, por ejemplo `aria-label="Instagram"`.\nEmpieza por {examples}.',
  'analyst.do.crawlable': 'Usa direcciones reales en los enlaces',
  'analyst.do.crawlable.how':
    'Estos enlaces ejecutan un pequeño programa (javascript:) en lugar de apuntar a una dirección.\nConvierte cada uno en un enlace normal con la dirección de la página que abre, por ejemplo `href="/contacto"`.',
  'analyst.do.structured-data': 'Corrige los datos estructurados',
  'analyst.do.structured-data.how':
    '1. Abre la Prueba de resultados enriquecidos de Google: search.google.com/test/rich-results\n2. Escribe la dirección de la página y corrige los errores que muestre.\n3. Vuelve a probar hasta que no quede ningún error.',
  'analyst.do.hreflang': 'Conecta las versiones de tu página en cada idioma',
  'analyst.do.hreflang.how':
    'Las etiquetas de idioma (hreflang) dicen a los buscadores qué versión de tu página mostrar a quien habla cada idioma.\n1. Usa códigos estándar: es para español, es-MX para el español de México, en para inglés.\n2. En la sección `<head>` de cada versión, enumera todas las versiones, incluida la propia página.\n3. Pon la misma lista en cada página que aparece en ella, para que las versiones se señalen entre sí.',
  'analyst.do.charset': 'Haz que las letras se vean bien (UTF-8)',
  'analyst.do.charset.how':
    'Haz que esta sea la primera línea de la sección `<head>`, al principio del código de la página: {snippet}',
  'analyst.do.social': 'Añade etiquetas para las vistas previas de enlaces',
  'analyst.do.social.how':
    'Añade estas líneas a la sección `<head>`, al principio del código de la página, y luego pon en ellas tu propio título, texto y dirección de imagen: {snippet}',
  'analyst.do.thin': 'Cuenta más sobre lo que ofreces',
  'analyst.do.thin.how':
    'Con tus propias palabras, añade:\n1. Qué ofreces.\n2. Para quién es.\n3. Dónde estás, si importa.\n4. Qué debe hacer después el visitante: por ejemplo llamar, reservar o comprar.',
  'analyst.why.language-mismatch':
    'Los lectores de pantalla leen el texto en voz alta en el idioma que indica la página, y los navegadores lo usan para ofrecer una traducción.',
  'analyst.why.generic-heading':
    'El encabezado principal dice a los visitantes y a los buscadores de qué trata la página. Un saludo como «Bienvenido» no les dice nada.',
  'analyst.why.generic-title':
    '«{title}» podría ser el título de cualquier página, y el título es lo primero que la gente lee en los resultados de búsqueda.',
  'analyst.why.thin':
    'Los buscadores y los visitantes entienden una página por sus palabras. Con muy poco texto, no saben qué ofreces.',
  'analyst.evidence.declared': 'Idioma declarado',
  'analyst.evidence.detected': 'Idioma del texto',
  'analyst.evidence.words': 'Número de palabras',
  'analyst.note.topic-title':
    'La página habla sobre todo de «{topic}», pero su título no lo menciona. Piensa en añadirlo.',
  'analyst.note.topic-h1':
    'El encabezado principal no menciona «{topic}», el tema principal de la página.',
  'analyst.note.topic-description':
    'La descripción para los resultados de búsqueda no menciona «{topic}».',
  'analyst.note.brand':
    'El título no incluye tu marca, «{brand}». Si la pones al final, la gente te reconocerá en los resultados de búsqueda.',
  'analyst.note.thin':
    'El texto es bastante corto ({words} palabras). Asegúrate de que responde a las preguntas de tus clientes.',
  'analyst.note.long-sentences':
    'Las frases tienen de media {average} palabras. Las frases cortas se leen mejor, sobre todo en el móvil.',
  'analyst.note.same-title-description':
    'El título y la descripción dicen lo mismo. Usa la descripción para dar detalles, como precios, lugares o lo que te hace diferente.',
  'analyst.note.description-short':
    'La descripción es corta ({count} caracteres). Cabe una frase más que anime a hacer clic.',
  'analyst.note.headings-few':
    'La página no tiene encabezados de sección. Los encabezados ayudan a los visitantes a recorrerla con la vista y muestran a los buscadores cómo está organizada.',
  'analyst.note.internal-links':
    'La página no enlaza a ninguna otra página de tu sitio. Los enlaces a páginas relacionadas ayudan a visitantes y buscadores a encontrarlas.',
  'analyst.note.contact':
    'La página muestra datos de contacto. Los datos estructurados de tipo LocalBusiness u Organization pueden describir tu negocio a los buscadores: nombre, dirección, teléfono y horario.',
  'analyst.note.prices':
    'La página menciona precios. Los datos estructurados de tipo Product u Offer pueden describirlos a los buscadores, y así pueden aparecer también en los resultados de búsqueda.',
  'analyst.note.slow':
    'El servidor tardó {seconds} segundos en enviar la página. Apunta a bastante menos de un segundo: pregunta a tu empresa de alojamiento por la caché o por un alojamiento más rápido.',
  'analyst.note.compression':
    'El código de la página ({kilobytes} KB) se envía sin comprimir. Activar la compresión (gzip o Brotli) en el servidor lo hace más pequeño y rápido; tu empresa de alojamiento puede hacerlo.',
  'analyst.note.heavy':
    'Solo el código de la página ocupa {kilobytes} KB, y las páginas grandes se abren despacio en el móvil. Busca datos o scripts escritos dentro de la página que podrían ir en archivos aparte.',
  'analyst.note.hsts':
    'La conexión segura (HTTPS) funciona, pero el servidor no pide a los navegadores que la usen siempre. Tu empresa de alojamiento puede activar este ajuste (HSTS).',
  'analyst.note.sitemap':
    'Tu archivo robots.txt no dice dónde está tu mapa del sitio (la lista de todas tus páginas). Añade una línea como «Sitemap: https://example.com/sitemap.xml» con tu propia dirección, para que los buscadores encuentren cada página.',
  'analyst.caveat.scope':
    'Este análisis solo lee esta página. No ve tus posiciones, tu competencia, los enlaces desde otros sitios ni lo rápida que se siente la página en un móvil.',
  'analyst.caveat.pasted':
    'Como pegaste el código de la página, no pudimos comprobar cómo responde tu servidor ni tu archivo robots.txt.',
  'analyst.caveat.little-text':
    'El código de la página tiene muy poco texto. Si un programa (JavaScript) añade el texto después, los buscadores pueden ver menos que tus visitantes.',
  'analyst.caveat.no-language':
    'No pudimos saber el idioma de la página por su texto, así que omitimos las comprobaciones que leen sus palabras.',
  'analyst.caveat.ideas':
    'Las ideas de título y descripción salen de las propias palabras de la página. Ajústalas para que suenen a ti.',
  'analyst.summary.strong':
    'La página está en buen estado: nada de lo que encontramos la deja fuera de los buscadores y lo básico está en su sitio.',
  'analyst.summary.fair':
    'La página se puede encontrar, pero {count, plural, one {# problema la frena} other {# problemas la frenan}}.',
  'analyst.summary.weak':
    '{count, plural, one {# problema grave puede} other {# problemas graves pueden}} impedir que la gente encuentre o use esta página.',
  'analyst.summary.blocked':
    'Ahora mismo, se pide a los buscadores que no muestren esta página, o no pueden llegar a ella.',
  'analyst.summary.topic': 'Su texto trata sobre todo de «{topic}».',
  'analyst.summary.start': 'Empieza por esto: {action}.',
  'analyst.summary.done':
    'No queda nada urgente. Mantén el texto al día y vuelve a revisar la página después de cambiarla.',

  'mentions.kind.citation': 'Citado con enlace',
  'mentions.kind.mention': 'Nombrado sin enlace',
  'mentions.method.own-check': 'Se lo pregunté yo al asistente',
  'mentions.method.shared-with-me': 'Alguien me lo compartió',
  'mentions.method.screenshot': 'Desde una captura de pantalla',
  'mentions.method.other': 'De otra forma',
  'mentions.certainty.confirmed': 'Confirmado',
  'mentions.certainty.uncertain': 'Dudoso',
  'mentions.error.required': 'Este campo es obligatorio.',
  'mentions.error.too-long': 'Usa como máximo {max} caracteres.',
  'mentions.error.invalid-url':
    'Escribe una dirección web completa que empiece por https:// o http://.',
  'mentions.error.invalid-date': 'Escribe una fecha válida.',
  'mentions.error.future-date': 'La fecha no puede ser futura.',
  'mentions.error.invalid-choice': 'Elige una de las opciones.',
  'mentions.limit.scope':
    'Estas son las menciones que registraste. Muestran dónde has visto tu sitio, no con qué frecuencia lo mencionan en general los asistentes de IA.',

  // AI visibility check
  'visibility.approximate': 'Visibilidad aproximada',
  'visibility.approximate.why':
    'Hacemos las preguntas a través de un programa, no en las aplicaciones que usa la gente, así que las respuestas pueden diferir de lo que ve la gente. Además, cambian de un día a otro. Lee estos resultados como una estimación, no como una medición.',
  'visibility.paid-tools': 'Esta comprobación usa herramientas de pago de {provider}.',
  'visibility.cost.calls':
    '{questions, plural, one {# pregunta} other {# preguntas}} × {engines, plural, one {# IA} other {# IA}} × {repeats, plural, one {# vez} other {# veces}} = {calls, plural, one {# llamada} other {# llamadas}}',
  'visibility.cost.estimate':
    'Costo estimado: {calls, plural, one {# llamada} other {# llamadas}}, aproximadamente {amount}.',
  'visibility.cost.unpriced':
    '{calls, plural, one {# llamada no tiene precio indicado, así que la estimación no la incluye.} other {# llamadas no tienen precio indicado, así que la estimación no las incluye.}}',
  'visibility.cost.billing':
    '{billing, select, account {Este cargo no está incluido en tu suscripción a SearchUnveil ni en tu prueba gratuita de {trialDays, plural, one {# día} other {# días}}, y se cobra a tu propia cuenta de {provider}.} other {Este cargo no está incluido en tu suscripción a SearchUnveil ni en tu prueba gratuita de {trialDays, plural, one {# día} other {# días}}, y se descuenta de tu saldo de {provider}.}}',
  'visibility.cost.failed-free': 'Las llamadas fallidas no se cobran.',
  'visibility.cost.confirm': '¿Quieres continuar?',
  'visibility.cost.reduce':
    'Para pagar menos, haz menos preguntas, elige menos IA o repite cada pregunta menos veces. Los competidores no cuestan nada extra.',
  'visibility.cost.actual':
    'Esta comprobación hizo {calls, plural, one {# llamada} other {# llamadas}} y costó aproximadamente {amount}.',
  'visibility.cost.actual.unpriced':
    '{calls, plural, one {# llamada cobrada no tenía precio indicado y no está incluida.} other {# llamadas cobradas no tenían precio indicado y no están incluidas.}}',
  'visibility.cost.interrupted':
    '{calls, plural, one {# llamada se interrumpió cuando detuviste la comprobación; {provider} podría cobrarla de todos modos.} other {# llamadas se interrumpieron cuando detuviste la comprobación; {provider} podría cobrarlas de todos modos.}}',
  'visibility.cell.cited': 'Citado',
  'visibility.cell.position': 'fuente {position}',
  'visibility.cell.named': 'Nombrado, sin enlace',
  'visibility.cell.absent': 'No aparece',
  'visibility.cell.no-answer': 'Sin respuesta',
  'visibility.cell.rate': '{count} de {answers}',
  'visibility.summary':
    'Apareces en {present} de {answers, plural, one {# respuesta} other {# respuestas}}.',
  'visibility.summary.competitor':
    '{name} aparece en {present} de {answers, plural, one {# respuesta} other {# respuestas}}.',
  'visibility.summary.none':
    'No llegó ninguna respuesta, así que todavía no hay nada que comparar.',
  'visibility.stopped':
    'Detuviste la comprobación, así que estos resultados solo cubren las respuestas recibidas hasta ese momento.',
  'visibility.other-sources': 'Sitios citados en lugar del tuyo',
  'visibility.failure':
    '{reason, select, unavailable {La IA no estaba disponible} rate-limited {Demasiadas solicitudes a la vez} refused {La IA se negó a responder} no-balance {Saldo insuficiente} timeout {No respondió a tiempo} stopped {La detuviste tú} other {Algo salió mal}}',
  'visibility.cost.failed-charged': 'Las llamadas fallidas también se cobran.',
  'visibility.cost.failed-free-count':
    '{calls, plural, one {# llamada falló y no se cobró.} other {# llamadas fallaron y no se cobraron.}}',
  'visibility.engine.unavailable':
    '{count, plural, one {{products} no se puede comprobar en {provider}: no ofrece ninguna herramienta para ello.} other {{products} no se pueden comprobar en {provider}: no ofrece herramientas para ellos.}}',
  'visibility.engine.price': '{price} por llamada, aproximadamente {cost} para esta comprobación',
  'visibility.engine.unpriced': 'Sin precio indicado',
  'visibility.engine.cheapest': 'Más económico',
  'visibility.engine.chosen': 'Elegido',
  'visibility.column.question': 'Pregunta',
  'visibility.source.count':
    '{site}: citado en {count, plural, one {# respuesta} other {# respuestas}}',
  'visibility.calls.failed':
    '{count, plural, one {# llamada no trajo respuesta} other {# llamadas no trajeron respuesta}}: {reasons}.',
  'visibility.heading.engines': 'IA y modelos que puedes elegir',
  'visibility.heading.cost': 'Costo',
  'visibility.trend.title': 'Cambio con el tiempo',
  'visibility.trend.point': '{date}: {present} de {answers}',
  'visibility.trend.basis':
    'Solo comparamos lo que tienen en común todas las comprobaciones: {questions, plural, one {# pregunta} other {# preguntas}} y {products}.',
  'visibility.trend.skipped':
    '{count, plural, one {Se dejó fuera # comprobación de otro sitio, país o idioma.} other {Se dejaron fuera # comprobaciones de otro sitio, país o idioma.}}',
  'visibility.trend.not-checked': 'No buscado',

  // Pricing
  'pricing.trial':
    'Tu prueba gratuita de {trialDays, plural, one {# día} other {# días}} solo cubre la suscripción a SearchUnveil. La comprobación de visibilidad en IA usa herramientas de pago de {provider}, y sus cargos se descuentan de tu saldo de {provider} también durante la prueba.',

  // AI visibility check: plans and quotas
  'plan.name':
    '{plan, select, starter {Inicial} pro {Pro} agency {Agencia} unlimited {Ilimitado} trial {Prueba gratuita} other {Plan}}',
  'visibility.level.full':
    'Comprobación completa: las IA buscan en la web y se revisan sus fuentes.',
  'visibility.level.basic':
    'Comprobación básica, sin búsqueda web: muestra si la IA conoce tu marca por lo que aprendió. Las fuentes no se revisan.',
  'visibility.quota.uses':
    'Esta comprobación usará {questions, plural, one {# pregunta} other {# preguntas}}.',
  'visibility.quota.cached':
    '{cached, plural, one {# de sus preguntas ya la respondieron todas las IA en las últimas 24 horas, así que no cuenta.} other {# de sus preguntas ya las respondieron todas las IA en las últimas 24 horas, así que no cuentan.}}',
  'visibility.quota.remaining':
    'Te {remaining, plural, one {queda # pregunta} other {quedan # preguntas}} este mes.',
  'visibility.quota.remaining.trial':
    'Te {remaining, plural, one {queda # pregunta} other {quedan # preguntas}} en tu prueba gratuita.',
  'visibility.quota.not-enough':
    'Es más de lo que te queda, así que la comprobación no puede empezar. Puedes:',
  'visibility.quota.trial-ended':
    'Tu prueba gratuita terminó. Elige un plan para seguir comprobando:',
  'visibility.quota.option.questions':
    'Haz {count, plural, one {# pregunta} other {# preguntas}} como máximo',
  'visibility.quota.option.repeats':
    '{count, plural, one {Haz cada pregunta una sola vez} other {Haz cada pregunta # veces como máximo}}',
  'visibility.quota.option.upgrade':
    '{plan, select, starter {Pasa al plan Inicial} pro {Pasa al plan Pro} agency {Pasa al plan Agencia} unlimited {Pasa al plan Ilimitado} other {Elige un plan}}: {questions, plural, one {# pregunta} other {# preguntas}} al mes, hasta {perDay} al día',
  'visibility.quota.option.extra-pack': 'Compra un paquete de preguntas adicionales',
  'visibility.quota.option.wait': 'Espera hasta el {date}, cuando se renuevan tus preguntas',
  'visibility.trial.once':
    'La prueba gratuita incluye una pregunta, que se hace a todas las IA. Se da una vez por persona y método de pago, y no de nuevo a otra cuenta de la misma persona.',
  'visibility.quota.unlimited': 'Tu plan no tiene límite mensual.',
  'visibility.quota.remaining.day':
    '{remaining, plural, =0 {Hoy no puedes hacer más preguntas} one {Hoy puedes hacer # pregunta más} other {Hoy puedes hacer # preguntas más}}, de un máximo de {limit, plural, one {# pregunta} other {# preguntas}} al día.',
  'visibility.quota.option.upgrade.unlimited':
    '{plan, select, starter {Pasa al plan Inicial} pro {Pasa al plan Pro} agency {Pasa al plan Agencia} unlimited {Pasa al plan Ilimitado} other {Elige un plan}}: sin límite mensual, hasta {perDay, plural, one {# pregunta} other {# preguntas}} al día',
  'visibility.quota.option.wait.day': 'Espera hasta el {time}, cuando se renueva tu límite diario',
  'visibility.quota.basic-not-in-trial':
    'Las comprobaciones básicas no forman parte de la prueba gratuita. Todos los planes las incluyen:',
  'visibility.trial.models':
    'En la prueba gratuita, cada IA responde con su modelo estándar y no se pueden elegir modelos. Cuando compres un plan, podrás elegir el modelo de cada IA.',
  'visibility.trial.model-choice':
    'En la prueba gratuita no se pueden elegir modelos, así que esta comprobación no puede empezar con el modelo que elegiste. Quita la elección de modelo y cada IA responderá con su modelo estándar. Cuando compres un plan, podrás elegir el modelo de cada IA.',
  'visibility.engines.one-per-ai':
    'Elige un modelo para cada IA: una pregunta cuenta una vez, así que cada IA la responde una vez.',
  'visibility.paused':
    'Las comprobaciones con IA están en pausa por ahora. Vuelve a intentarlo más tarde.',
  'visibility.daily-limit.subscriber':
    'No puedes hacer esta comprobación ahora, porque tu cuenta alcanzó el límite de comprobaciones con IA de hoy. Cada cuenta tiene un límite diario, para que una clave de licencia filtrada o un programa fuera de control no agoten tus preguntas en un solo día. No se ha descontado nada de tus preguntas.',
  'visibility.daily-limit.server':
    'No puedes hacer esta comprobación ahora, porque se agotó la capacidad de IA de hoy para todos los usuarios de SearchUnveil. Este límite mantiene bajo control los costes del servicio. Tu cuenta no tiene ningún problema y no se ha descontado nada de tus preguntas.',
  'visibility.daily-limit.renews': 'Puedes volver a comprobar a partir del {time}.',
  'visibility.trial.daily-limit':
    'No puedes hacer tu pregunta gratuita ahora, porque las preguntas de prueba gratuita de hoy se agotaron. Para que la prueba gratuita siga abierta a todos, reservamos cada día un número limitado de preguntas, compartido por todas las pruebas gratuitas. Tu cuenta no tiene ningún problema.',
  'visibility.trial.daily-limit.kept':
    'Tu pregunta gratuita no se ha usado y la guardamos para ti. Puedes hacerla a partir del {time}.',
  'visibility.trial.daily-limit.ends':
    'Tu prueba gratuita termina el {time}, antes de que se añadan nuevas preguntas de prueba. Por eso ya no podrás hacer tu pregunta gratuita durante la prueba.',
  'visibility.trial.daily-limit.meanwhile':
    'Puedes seguir usando la revisión de página y el análisis de Search Console. Los planes no se ven afectados por este límite, así que con un plan puedes comprobar ahora mismo.',
  'visibility.reused':
    '{count, plural, one {Se reutilizó # respuesta de las últimas 24 horas.} other {Se reutilizaron # respuestas de las últimas 24 horas.}}',
  'visibility.license.invalid': 'Esta clave de licencia no es válida. Revísala o pide una nueva.',

  'diagnostic.input.empty': 'Este archivo está vacío.',
  'diagnostic.input.binary':
    'No es un archivo de texto. Elige un archivo CSV o el archivo ZIP que descarga Search Console.',
  'diagnostic.input.spreadsheet':
    'Es un libro de hoja de cálculo. Guárdalo como CSV o usa el archivo ZIP original de Search Console.',
  'diagnostic.input.unsupported-type': 'Este tipo de archivo no es compatible.',
  'diagnostic.encoding.legacy-fallback':
    'Este archivo no está guardado como UTF-8, así que lo leímos como {encoding}. Si ves letras incorrectas, vuelve a exportarlo desde Search Console sin abrirlo antes en una hoja de cálculo.',
  'diagnostic.encoding.utf16-without-bom':
    'Este archivo usa la codificación {encoding}. La detectamos automáticamente.',
  'diagnostic.csv.no-header':
    'Este archivo no tiene fila de encabezado, la primera fila con los nombres de las columnas (como Clics e Impresiones). Vuelve a exportar el archivo desde Search Console.',
  'diagnostic.csv.unterminated-quote':
    'Un valor empieza con unas comillas que nunca se cierran, así que el archivo puede estar cortado. Vuelve a exportarlo desde Search Console.',
  'diagnostic.csv.stray-quote': 'Hay unas comillas dentro de un valor. Las dejamos tal cual.',
  'diagnostic.csv.text-after-quote':
    'Hay texto después de unas comillas de cierre. Lo conservamos como parte del valor.',
  'diagnostic.csv.field-count':
    'Esta fila tiene {actual} valores, pero la primera fila nombra {expected} columnas.',
  'diagnostic.csv.too-many-rows':
    'Este archivo tiene más de {limit} filas, el máximo que podemos leer.',
  'diagnostic.csv.too-many-columns':
    'Una fila tiene más de {limit} columnas, el máximo que podemos leer.',
  'diagnostic.csv.field-too-long':
    'Un valor tiene más de {limit} caracteres, el máximo que podemos leer.',
  'diagnostic.zip.invalid':
    'Este archivo ZIP está dañado o incompleto. Prueba a descargarlo de nuevo.',
  'diagnostic.zip.multi-disk':
    'Este archivo ZIP está dividido en varias partes. Elige un archivo ZIP de una sola pieza, como el que descarga Search Console.',
  'diagnostic.zip.encrypted':
    'Este archivo ZIP está protegido con contraseña. Usa una exportación sin contraseña.',
  'diagnostic.zip.unsupported-method':
    '«{entry}», dentro de este archivo ZIP, está comprimido de una forma que no podemos leer. Descomprime el archivo en tu ordenador y elige los archivos CSV.',
  'diagnostic.zip.too-many-entries': 'Este archivo ZIP contiene más de {limit} archivos.',
  'diagnostic.zip.entry-too-large':
    '«{entry}», dentro de este archivo ZIP, ocupa más de {megabytes} MB al descomprimirse.',
  'diagnostic.zip.suspicious-ratio':
    '«{entry}», dentro de este archivo ZIP, está tan comprimido que descomprimirlo podría no ser seguro, así que nos detuvimos.',
  'diagnostic.zip.overlapping-entries':
    'Los archivos de este ZIP se solapan, señal de un archivo dañado o inseguro, así que nos detuvimos.',
  'diagnostic.zip.corrupt-entry': '«{entry}», dentro de este archivo ZIP, está dañado.',
  'diagnostic.zip.checksum-mismatch':
    '«{entry}», dentro de este archivo ZIP, llegó dañado. Prueba a descargar el archivo ZIP de nuevo.',
  'diagnostic.zip.no-csv':
    'Este archivo ZIP no contiene archivos CSV. Elige el archivo ZIP que descarga Search Console desde el informe de Rendimiento.',
  'diagnostic.zip.website':
    'Este archivo ZIP contiene un sitio web ({pages, plural, one {# página web} other {# páginas web}} entre {files, plural, one {# archivo} other {# archivos}}), no una exportación de Search Console. La revisión de página puede revisar cada una de sus páginas.',

  'diagnostic.gsc.no-tables':
    'No encontramos datos de Search Console en los archivos que elegiste. En Search Console, abre el informe de Rendimiento y expórtalo como CSV.',
  'diagnostic.gsc.unrecognized-table':
    'Este archivo no parece una exportación de rendimiento de Search Console.',
  'diagnostic.gsc.duplicate-table':
    'Elegiste más de una tabla {kind, select, date {de fechas} query {Consultas} page {Páginas} country {Países} device {Dispositivos} searchAppearance {Aspecto en la búsqueda} other {del mismo tipo}}. Usamos la primera.',
  'diagnostic.gsc.columns-inferred':
    'No reconocimos los nombres de las columnas, así que las emparejamos según el orden estándar de Search Console y comprobamos sus valores.',
  'diagnostic.gsc.dimension-inferred':
    'No reconocimos el nombre de la primera columna. {kind, select, date {Sus valores son fechas.} page {Sus valores son direcciones de páginas.} other {Mostramos sus valores tal cual.}}',
  'diagnostic.gsc.missing-columns':
    'A esta tabla le falta la columna {metric, select, clicks {Clics} impressions {Impresiones} ctr {CTR} position {Posición} other {{metric}}}.',
  'diagnostic.gsc.invalid-number': '«{value}» no es un número válido.',
  'diagnostic.gsc.invalid-date': '«{value}» no es una fecha válida.',
  'diagnostic.gsc.ambiguous-dates':
    'No sabemos si estas fechas empiezan por el día o por el mes. Vuelve a exportar el archivo desde Search Console sin editarlo.',
  'diagnostic.gsc.mixed-decimal-separators':
    'La columna «{column}» mezcla puntos y comas decimales, como en 2.5 y 2,5. Vuelve a exportar el archivo desde Search Console sin abrirlo antes en una hoja de cálculo.',
  'diagnostic.gsc.decimal-comma':
    'La columna «{column}» usa la coma para los decimales, como en 2,5. La hemos leído correctamente.',
  'diagnostic.gsc.ctr-as-fraction':
    'La columna «{column}» da el porcentaje de clics como fracción: 0,05 significa un 5 %.',
  'diagnostic.gsc.clicks-exceed-impressions':
    'Esta fila tiene más clics ({clicks}) que impresiones ({impressions}), algo que Search Console nunca indica.',
  'diagnostic.gsc.columns-swapped':
    'La mayoría de las filas tienen más clics que impresiones. Puede que las dos columnas estén intercambiadas, así que no usamos esta tabla.',
  'diagnostic.gsc.ctr-mismatch':
    'En {rows, plural, one {# fila} other {# filas}}, el porcentaje de clics no coincide con los clics divididos entre las impresiones. Puede que el archivo se haya editado.',
  'diagnostic.gsc.position-out-of-range':
    '«{value}» no es una posición media válida. Las posiciones empiezan en 1.',
  'diagnostic.gsc.duplicate-key': '«{key}» aparece más de una vez. Usamos la primera fila.',
  'diagnostic.gsc.empty-key': 'La primera columna de esta fila está vacía, así que la omitimos.',
  'diagnostic.gsc.empty-table': 'Esta tabla no tiene filas que podamos usar.',

  'diagnostic.mentions.invalid-json':
    'No podemos leer este archivo. Elige un registro de menciones que hayas guardado desde SearchUnveil.',
  'diagnostic.mentions.invalid-format':
    'Este archivo no es un registro de menciones de SearchUnveil.',
  'diagnostic.mentions.unsupported-version':
    'Este registro de menciones se creó con una versión más reciente de SearchUnveil (formato {version}).',
  'diagnostic.mentions.too-many':
    'Este registro tiene más de {limit} menciones, el máximo que podemos leer.',
  'diagnostic.mentions.invalid-field': 'Entrada {index}: «{field}» falta o no es válido.',
  'diagnostic.mentions.duplicate-id':
    'La entrada {index} repite una entrada anterior. Conservamos la primera.',

  // Diagnostics: saved AI visibility checks
  'diagnostic.visibility.invalid-json':
    'No podemos leer este archivo. Elige una comprobación de visibilidad en IA que hayas guardado desde SearchUnveil.',
  'diagnostic.visibility.invalid-format':
    'Este archivo no es una comprobación de visibilidad en IA guardada por SearchUnveil.',
  'diagnostic.visibility.unsupported-version':
    'Esta comprobación se guardó con una versión más reciente de SearchUnveil (formato {version}).',
  'diagnostic.visibility.invalid-field':
    'Esta comprobación guardada está dañada: «{field}» falta o no es válido.',
  'diagnostic.visibility.invalid-answer':
    'La respuesta {index} está dañada, así que la dejamos fuera.',
  'diagnostic.visibility.duplicate-answer':
    'La respuesta {index} repite una anterior. Conservamos la primera.',

  'diagnostic.page.empty': 'Pega el HTML de una página, o elige un archivo HTML, para revisarla.',
  'diagnostic.page.too-large':
    'Este HTML tiene más de {limit} caracteres, el máximo que podemos revisar.',
  'diagnostic.page.not-html':
    'Esto no parece HTML. Pega el código fuente de la página, no su dirección.',
  'diagnostic.page.invalid-url':
    '«{value}» no es una dirección web completa, como https://example.com/pagina, así que omitimos las comprobaciones que la necesitan.',
  'diagnostic.site.no-pages':
    'Ninguno de los archivos que elegiste es una página web (un archivo .html o .htm).',

  'diagnostic.diagnostic.more':
    '…y {count, plural, one {# caso más como este} other {# casos más como este}}.',
};
