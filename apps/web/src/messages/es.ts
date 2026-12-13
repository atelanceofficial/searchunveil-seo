import type { UiCatalog } from './en.ts';

export const uiEs: UiCatalog = {
  'ui.app.tagline': 'Entiende cómo encuentran tu sitio web.',
  'ui.app.preview': 'Versión preliminar',
  'ui.app.local': 'Tus archivos se quedan en este dispositivo.',
  'ui.app.loading': 'Cargando SearchUnveil…',
  'ui.noscript':
    'SearchUnveil funciona en tu navegador y necesita JavaScript. Tus archivos nunca salen de tu dispositivo.',
  'ui.skip': 'Saltar al contenido principal',
  'ui.menu': 'Menú',
  'ui.nav.label': 'Principal',
  'ui.nav.home': 'Resumen',
  'ui.nav.search-console': 'Search Console',
  'ui.nav.page-review': 'Revisión de página',
  'ui.nav.visibility': 'Visibilidad en IA',
  'ui.visibility.lead':
    'Comprueba si los asistentes de IA citan o nombran tu sitio cuando la gente les hace tus preguntas.',
  'ui.visibility.note':
    'Funciona en el servidor de SearchUnveil. Solo tus preguntas llegan a las IA.',
  'ui.visibility.no-server':
    'Esta copia de SearchUnveil funciona solo en tu dispositivo, así que no puede preguntar a las IA. La comprobación de visibilidad en IA funciona en el servidor de SearchUnveil, con un plan o con la prueba gratuita.',
  'ui.visibility.key': 'Clave de licencia',
  'ui.visibility.key.hint':
    'La clave que recibiste con tu plan o tu prueba gratuita. Empieza por su_.',
  'ui.visibility.key.remember': 'Recordarla en este dispositivo',
  'ui.visibility.key.use': 'Usar esta clave',
  'ui.visibility.key.forget': 'Olvidar esta clave',
  'ui.visibility.account.plan': 'Tu plan: {plan}',
  'ui.visibility.account.month':
    'Te {remaining, plural, one {queda # pregunta} other {quedan # preguntas}} este mes.',
  'ui.visibility.account.trial-ends': 'Tu prueba gratuita termina el {time}.',
  'ui.visibility.site': 'Tu sitio',
  'ui.visibility.site.hint': 'Su dirección, por ejemplo ejemplo.com.',
  'ui.visibility.brand': 'El nombre de tu marca',
  'ui.visibility.brand.hint': 'Las respuestas a veces nombran una marca sin enlazarla.',
  'ui.visibility.questions': 'Preguntas',
  'ui.visibility.questions.hint':
    'Una por línea, como las haría la gente, hasta 50. Una pregunta cuenta una vez, a cuantas IA se le haga.',
  'ui.visibility.competitors': 'Competidores',
  'ui.visibility.competitors.hint':
    'Hasta 5, uno por línea: el sitio y, si quieres, una coma y el nombre. No cuestan nada.',
  'ui.visibility.level': 'Tipo de comprobación',
  'ui.visibility.engines': 'IA a las que preguntar',
  'ui.visibility.model': 'Modelo de {ai}',
  'ui.visibility.country': 'País desde el que buscar',
  'ui.visibility.country.hint': 'Dos letras, como ES o US.',
  'ui.visibility.language': 'Idioma de las preguntas',
  'ui.visibility.language.hint': 'Un código como es, en o de.',
  'ui.visibility.repeats': 'Veces que se hace cada pregunta',
  'ui.visibility.repeats.hint':
    'Las respuestas cambian de un intento a otro. Preguntar varias veces muestra con qué frecuencia apareces. Cada vez cuenta como otra pregunta.',
  'ui.visibility.estimate': 'Ver cuántas preguntas usa',
  'ui.visibility.run': 'Hacer la comprobación',
  'ui.visibility.change': 'Cambiar la comprobación',
  'ui.visibility.running': 'Preguntando a las IA. Puede tardar uno o dos minutos.',
  'ui.visibility.stop': 'Detener',
  'ui.visibility.invalid':
    'Algo de la comprobación no está bien. Revisa el sitio, las preguntas, el país y el idioma.',
  'ui.visibility.too-large':
    'Esta comprobación es demasiado grande para una sola vez. Haz menos preguntas, a menos IA o menos veces.',
  'ui.visibility.account.trial-ended': 'Tu prueba gratuita terminó el {time}.',
  'ui.visibility.too-large.questions':
    '{questions, plural, one {Esta comprobación es demasiado grande para una sola vez. Con estas IA y repeticiones, haz # pregunta como máximo a la vez.} other {Esta comprobación es demasiado grande para una sola vez. Con estas IA y repeticiones, haz # preguntas como máximo a la vez.}}',
  'ui.visibility.history.full':
    'Este navegador no tiene espacio para guardar esta comprobación, así que no está entre las anteriores. Descárgala para conservarla.',
  'ui.visibility.problem.site': 'Tu sitio: escribe su dirección, por ejemplo ejemplo.com.',
  'ui.visibility.problem.brand': 'El nombre de tu marca: {max} caracteres como máximo.',
  'ui.visibility.problem.questions.required': 'Preguntas: escribe al menos una.',
  'ui.visibility.problem.questions.too-many': 'Preguntas: {max} como máximo en una comprobación.',
  'ui.visibility.problem.questions.too-long':
    'La pregunta {index} es demasiado larga: {max} caracteres como máximo.',
  'ui.visibility.problem.competitors.too-many': 'Competidores: {max} como máximo.',
  'ui.visibility.problem.competitor':
    '{code, select, same-as-brand {El competidor {index} es tu propio sitio.} duplicate {El competidor {index} aparece dos veces.} too-long {El competidor {index}: su nombre es demasiado largo.} other {El competidor {index}: escribe la dirección de su sitio, por ejemplo ejemplo.com.}}',
  'ui.visibility.problem.engines': 'IA a las que preguntar: elige al menos una.',
  'ui.visibility.problem.country': 'País: dos letras, como ES o US.',
  'ui.visibility.problem.language': 'Idioma de las preguntas: un código como es o en.',
  'ui.visibility.error':
    '{reason, select, offline {No se pudo conectar con el servidor. Revisa tu conexión y vuelve a intentarlo.} busy {Hay demasiadas peticiones a la vez. Espera un minuto y vuelve a intentarlo.} unavailable {La comprobación de visibilidad en IA no está disponible ahora en este servidor.} other {Algo falló en el servidor. Vuelve a intentarlo.}}',
  'ui.visibility.results': 'Resultados',
  'ui.visibility.presence': '{brand} apareció en el {rate} de las respuestas.',
  'ui.visibility.approximate':
    'Los resultados son aproximados: preguntamos a través de un programa, no en las aplicaciones que usa la gente, así que las respuestas pueden diferir de lo que ve la gente, y cambian de un día a otro.',
  'ui.visibility.basic-note':
    'Una comprobación básica: las IA no buscaron en la web, así que no se revisaron sus fuentes.',
  'ui.visibility.brands': 'Tu marca y tus competidores',
  'ui.visibility.by-engine': 'Tu marca, por IA',
  'ui.visibility.by-question': 'Tu marca, por pregunta',
  'ui.visibility.col.brand': 'Marca',
  'ui.visibility.col.appears': 'Aparece',
  'ui.visibility.col.cited': 'Citada',
  'ui.visibility.col.named': 'Nombrada',
  'ui.visibility.col.place': 'Mejor puesto',
  'ui.visibility.col.ai': 'IA',
  'ui.visibility.col.question': 'Pregunta',
  'ui.visibility.col.site': 'Sitio',
  'ui.visibility.col.answers': 'Respuestas',
  'ui.visibility.col.date': 'Fecha',
  'ui.visibility.cell':
    '{status, select, cited {Citada} named {Nombrada} absent {No aparece} other {Sin respuesta}}',
  'ui.visibility.calls':
    '{answered, plural, one {# respuesta} other {# respuestas}}, {reused} reutilizadas de las últimas 24 horas, {failed} sin respuesta.',
  'ui.visibility.download.json': 'Descargar la comprobación (JSON)',
  'ui.visibility.download.csv': 'Descargar las respuestas (CSV)',
  'ui.visibility.download.pdf': 'Guardar como PDF o imprimir',
  'ui.visibility.history': 'Comprobaciones anteriores en este dispositivo',
  'ui.visibility.history.show': 'Ver',
  'ui.visibility.plans': 'Planes',
  'ui.visibility.plans.lead': 'Una pregunta cuenta una vez, a cuantas IA se le haga.',
  'ui.visibility.plans.price': 'Precio al mes',
  'ui.visibility.plans.questions': 'Preguntas al mes',
  'ui.visibility.plans.daily': 'Preguntas al día, como máximo',
  'ui.visibility.plans.unlimited': 'Sin límite',
  'ui.visibility.plans.models': 'Elegir el modelo de cada IA',
  'ui.visibility.plans.sites': 'Sitios seguidos',
  'ui.visibility.plans.history': 'Historial guardado',
  'ui.visibility.plans.months': '{months, plural, one {# mes} other {# meses}}',
  'ui.visibility.plans.weekly': 'Seguimiento semanal',
  'ui.visibility.plans.reports': 'Informes en PDF y CSV',
  'ui.visibility.yes': 'Sí',
  'ui.visibility.no': 'No',
  'ui.visibility.plans.trial':
    'La prueba gratuita dura 14 días: revisiones de página y análisis de Search Console sin límite, y una pregunta hecha a cada IA con su modelo estándar. Se da una vez por persona y método de pago.',
  'ui.visibility.plans.soon': 'Los pagos se abren pronto.',
  'ui.visibility.loading': 'Comprobando tu clave de licencia…',
  'ui.visibility.level.trial':
    'Las comprobaciones básicas no forman parte de la prueba gratuita. Todos los planes las incluyen.',
  'ui.nav.mentions': 'Menciones de IA',
  'ui.nav.privacy': 'Tus datos',
  'ui.language': 'Idioma',
  'ui.theme': 'Tema',
  'ui.theme.system': 'Igual que el dispositivo',
  'ui.theme.light': 'Claro',
  'ui.theme.dark': 'Oscuro',
  'ui.footer.built-by': 'SearchUnveil · Creado por Atelance',
  'ui.footer.status': 'En desarrollo. No es una versión pública.',
  'ui.footer.privacy':
    'Sin cookies, sin analítica y sin enviar nada a ningún sitio una vez cargada la página.',
  'ui.footer.privacy.server':
    'Sin cookies y sin analítica. Una página web solo se descarga cuando pides revisarla, y la revisión se hace en tu dispositivo.',
  'ui.page-title': '{page} · SearchUnveil',

  'ui.home.eyebrow': 'SEO y visibilidad en IA',
  'ui.home.audit': 'Revisar una página',
  'ui.home.demo': 'Ver informe de ejemplo',
  'ui.home.visibility':
    'Compara menciones y citas en cuatro asistentes de IA. Consulta las funciones de los planes previstos.',
  'ui.home.plans': 'Ver planes',
  'ui.home.title': 'Descubre cómo *encuentran* tu sitio web',
  'ui.home.lead':
    'Descubre qué cambió en Google, corrige problemas de tus páginas y registra dónde mencionan tu marca los asistentes de IA.',
  'ui.home.gsc.title': '¿Qué tal le va a mi sitio en la Búsqueda de Google?',
  'ui.home.gsc.text':
    'Abre el archivo que descargas de Google Search Console para ver, con palabras sencillas, cómo cambiaron tus clics y apariciones en Google.',
  'ui.home.gsc.action': 'Analizar una exportación',
  'ui.home.page.title': '¿Es fácil encontrar mi página?',
  'ui.home.page.text':
    'Revisa el HTML de una página o un ZIP de todo tu sitio. Consulta las pruebas de cada sugerencia.',
  'ui.home.page.action': 'Revisar una página',
  'ui.home.mentions.title': '¿Dónde ha mencionado la IA mi sitio web?',
  'ui.home.mentions.text':
    'Cuando un asistente de IA nombre tu sitio o enlace a él, anótalo aquí y ve tus notas resumidas por asistente y por mes.',
  'ui.home.mentions.action': 'Abrir el registro',
  'ui.home.principles': 'Cómo funciona SearchUnveil',
  'ui.home.principle.local':
    'Cada revisión se ejecuta en tu navegador, y los archivos que eliges nunca se suben.',
  'ui.home.principle.evidence': 'Cada hallazgo muestra la evidencia en la que se basa.',
  'ui.home.principle.limits': 'Cada resultado indica lo que los datos no pueden decirte.',
  'ui.faq.title': 'Preguntas frecuentes',
  'ui.faq.q1': '¿Qué es SearchUnveil?',
  'ui.faq.a1':
    'SearchUnveil muestra cómo se encuentra tu sitio web. Explica con palabras sencillas tus datos de Google Search Console, revisa cualquier página web en busca de problemas de búsqueda y accesibilidad, y comprueba si asistentes de IA como ChatGPT, Gemini, Claude y Perplexity citan tu sitio o nombran tu marca.',
  'ui.faq.q2': '¿Se suben mis archivos a algún sitio?',
  'ui.faq.a2':
    'No. Las exportaciones de Search Console, el código que pegas y los archivos HTML se leen en tu navegador, en tu dispositivo. Cuando revisas una página por su dirección, el servidor de SearchUnveil descarga esa página pública por ti y no guarda nada.',
  'ui.faq.q3': '¿Qué comprueba la revisión de una página?',
  'ui.faq.a3':
    'El título y la descripción que la gente ve en los resultados de búsqueda, la etiqueta de dirección principal (canonical), el idioma de la página, el ajuste para móviles, los encabezados, las descripciones de imágenes, los nombres de los enlaces, los datos estructurados y las vistas previas de enlaces. Con una dirección, también comprueba la respuesta del servidor, HTTPS y robots.txt. Cada hallazgo muestra sus pruebas y los pasos para corregirlo.',
  'ui.faq.q4': '¿Cómo saco mis datos de Search Console?',
  'ui.faq.a4':
    'En Google Search Console, abre el informe de Rendimiento, elige un periodo, mejor los últimos 3 meses, y luego Exportar y Descargar CSV. Abre el archivo ZIP en SearchUnveil: se lee en tu dispositivo.',
  'ui.faq.q5': '¿Qué me dice SearchUnveil sobre mis datos de Search Console?',
  'ui.faq.a5':
    'Cómo cambiaron los clics, las impresiones, el porcentaje de clics y la posición media en las últimas cuatro semanas frente a las cuatro anteriores, comparando cada día con el mismo día de la semana; qué puede explicarlo; y qué búsquedas y páginas podrían conseguir más clics. Cada punto muestra los números en los que se basa y qué revisar después.',
  'ui.faq.q6': '¿Qué es la visibilidad en IA y cómo se mide?',
  'ui.faq.a6':
    'Es si los asistentes de IA citan tu sitio como fuente, o nombran tu marca, cuando la gente les hace las preguntas que te importan. SearchUnveil hace tus preguntas a OpenAI, Google Gemini, Anthropic Claude y Perplexity a través de sus interfaces de programación oficiales y muestra con qué frecuencia aparece tu sitio en sus respuestas, junto a tus competidores. Los resultados son aproximados: las respuestas cambian de un día a otro y de una persona a otra.',
  'ui.faq.q7': '¿En qué se diferencia SearchUnveil de Google Search Console?',
  'ui.faq.a7':
    'Search Console te da los números. SearchUnveil los lee por ti: te dice con palabras sencillas qué cambió, qué puede explicarlo y qué revisar después, con las pruebas de cada punto. Y añade lo que Search Console no cubre: la revisión de páginas y las respuestas de IA.',
  'ui.faq.q8': '¿En qué idiomas está SearchUnveil?',
  'ui.faq.a8':
    'En inglés, turco, alemán, español, francés, árabe y chino simplificado, tanto la interfaz como cada explicación.',
  'ui.faq.q9': '¿Quién desarrolla SearchUnveil?',
  'ui.faq.a9':
    'Atelance. SearchUnveil está en desarrollo, y sus análisis se hacen en tu dispositivo, sin cookies, analítica ni rastreadores.',
  'ui.home.fact.languages': 'idiomas',
  'ui.home.fact.uploads': 'archivos subidos',
  'ui.home.fact.trackers': 'cookies o rastreadores',
  'ui.home.fact.device': 'de las revisiones de archivos y páginas se hacen en tu dispositivo',
  'ui.home.showcase.title': 'Lo que *muestra* la exportación de ejemplo',
  'ui.home.showcase.text':
    'Un sitio ficticio, example.com, analizado en tu navegador. Sus fechas avanzan con el calendario: como en una exportación real, el último periodo termina unos días antes de hoy.',
  'ui.meta.title': 'SearchUnveil: cómo encuentran tu web la búsqueda y la IA',
  'ui.meta.description':
    'Entiende tus datos de Search Console con palabras sencillas, revisa tus páginas para la búsqueda y la accesibilidad, y descubre si la IA cita tu sitio.',
  'ui.meta.image-alt':
    'SearchUnveil: mira cómo se encuentra tu sitio web; al lado, cintas de finos hilos dorados sobre azul noche.',
  'ui.home.motion.pause': 'Pausar el globo',
  'ui.home.motion.play': 'Reanudar el globo',
  'ui.home.signal.pause': 'Pausar la animación de las cintas',
  'ui.home.signal.play': 'Reanudar la animación de las cintas',

  'ui.file.choose-one': 'Elegir un archivo',
  'ui.file.drop': 'o arrastra los archivos aquí',
  'ui.file.drop-one': 'o suéltalo aquí',
  'ui.file.selected':
    '{count, plural, one {# archivo seleccionado} other {# archivos seleccionados}}',

  'ui.gsc.title': 'Abre tus datos de Search Console',
  'ui.gsc.report': 'Tus datos de Search Console',
  'ui.gsc.lead':
    'Mira cuántas veces apareció tu sitio en Google, cuántos clics recibió y qué cambió.',
  'ui.gsc.step.report': 'Abre el informe de rendimiento en Google Search Console.',
  'ui.gsc.step.dates': 'Deja las fechas en los últimos 3 meses.',
  'ui.gsc.step.export':
    'Selecciona Exportar y, después, Descargar CSV. Se descarga un archivo ZIP.',
  'ui.gsc.step.open': 'Abre ese archivo ZIP aquí.',
  'ui.gsc.choose': 'Elegir el archivo',
  'ui.gsc.choose.hint': 'El archivo ZIP de Search Console o los archivos CSV que contiene.',
  'ui.gsc.sample': 'Probar con datos de ejemplo',
  'ui.gsc.sample.note':
    '¿No tienes un archivo? Mira cómo funciona con los datos inventados de un sitio de ejemplo.',
  'ui.gsc.sample.badge': 'Datos de ejemplo',
  'ui.gsc.reading': 'Leyendo tus archivos…',
  'ui.gsc.ready': 'Análisis listo.',
  'ui.gsc.failed': 'No pudimos leer estos archivos',
  'ui.gsc.unexpected':
    'Algo salió mal al leer los archivos. No se envió nada a ningún sitio. Vuelve a intentarlo o prueba con otra exportación.',
  'ui.gsc.again': 'Analizar otros archivos',
  'ui.gsc.website': 'Revisar las páginas de este sitio',
  'ui.gsc.what-happened': 'Qué pasó',
  'ui.gsc.overview': 'Resumen',
  'ui.gsc.covers': 'Periodo: {range}',
  'ui.gsc.previous-value': 'Antes: {value}',
  'ui.gsc.findings': 'Hallazgos',
  'ui.gsc.findings.none': 'En esta exportación no destacó ningún cambio ni oportunidad.',
  'ui.gsc.notes': 'Sobre estos datos',
  'ui.gsc.top-queries': 'Búsquedas principales (consultas)',
  'ui.gsc.top-pages': 'Páginas principales',
  'ui.gsc.files': 'Archivos leídos',
  'ui.gsc.diagnostics': 'Notas sobre tus archivos',

  'ui.chart.title': '{metric} por día',
  'ui.chart.description':
    '{metric} de cada día, del {start} al {end}. La línea más gruesa muestra la media de 7 días.',
  'ui.chart.metric': 'Mostrar',
  'ui.chart.average': 'Media de 7 días',
  'ui.chart.daily': 'Cada día',
  'ui.chart.lower-better': 'Cuanto menor el número, mejor',
  'ui.chart.incomplete': 'Posiblemente incompleto',
  'ui.chart.table': 'Mostrar los números en una tabla',
  'ui.table.date': 'Fecha',

  'ui.finding.evidence': 'Evidencia',
  'ui.finding.limits': 'Ten en cuenta',
  'ui.finding.next': 'Qué hacer ahora',
  'ui.finding.sources': 'Fuentes',
  'ui.finding.more': 'Límites y fuentes',
  'ui.finding.new-tab': '(se abre en una pestaña nueva)',
  'ui.location.line': 'línea {line}',
  'ui.location.column': 'columna «{column}»',

  'ui.page.title': 'Revisión de página',
  'ui.page.lead':
    'Escribe la dirección de un sitio web o pega el código de una página (HTML). Cada hallazgo incluye sus pruebas y sus fuentes.',
  'ui.page.mode': 'Qué revisar',
  'ui.page.mode.address': 'Una dirección',
  'ui.page.mode.html': 'Código pegado (HTML)',
  'ui.page.address': 'Dirección del sitio web',
  'ui.page.address.hint':
    'Por ejemplo atelance.com o atelance.com/about. Descargamos la página como lo hace un navegador, con su archivo robots.txt (las reglas del sitio para los buscadores).',
  'ui.page.address.no-server':
    'Revisar por dirección requiere el servidor de SearchUnveil, y esta copia funciona sin él. Aun así puedes pegar el HTML de la página.',
  'ui.page.address.invalid': 'Escribe la dirección de un sitio web, como example.com.',
  'ui.page.html': 'Código de la página (HTML)',
  'ui.page.html.hint':
    'En la mayoría de los navegadores, abre la página, pulsa Ctrl+U (⌥⌘U en un Mac) y luego selecciona todo y cópialo.',
  'ui.page.url': 'Dirección de la página',
  'ui.page.url.hint':
    'Nos permite saber qué enlaces se quedan en tu sitio y comprobar la etiqueta de dirección principal (canonical). No se descarga nada.',
  'ui.page.file': 'O elige un archivo HTML',
  'ui.page.submit': 'Revisar página',
  'ui.page.sample': 'Probar con una página de ejemplo',
  'ui.page.fetching': 'Descargando {address}…',
  'ui.page.no-server.title': 'Esta copia no puede descargar páginas',
  'ui.page.no-server.steps':
    'En un ordenador, abre {address} en tu navegador y pulsa Ctrl+U (⌥⌘U en un Mac) para ver su código. Cópialo todo y pégalo en «Código pegado (HTML)».',
  'ui.page.no-server.switch': 'Pegar el HTML en su lugar',
  'ui.page.address.online':
    'Esta copia funciona sin el servidor de SearchUnveil, así que pasa la dirección a SearchUnveil en línea, que la revisa en una pestaña nueva. También puedes pegar el HTML de la página.',
  'ui.page.no-server.online':
    'SearchUnveil en línea sí puede: abre {address} en una pestaña nueva y la revisa allí, sin copiar nada.',
  'ui.page.no-server.open': 'Revisar en SearchUnveil en línea',
  'ui.page.fetch.invalid-address':
    'Eso no parece la dirección de un sitio web. Prueba con algo como example.com.',
  'ui.page.fetch.blocked-address':
    'Por seguridad, solo podemos descargar sitios web públicos con direcciones web normales.',
  'ui.page.fetch.unknown-host':
    'Ningún sitio web responde en esta dirección. Revisa cómo está escrita.',
  'ui.page.fetch.unreachable':
    'El sitio web no respondió. Puede estar caído o rechazar las visitas automáticas.',
  'ui.page.fetch.timeout':
    'El sitio web tardó demasiado en responder. Vuelve a intentarlo en un momento.',
  'ui.page.fetch.tls':
    'No se pudo verificar el certificado de seguridad del sitio web, así que la página no se descargó.',
  'ui.page.fetch.too-many-redirects':
    'La dirección redirige demasiadas veces. Ábrela en un navegador para comprobarlo.',
  'ui.page.fetch.too-large': 'La página es demasiado grande para revisarla.',
  'ui.page.fetch.not-html': 'La dirección lleva a un archivo, no a una página web.',
  'ui.page.fetch.http-status':
    'El sitio web respondió con el código {detail} en lugar de la página.',
  'ui.page.fetch.rate-limited':
    'Demasiadas revisiones en poco tiempo. Espera un minuto y vuelve a intentarlo.',
  'ui.page.fetch.offline':
    'No se pudo contactar con el servidor de SearchUnveil. Comprueba tu conexión y vuelve a intentarlo.',
  'ui.page.fetch.failed': 'No se pudo descargar la página. Vuelve a intentarlo o pega su HTML.',
  'ui.page.results': 'Resultados',
  'ui.page.reviewed': 'Revisada: {url}',
  'ui.page.reviewed-pasted': 'Se revisó el código que proporcionaste',
  'ui.page.done': 'Revisión lista.',
  'ui.overview.title': 'Lo que ven los buscadores',
  'ui.overview.serp': 'Cómo podría verse en Google',
  'ui.overview.serp.note':
    'Google puede acortar el título y la descripción, o escribir los suyos a partir de la página.',
  'ui.overview.serp.no-description': 'Sin descripción. Google elegirá un texto de la página.',
  'ui.overview.page': 'La página',
  'ui.overview.server': 'El servidor',
  'ui.overview.language': 'Idioma',
  'ui.overview.canonical': 'Dirección principal (canonical)',
  'ui.overview.robots': 'Instrucciones para buscadores (robots)',
  'ui.overview.words': 'Número de palabras',
  'ui.overview.headings': 'Encabezados',
  'ui.overview.images': 'Imágenes',
  'ui.overview.images.value': '{total} · {missing} sin descripción (texto alternativo)',
  'ui.overview.links': 'Enlaces',
  'ui.overview.links.value': '{internal} en este sitio · {external} en otros',
  'ui.overview.structured-data': 'Datos estructurados',
  'ui.overview.social': 'Vista previa del enlace',
  'ui.overview.social.complete': 'Título, descripción e imagen',
  'ui.overview.social.partial': 'Incompleta',
  'ui.overview.languages': 'Versiones de idioma',
  'ui.overview.none': 'Ninguno',
  'ui.overview.not-set': 'Sin indicar',
  'ui.overview.status': 'Código de respuesta',
  'ui.overview.final-address': 'Dirección final',
  'ui.overview.redirects': 'Redirecciones',
  'ui.overview.time': 'Tiempo de descarga',
  'ui.overview.time.value': '{seconds} s',
  'ui.overview.size': 'Tamaño del HTML',
  'ui.overview.size.value': '{kilobytes} KB',
  'ui.overview.compression': 'Compresión',
  'ui.overview.https': 'Conexión segura',
  'ui.overview.https.hsts': 'HTTPS, siempre obligatorio (HSTS)',
  'ui.overview.https.on': 'HTTPS',
  'ui.overview.https.off': 'Ninguna',
  'ui.overview.robots-txt': 'Archivo robots.txt',
  'ui.overview.robots-txt.allows': 'Permite que Google lea la página',
  'ui.overview.robots-txt.blocks': 'Impide que Google lea la página',
  'ui.overview.robots-txt.missing': 'No hay, así que todo está permitido',
  'ui.overview.robots-txt.unknown': 'No se pudo leer',
  'ui.overview.sitemaps': 'Sitemaps indicados',
  'ui.overview.outline': 'Esquema de encabezados',
  'ui.overview.outline.empty': 'La página no tiene encabezados.',
  'ui.overview.outline.more':
    '{count, plural, one {y # encabezado más} other {y # encabezados más}}',
  'ui.analyst.title': 'Análisis experto',
  'ui.analyst.lead':
    'SearchUnveil Analyst, nuestro propio motor de análisis, convierte esta revisión en una lista de tareas, con lo más importante primero. Funciona en tu dispositivo, al instante y gratis, y cada punto se basa en algo que encontramos en esta página.',
  'ui.analyst.by': 'Escrito por SearchUnveil Analyst {version}, en tu dispositivo.',
  'ui.analysis.verdict':
    'En conjunto: {verdict, select, strong {sólida} weak {débil} other {aceptable}}',
  'ui.analysis.priorities': 'Qué hacer, en orden',
  'ui.analysis.handoff':
    'Puedes seguir estos pasos por tu cuenta o pasárselos a quien crea o mantiene tu sitio web.',
  'ui.analysis.why': 'Por qué importa',
  'ui.analysis.how': 'Cómo hacerlo',
  'ui.analysis.evidence': 'Se basa en',
  'ui.analysis.impact': 'Impacto: {level, select, high {alto} low {bajo} other {medio}}',
  'ui.analysis.effort': 'Esfuerzo: {level, select, high {alto} low {bajo} other {medio}}',
  'ui.analysis.titles': 'Ideas para el título',
  'ui.analysis.descriptions': 'Ideas para la descripción',
  'ui.analysis.characters': '{count, plural, one {# carácter} other {# caracteres}}',
  'ui.analysis.content': 'Sobre el contenido',
  'ui.analysis.technical': 'Notas técnicas',
  'ui.analysis.caveats': 'Lo que este análisis no puede saber',
  'ui.site.title': 'Revisar un sitio completo',
  'ui.site.lead':
    'Elige un archivo ZIP con los archivos de tu sitio, como una copia de seguridad, o varios archivos HTML. Cada página se revisa en este dispositivo. Las imágenes, los estilos y otros archivos se cuentan, pero no se leen.',
  'ui.site.url': 'Dirección del sitio',
  'ui.site.url.hint':
    'Da a cada página su dirección, para que sepamos qué enlaces se quedan en tu sitio y comprobemos las etiquetas de dirección principal (canonical).',
  'ui.site.choose': 'Elegir los archivos del sitio',
  'ui.site.files.hint': 'Un archivo ZIP de cualquier tamaño, o archivos HTML.',
  'ui.site.preparing': 'Abriendo los archivos…',
  'ui.site.progress': 'Revisando la página {done} de {total}…',
  'ui.site.stop': 'Detener',
  'ui.site.stopped': 'Se detuvo la revisión.',
  'ui.site.done': 'Revisión del sitio lista.',
  'ui.site.results': 'Revisión del sitio',
  'ui.site.summary': '{pages, plural, one {# página revisada.} other {# páginas revisadas.}}',
  'ui.site.other':
    '{count, plural, one {# archivo más, como una imagen o una hoja de estilos, no se revisó.} other {# archivos más, como imágenes y hojas de estilos, no se revisaron.}}',
  'ui.site.issues': 'Problemas más frecuentes',
  'ui.site.issues.none': 'Ninguna página necesita atención ni una revisión más detallada.',
  'ui.site.issue.pages': '{count, plural, one {En # página:} other {En # páginas, como}} {path}',
  'ui.site.issue.list': 'Ver las páginas',
  'ui.site.and-more': '{count, plural, one {y # página más} other {y # páginas más}}',
  'ui.site.pages': 'Páginas',
  'ui.site.untitled': 'Sin título',
  'ui.site.more': '{count, plural, one {Mostrar # página más} other {Mostrar # páginas más}}',
  'ui.site.skipped': 'Páginas que no se pudieron revisar',
  'ui.site.again': 'Revisar otro sitio',

  'ui.mentions.title': 'Registro de menciones de IA',
  'ui.mentions.lead':
    'Registra cuándo un asistente de IA menciona o cita tu sitio. Las entradas solo se guardan en este navegador.',
  'ui.mentions.add': 'Añadir una mención',
  'ui.mentions.edit-title': 'Editar mención',
  'ui.mentions.observedOn': 'Fecha en que la viste',
  'ui.mentions.assistant': 'Asistente de IA',
  'ui.mentions.assistant.hint': 'Por ejemplo, ChatGPT, Gemini o Perplexity.',
  'ui.mentions.kind': 'Tipo',
  'ui.mentions.citedUrl': 'Página citada de tu sitio',
  'ui.mentions.citedUrl.hint': 'Obligatoria si la respuesta enlazó a tu sitio.',
  'ui.mentions.prompt': 'Qué se preguntó',
  'ui.mentions.excerpt': 'Qué dijo la respuesta',
  'ui.mentions.evidenceUrl': 'Enlace a la respuesta',
  'ui.mentions.evidenceUrl.hint':
    'Un enlace para compartir la conversación, si el asistente lo ofrece.',
  'ui.mentions.method': 'Cómo la viste',
  'ui.mentions.certainty': '¿Qué tan seguro estás?',
  'ui.mentions.notes': 'Notas',
  'ui.mentions.optional': 'opcional',
  'ui.mentions.save': 'Guardar mención',
  'ui.mentions.update': 'Guardar cambios',
  'ui.mentions.cancel': 'Cancelar',
  'ui.mentions.saved': 'Mención guardada.',
  'ui.mentions.deleted': 'Mención eliminada.',
  'ui.mentions.fix': 'Corrige los campos marcados abajo.',
  'ui.mentions.list': 'Menciones registradas',
  'ui.mentions.empty': 'Todavía no hay menciones registradas.',
  'ui.mentions.edit': 'Editar',
  'ui.mentions.delete': 'Eliminar',
  'ui.mentions.delete.confirm': '¿Eliminar esta mención? No se puede deshacer.',
  'ui.mentions.summary': 'Resumen',
  'ui.mentions.total': 'Menciones registradas',
  'ui.mentions.citations': 'Con enlace a tu sitio',
  'ui.mentions.uncertain': 'Marcadas como dudosas',
  'ui.mentions.period': 'Primera y última vez',
  'ui.mentions.by-assistant': 'Por asistente',
  'ui.mentions.by-month': 'Por mes',
  'ui.mentions.cited-pages': 'Páginas más citadas',
  'ui.mentions.count': 'Menciones',
  'ui.mentions.export': 'Guarda una copia',
  'ui.mentions.export.json': 'Descargar registro (JSON)',
  'ui.mentions.export.csv': 'Descargar para hojas de cálculo (CSV)',
  'ui.mentions.import': 'Importar un registro',
  'ui.mentions.imported':
    '{count, plural, one {# mención importada.} other {# menciones importadas.}}',
  'ui.mentions.clear': 'Eliminar todas las menciones',
  'ui.mentions.clear.confirm':
    '¿Eliminar las {count} menciones de este navegador? Si quieres conservarlas, descarga antes una copia.',
  'ui.mentions.storage-error':
    'Este navegador no nos permitió guardar. Puede deberse a la navegación privada o a un almacenamiento lleno. Descarga una copia para no perder nada.',

  'ui.privacy.title': 'Tus datos',
  'ui.privacy.lead': 'SearchUnveil se ejecuta por completo en tu navegador.',
  'ui.privacy.lead.server':
    'SearchUnveil revisa las páginas en tu navegador. Su servidor solo ayuda cuando lo pides.',
  'ui.privacy.address':
    'Cuando revisas por dirección, el servidor descarga esa página pública y su robots.txt y se los pasa a tu navegador. No guarda nada.',
  'ui.privacy.visibility':
    'La comprobación de visibilidad en IA se ejecuta en este servidor: a los servicios de IA solo llegan tus preguntas, a través de OpenRouter, que las transmite; nunca tu sitio ni tu marca. El servidor guarda las respuestas 24 horas para reutilizarlas, no registra las preguntas y guarda las claves de licencia solo en una forma codificada (hash) de la que no se puede recuperar la clave. Tus comprobaciones anteriores se guardan solo en este dispositivo.',
  'ui.privacy.network.server':
    'La política de seguridad de la página solo le permite conectarse a su propio servidor.',
  'ui.privacy.files':
    'Los archivos que analizas se leen en la memoria. Nunca se guardan ni se suben.',
  'ui.privacy.stored':
    'Este navegador solo guarda tu registro de menciones de IA, tus preferencias de idioma y tema y, si usas la comprobación de visibilidad en IA, tus comprobaciones anteriores y la clave de licencia que le pediste recordar.',
  'ui.privacy.network':
    'Una vez cargada la página, su política de seguridad bloquea cualquier conexión de red, así que tus datos no pueden salir de tu dispositivo.',
  'ui.privacy.tracking': 'No hay cookies, analítica ni rastreadores.',
  'ui.privacy.clear': 'Eliminar todo lo guardado en este navegador',
  'ui.privacy.clear.confirm':
    '¿Eliminar de este navegador tu registro de menciones y tus preferencias?',
  'ui.privacy.cleared': 'Se eliminó todo lo que SearchUnveil había guardado en este navegador.',

  'ui.not-found.title': 'Página no encontrada',
  'ui.not-found.back': 'Ir al resumen',
};
