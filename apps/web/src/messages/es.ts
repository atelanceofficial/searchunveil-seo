import type { UiCatalog } from './en.ts';

export const uiEs: UiCatalog = {
  // Analysis and evidence
  'ui.live.open': 'Búsqueda con IA en vivo',
  'ui.live.intro':
    'Busca en la web con Exa. Consulta las fuentes de la respuesta y comprueba si incluyen tu sitio.',
  'ui.live.compare':
    'La comparación de cuatro asistentes no está disponible. Puedes buscar en vivo con Exa o revisar respuestas que ya tengas.',
  'ui.live.privacy':
    'Si inicias una búsqueda o pruebas el ejemplo, tu navegador envía la pregunta y el idioma a Exa Labs en EE. UU. para obtener resultados de la web. Exa ve tu IP y puede usar las consultas para entrenar modelos. Los datos pueden tratarse en el extranjero. Omite información personal o confidencial. Los campos de sitio y marca solo filtran los resultados en este dispositivo.',
  'ui.setup.works': 'Compatible con',
  'ui.setup.open': 'Inicio rápido',
  'ui.setup.close': 'Cerrar',
  'ui.setup.choose': 'Dónde usar SearchUnveil',
  'ui.setup.web': 'Navegador',
  'ui.setup.immediate': 'Sin instalación',
  'ui.setup.start':
    'Elige una opción para empezar. Para añadir SearchUnveil a tu proyecto, elige tu asistente arriba.',
  'ui.setup.pick-note':
    'Elige la carpeta que abres en {app}. Te pediremos confirmación antes de añadir archivos.',
  'ui.setup.pick': 'Elegir carpeta del proyecto',
  'ui.setup.another': 'Elegir otra carpeta',
  'ui.setup.confirm':
    '¿Añadir los tres archivos de SearchUnveil para {app} a esta carpeta? Los archivos existentes se conservarán.',
  'ui.setup.add': 'Añadir al proyecto',
  'ui.setup.cancel': 'Cancelar',
  'ui.setup.writing': 'Añadiendo y verificando archivos…',
  'ui.setup.installed': 'Se ha añadido a tu proyecto. Se verificaron los tres archivos.',
  'ui.setup.existing': 'Esta versión ya está en tu proyecto.',
  'ui.setup.conflict':
    'Hay otra copia. No se ha modificado. Elige otro proyecto o revisa la copia existente.',
  'ui.setup.failed': 'No se pudo verificar la instalación. Revisa los permisos o usa el ZIP.',
  'ui.setup.denied': 'No se puede acceder a la carpeta. Usa el ZIP de abajo.',
  'ui.setup.zip': 'Descargar ZIP para {app}',
  'ui.setup.unzip': 'Abre el ZIP que descargaste y copia la carpeta {folder} que contiene.',
  'ui.setup.paste':
    'En tu ordenador, abre la carpeta donde guardas los archivos de tu sitio web. Pega ahí la carpeta que copiaste.',
  'ui.setup.location': 'Ejemplo',
  'ui.setup.site': 'Mi sitio',
  'ui.setup.protect': 'Si se te pide reemplazar un archivo o una carpeta, elige Cancelar.',
  'ui.setup.find': '¿No encuentras la carpeta?',
  'ui.setup.hidden': 'Si la carpeta extraída parece vacía, muestra los archivos ocultos.',
  'ui.setup.windows':
    'Windows · En el Explorador de archivos, elige Ver → Mostrar → Elementos ocultos.',
  'ui.setup.mac': 'Mac · En el Finder, pulsa ⌘ + Mayús + punto (.).',
  'ui.setup.linux': 'Linux · En el gestor de archivos, pulsa Ctrl + H.',
  'ui.setup.alternative': 'Usar un ZIP',
  'ui.setup.original': 'Descargar paquete original',
  'ui.setup.original-note':
    'El ZIP personalizado no se cargó. Guarda el original en el proyecto y pide a {app} que instale SearchUnveil desde él.',
  'ui.setup.try': 'Tras instalarlo, abre un chat nuevo en {app} y escribe',
  'ui.setup.prompt': 'Revisa mi portada con SearchUnveil. Dime qué corregir primero y por qué.',
  'ui.setup.copy': 'Copiar mensaje',
  'ui.setup.copied': 'Mensaje copiado. Pégalo en tu asistente.',
  'ui.setup.manual': 'Copia el mensaje seleccionado con tu dispositivo.',
  'ui.setup.node': 'Tu asistente ejecuta el análisis en un equipo con',
  'ui.inspect.linked': 'Revisar enlaces del texto pegado',
  'ui.inspect.add-links': 'Añadir enlaces a la respuesta',
  'ui.trial.note':
    'Una respuesta puede mencionar una marca sin enlazarla. Si hay un enlace, comprueba en la respuesta original si el asistente lo usó como fuente.',
  'ui.trial.open': 'Probar el análisis de IA',
  'ui.trial.title': 'Análisis de respuestas de IA',
  'ui.trial.back': 'Volver al ejemplo',
  'ui.trial.question': '¿Dónde comprar una tienda para mi primera acampada?',
  'ui.trial.mentioned': 'Respuestas con la marca',
  'ui.trial.links': 'Respuestas con enlace al sitio',
  'ui.trial.select': 'Elige un asistente para ver su ejemplo.',
  'ui.trial.openai': 'La guía de Atlas Outdoor explica cómo elegir el tamaño de la tienda.',
  'ui.trial.claude': 'Prueba la tienda en Atlas Outdoor antes de comprarla.',
  'ui.trial.gemini': 'Una tienda local de camping puede enseñarte a montarla.',
  'ui.trial.perplexity': 'Compara estas tiendas dobles en Atlas Outdoor.',
  'ui.trial.remove': 'Quitar el enlace del ejemplo',
  'ui.trial.restore': 'Restaurar el enlace',
  'ui.trial.need': '¿Aún no tienes una respuesta?',
  'ui.trial.write': 'Escribe la pregunta de un cliente sin mencionar tu marca.',
  'ui.trial.ask':
    '¿Qué tiendas recomiendas para comprar mi primera tienda de campaña? Incluye enlaces a tus fuentes.',
  'ui.trial.copy': 'Copiar pregunta',
  'ui.trial.visit': 'Abrir {app}',
  'ui.trial.copied': 'Pregunta copiada.',
  'ui.trial.manual': 'Copia la pregunta seleccionada.',
  'ui.trial.return':
    'Pega y envía la pregunta en el asistente. Trae aquí la respuesta con sus enlaces. Al abrir el asistente no se envía texto.',
  'ui.trial.retry': 'Comprobar conexión',
  'ui.trial.unknown': 'No se pudo conectar con la búsqueda. Puedes analizar respuestas pegadas.',
  'ui.inspect.title': 'Analiza tus respuestas',
  'ui.inspect.intro':
    'Elige un asistente y pega su respuesta. Cambia de asistente para comparar las respuestas a la misma pregunta. El texto se queda en este dispositivo.',
  'ui.inspect.answer': 'Respuesta de {name}',
  'ui.inspect.ready': 'Respuesta añadida',
  'ui.inspect.run': 'Analizar respuestas',
  'ui.inspect.clear': 'Borrar respuestas',
  'ui.inspect.invalid': 'Introduce una dirección válida como example.com.',
  'ui.inspect.empty': 'Pega al menos una respuesta.',
  'ui.inspect.results': 'Qué incluyen las respuestas',
  'ui.inspect.cited': 'Enlaza a tu sitio',
  'ui.inspect.named': 'Solo el nombre o la dirección',
  'ui.inspect.absent': 'Sin coincidencias',
  'ui.inspect.others': 'Otros sitios enlazados',
  'ui.inspect.note':
    'Solo se cuentan enlaces HTTP o HTTPS explícitos. Verifica el uso del enlace en la respuesta original. Puedes revisar el borrador antes de guardarlo.',
  'ui.inspect.draft': 'Revisar en el registro de marca',
  'ui.inspect.limit': 'La respuesta supera los límites de análisis. Se omitieron texto o enlaces.',
  'ui.inspect.next':
    'Comprueba si tu página responde a esa pregunta de forma directa y aporta un ejemplo verificable.',
  'ui.inspect.open': 'Abrir o comparar informes guardados',
  'ui.inspect.close': 'Cerrar informe',
  'ui.gap.title': '¿En qué preguntas se citaron solo otros sitios?',
  'ui.gap.detail':
    'En {misses} de {answers} respuestas solo se enlazaron otros sitios. El más frecuente fue {site} ({count, plural, one {# respuesta} other {# respuestas}}).',
  'ui.drivers.title': '¿Cómo cambió el total de clics?',
  'ui.drivers.volume': 'Efecto de las impresiones',
  'ui.drivers.rate': 'Efecto del porcentaje de clics',
  'ui.drivers.net': 'Variación neta de clics',
  'ui.drivers.bridge':
    'Con el porcentaje de clics anterior ({rate}), {impressions} impresiones habrían dado unos {expected} clics. Recibiste {actual}.',
  'ui.drivers.method':
    'Primero cambiamos las impresiones y luego el porcentaje de clics. El cálculo por sí solo no demuestra la causa.',
  'ui.drivers.sensitive':
    'Al excluir el {before} y el {after}, la diferencia de clics desaparece o se invierte.',
  'ui.drivers.days': 'Mayores cambios en los mismos días de la semana',
  'ui.drivers.scenario': 'Prueba otro porcentaje de clics',
  'ui.drivers.assumption': 'Porcentaje de clics supuesto',
  'ui.drivers.simulation':
    'Con {impressions} impresiones serían {clicks} clics ({delta} respecto al valor real). Es una simulación.',
  'ui.drivers.reset': 'Usar el porcentaje anterior',
  'ui.focus.title': 'Por dónde empezar',
  'ui.focus.scope':
    'La selección usa toda la exportación. Las tablas separadas no indican qué consulta llevó a cada página.',
  'ui.focus.benchmark':
    'El porcentaje de clics es {rate}. La media de las otras {peers} filas en posiciones similares, ponderada por impresiones, es {typical}. Revisa si el título y el fragmento responden a la búsqueda.',
  'ui.focus.zero':
    'Hubo impresiones sin clics. Revisa el resultado por dispositivo y país en Search Console antes de editar la página.',
  'ui.focus.near':
    'La posición media es {position}. Comprueba si la página responde al principio y recibe enlaces de páginas relacionadas.',
  'ui.focus.download': 'Descargar análisis (.txt)',
  'ui.focus.check': 'Buscar en una página',
  'ui.focus.queued': 'Añade el HTML de la página para buscar fragmentos sobre este tema.',
  'ui.ask.title': 'Buscar pruebas en la página',
  'ui.ask.hint':
    'Pregunta en el idioma de la página. Verás los fragmentos más relacionados con sus títulos para comprobar la respuesta.',
  'ui.ask.label': 'Pregunta o término de búsqueda',
  'ui.ask.submit': 'Buscar fragmentos',
  'ui.ask.empty': 'Escribe un tema o producto concreto.',
  'ui.ask.none':
    'No se encontró un fragmento suficientemente cercano. Prueba con palabras de la página o añade una respuesta directa si corresponde.',
  'ui.ask.found': 'Fragmentos más relevantes',
  'ui.ask.block': 'Bloque de texto {number}',
  'ui.ask.match': 'Coincidencias en el texto o el título',
  'ui.ask.missing': 'Sin coincidencias en los fragmentos analizados',
  'ui.ask.more': 'Más fragmentos',
  'ui.ask.cut':
    'Solo se buscó al principio de esta página extensa. Puede haber información relevante más adelante.',
  'ui.ask.verify': 'Verificar con IA en el dispositivo',
  'ui.ask.verifying': 'Verificando los fragmentos en el dispositivo…',
  'ui.ask.chosen': 'La IA del dispositivo eligió este fragmento',
  'ui.ask.declined': 'La IA del dispositivo no encontró una respuesta directa en estos fragmentos.',
  'ui.ask.offline':
    'La verificación adicional no está disponible. Puedes revisar los fragmentos originales.',
  'ui.pair.input':
    'Abre un informe de visibilidad de SearchUnveil o selecciona dos archivos JSON juntos para compararlos. Hasta 8 MB por archivo. Los archivos se quedan en esta pestaña.',
  'ui.pair.title': 'Mismas preguntas y modelos',
  'ui.pair.answers': 'Respuestas · {count}',
  'ui.pair.read': 'Comparar las respuestas originales',
  'ui.pair.unchanged': 'Las tasas medidas no cambiaron en ningún par.',
  'ui.pair.basis':
    'Las {pairs} combinaciones comunes de pregunta y modelo pesan lo mismo. Solo se cuentan respuestas nuevas y válidas. Con pocas respuestas los porcentajes pueden variar mucho.',
  'ui.pair.scope':
    'Selecciona informes del mismo sitio, país, idioma, proveedor y nivel de comprobación.',
  'ui.pair.same': 'Los informes empiezan a la misma hora. Elige dos comprobaciones diferentes.',
  'ui.pair.empty': 'Ninguna pregunta tiene una respuesta nueva del mismo modelo en ambos informes.',
  'ui.pair.movers': 'Mayores cambios en las respuestas',
  'ui.pair.select': 'Informe que se mostrará',
  'ui.pair.change': '{value} puntos porcentuales',
  'ui.inspect.start': 'Analizar mis respuestas',
  'ui.inspect.export': 'Descargar comparación',
  'ui.inspect.privacy':
    'Las respuestas pegadas y los informes importados se quedan en esta pestaña. Si lo pides, un modelo local puede elegir un fragmento. Solo recibe la pregunta y hasta tres fragmentos con sus títulos.',
  'ui.gap.proof': 'Ver una respuesta y su fuente',
  'ui.rev.start': 'Comparar con mi próxima edición',
  'ui.rev.hint':
    'La primera revisión se conserva en esta pestaña. Edita el HTML o carga el archivo actualizado y vuelve a revisarlo con la misma dirección.',
  'ui.rev.stop': 'Finalizar comparación',
  'ui.rev.title': '¿Qué cambió en el HTML?',
  'ui.rev.scope': 'Usa la misma dirección en ambas versiones o deja ambas en blanco.',
  'ui.rev.note':
    'Solo se comparan las comprobaciones del HTML. Una advertencia puede desaparecer al borrar un elemento. Verifica la página publicada.',
  'ui.rev.added': 'Advertencias nuevas',
  'ui.rev.gone': 'Ya no se detectan',
  'ui.rev.remaining': 'Siguen presentes',
  'ui.rev.stable':
    'No hay advertencias nuevas ni eliminadas. Puede cambiar el número de elementos afectados.',
  'ui.pair.try': 'Comparar dos informes de ejemplo',
  'ui.pair.heading': 'Evolución de la visibilidad en IA',
  'ui.pair.intro': 'Compara las menciones de tu marca y los enlaces a tu web en dos fechas.',
  'ui.pair.boots': '¿Qué botas me compro para hacer senderismo en invierno?',
  'ui.pair.tent': '¿En qué me fijo para elegir mi primera tienda de campaña?',
  'ui.pair.bootsOwn':
    'Example Outdoor recomienda botas impermeables y con aislamiento, con espacio para calcetines gruesos.',
  'ui.pair.bootsElse':
    'Elige botas impermeables y con aislamiento, y pruébatelas con calcetines gruesos.',
  'ui.pair.tentOwn':
    'Como primera tienda, Example Outdoor recomienda un iglú de dos plazas, ligero y fácil de montar.',
  'ui.pair.tentElse':
    'Piensa en cuántas personas dormirán y en qué época del año. Las tiendas iglú son fáciles de montar.',
  'ui.rev.loading': 'Leyendo {file}…',
  'ui.rev.loaded': 'Listo para revisar · {file}',
  'ui.rev.failed':
    'No se pudo leer {file}. Elige otro archivo HTML o edita el código antes de revisarlo.',
  'ui.app.local': 'Tus archivos se quedan en este dispositivo.',
  'ui.app.unavailable': 'No se pudo cargar esta herramienta.',
  'ui.app.reload': 'Volver a cargar la página',
  'ui.app.loading': 'Cargando SearchUnveil…',
  'ui.noscript':
    'SearchUnveil funciona en tu navegador y necesita JavaScript. Tus archivos nunca salen de tu dispositivo.',
  'ui.skip': 'Saltar al contenido principal',
  'ui.menu': 'Menú',
  'ui.nav.label': 'Principal',
  'ui.nav.home': 'Resumen',
  'ui.nav.search-console': 'Search Console',
  'ui.nav.all-searches': 'Todas las búsquedas',
  'ui.nav.page-review': 'Revisión de página',
  'ui.nav.visibility': 'Visibilidad en IA',
  'ui.visibility.example.title': 'Visibilidad en *IA*',
  'ui.visibility.example.open': 'Explorar el informe de ejemplo',
  'ui.visibility.example.demo': 'Informe de ejemplo',
  'ui.visibility.example.select': 'Elige un asistente',
  'ui.visibility.example.answers': '{count} respuestas de ejemplo',
  'ui.visibility.metric.visible': 'Respuestas en las que aparece la marca',
  'ui.visibility.metric.citations': 'Respuestas con enlace al sitio',
  'ui.visibility.metric.page': 'Página más citada',
  'ui.visibility.example.compare': 'Comparar los cuatro asistentes',
  'ui.visibility.example.brand': 'Visibilidad',
  'ui.visibility.example.links': 'Enlaces',
  'ui.visibility.example.simulated':
    'Datos simulados. No se envió ninguna pregunta a los asistentes.',
  'ui.visibility.lead':
    'Comprueba si los asistentes de IA citan o nombran tu sitio cuando la gente les hace tus preguntas.',
  'ui.visibility.note':
    'El formulario se envía al servidor de SearchUnveil. OpenRouter dirige las preguntas a los proveedores elegidos. Omite los datos personales.',
  'ui.visibility.no-server':
    'Esta versión de SearchUnveil funciona solo en tu dispositivo. La búsqueda automática está desactivada. Prueba el ejemplo o pega respuestas sin usar una clave.',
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
  'ui.visibility.history.save': 'Guardar en este navegador',
  'ui.visibility.history.saved': 'Guardado en este navegador.',
  'ui.visibility.key.unsaved': 'No se pudo guardar la clave. Solo se utilizará en esta página.',
  'ui.visibility.history.full':
    'El navegador no pudo guardar la comprobación. Descarga el resultado para conservarlo.',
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
  'ui.visibility.plans.soon':
    'Los planes y precios son orientativos. Esta página no cobra ni inicia suscripciones o pruebas.',
  'ui.visibility.loading': 'Comprobando tu clave de licencia…',
  'ui.visibility.level.trial':
    'Las comprobaciones básicas no forman parte de la prueba gratuita. Todos los planes las incluyen.',
  'ui.nav.mentions': 'Menciones de IA',
  'ui.nav.privacy': 'Tus datos',
  'ui.language': 'Idioma',
  'ui.footer.built-by': 'SearchUnveil · Creado por Atelance',
  'ui.footer.status': 'En desarrollo. No es una versión pública.',
  'ui.footer.privacy':
    'Los archivos se analizan en el navegador. SearchUnveil no usa cookies publicitarias ni de analítica.',
  'ui.footer.privacy.server':
    'El análisis de archivos es local. Las comprobaciones en línea usan el servidor.',
  'ui.page-title': '{page} · SearchUnveil',

  'ui.home.now': 'La Tierra, ahora mismo',
  'ui.home.drag': 'Arrastra para girarla',
  'ui.home.report': 'Abrir el informe completo',
  'ui.home.explore': 'Ver herramientas',
  'ui.home.rotate': 'Girar la Tierra',
  'ui.home.choose': '¿Qué quieres *analizar?*',
  'ui.home.visibility.title': '¿Los asistentes de IA citan mi sitio?',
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
    'Consulta cuántas veces apareció tu sitio en Google y cuántos clics recibió. Elige una fecha en el gráfico para ver las cifras de ese día.',
  'ui.home.gsc.action': 'Analizar una exportación',
  'ui.home.page.title': '¿Es fácil encontrar mi página?',
  'ui.home.page.text':
    'Revisa el HTML de una página o un ZIP de todo tu sitio. Consulta las pruebas de cada sugerencia.',
  'ui.home.page.action': 'Revisar una página',
  'ui.home.mentions.title': '¿Dónde ha mencionado la IA mi sitio web?',
  'ui.home.mentions.text':
    'Cuando un asistente de IA nombre tu sitio o enlace a él, anótalo aquí y ve tus notas resumidas por asistente y por mes.',
  'ui.home.mentions.action': 'Abrir el registro',
  'ui.home.principles': 'Cómo funciona *SearchUnveil*',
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
    'Los archivos y el HTML pegado se analizan en tu navegador. Para revisar una página en línea, el servidor recibe la dirección pública y descarga la página.',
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
    'La visibilidad en IA indica si una respuesta menciona tu marca o cita tu sitio. Puedes comparar respuestas que ya tienes. La búsqueda web es independiente de la consulta a cuatro asistentes. Los resultados pueden variar.',
  'ui.faq.q7': '¿En qué se diferencia SearchUnveil de Google Search Console?',
  'ui.faq.a7':
    'Search Console te da los números. SearchUnveil los lee por ti: te dice con palabras sencillas qué cambió, qué puede explicarlo y qué revisar después, con las pruebas de cada punto. Y añade lo que Search Console no cubre: la revisión de páginas y las respuestas de IA.',
  'ui.faq.q8': '¿En qué idiomas está SearchUnveil?',
  'ui.faq.a8':
    'En inglés, turco, alemán, español, francés, árabe y chino simplificado, tanto la interfaz como cada explicación.',
  'ui.faq.q9': '¿Quién desarrolla SearchUnveil?',
  'ui.faq.a9':
    'Atelance desarrolla SearchUnveil. Los archivos se analizan en tu dispositivo. Consulta Tus datos para saber qué reciben los servicios en línea.',
  'ui.home.showcase.title': 'Lo que *muestra* la exportación de ejemplo',
  'ui.home.showcase.text':
    'Un sitio ficticio, example.com, analizado en tu navegador. Sus fechas avanzan con el calendario: como en una exportación real, el último periodo termina unos días antes de hoy.',
  'ui.meta.title': 'SearchUnveil: cómo encuentran tu web la búsqueda y la IA',
  'ui.meta.description':
    'Entiende tus datos de Search Console con palabras sencillas, revisa tus páginas para la búsqueda y la accesibilidad, y descubre si la IA cita tu sitio.',
  'ui.meta.image-alt':
    'SearchUnveil — Descubre cómo encuentran tu sitio web. Junto al título se ve la Tierra desde el espacio.',
  'ui.home.motion.pause': 'Pausar el globo',
  'ui.home.motion.play': 'Reanudar el globo',
  // Places in the photographs
  'ui.photo.atoll': 'Atolón Tikehau, Polinesia Francesa',
  'ui.photo.bridge': 'Puente Yavuz Sultan Selim, Estambul',
  'ui.photo.city': 'Estambul de noche',
  'ui.photo.coast': 'Amanecer en la costa de Madagascar',
  'ui.photo.crater': 'Lago del cráter del monte Nemrut, Turquía',
  'ui.photo.dunes': 'Dunas del desierto del Teneré, Níger',
  'ui.photo.horizon': 'Amanecer sobre el océano Índico',
  'ui.photo.strait': 'Estambul y el Bósforo',
  'ui.relief.delta': 'Delta del Ganges',
  'ui.relief.everest': 'El Everest y el Himalaya',
  // All searches
  'ui.searches.lead':
    'Las búsquedas de tu archivo de Search Console: la posición de tu sitio en cada una, cuántas veces se vio y cuántos clics recibió.',
  'ui.searches.file': 'Abre tu archivo de Search Console',
  'ui.searches.file.text': 'Solo necesitas el archivo ZIP del informe de rendimiento.',
  'ui.searches.how': '¿De dónde saco este archivo?',
  'ui.searches.another': 'Abrir otro archivo',
  'ui.searches.count': '{count, plural, one {# búsqueda} other {# búsquedas}}',
  'ui.searches.shown':
    '{count, plural, one {Búsquedas mostradas: {shown} de #} other {Búsquedas mostradas: {shown} de #}}',
  'ui.searches.unplaced':
    '{count, plural, one {# búsqueda no tiene posición en este periodo, así que no aparece aquí.} other {# búsquedas no tienen posición en este periodo, así que no aparecen aquí.}}',
  'ui.searches.nothing': 'Este archivo no tiene búsquedas que mostrar',
  'ui.searches.no-searches':
    'No incluye búsquedas (consultas) o no indica su posición. Vuelve a exportar el informe de rendimiento de Search Console y abre el archivo ZIP completo.',
  'ui.searches.find': 'Encontrar una búsqueda',
  'ui.searches.choice': 'Qué búsquedas',
  'ui.searches.all': 'Todas',
  'ui.searches.page-one': 'Primera página',
  'ui.searches.page-two': 'Segunda página',
  'ui.searches.fewer': 'Con menos clics de lo habitual',
  'ui.searches.questions': 'Preguntas',
  'ui.searches.topic': 'Tema',
  'ui.searches.topic.all': 'Todos los temas',
  'ui.searches.topic.own': 'El nombre de tu sitio',
  'ui.searches.topic.rest': 'Otras búsquedas',
  'ui.searches.clear': 'Quitar los filtros',
  'ui.searches.none': 'Ninguna búsqueda coincide. Prueba con otra palabra o quita los filtros.',
  'ui.searches.chart': 'Tu puesto en cada búsqueda',
  'ui.searches.chart.help':
    'Cada círculo es una búsqueda. Las más grandes se ven más a menudo; las de la izquierda están más arriba en Google.',
  'ui.searches.chart.page-one': 'Primera página de Google',
  'ui.searches.chart.later': 'Páginas siguientes',
  'ui.searches.chart.less': 'Menos clics de lo habitual para su puesto',
  'ui.searches.chart.more': 'Más clics de lo habitual para su puesto',
  'ui.searches.chart.choose': 'Elige una búsqueda, por orden de posición',
  'ui.searches.read':
    '{search}: posición {position}, {impressions, plural, one {# impresión} other {# impresiones}}, {clicks, plural, one {# clic} other {# clics}}',
  'ui.searches.tip':
    '{impressions, plural, one {# impresión} other {# impresiones}} · {clicks, plural, one {# clic} other {# clics}} · posición {position}',
  'ui.searches.less': 'Menos de lo habitual',
  'ui.searches.usual': 'Sin diferencia clara',
  'ui.searches.more': 'Más de lo habitual',
  'ui.searches.compared':
    '{standing, select, less {Ha recibido menos clics de lo habitual.} more {Ha recibido más clics de lo habitual.} other {No hay una diferencia clara con lo habitual.}} Tus búsquedas en esta posición suelen tener un porcentaje de clics del {usual}.',
  'ui.searches.gap.few':
    'Esta exportación tiene muy pocas búsquedas o clics para comparar, así que no permite saber qué es lo habitual en tu sitio. Exporta un periodo más largo desde Search Console, como los últimos 6 meses.',
  'ui.searches.gap.alike':
    'Casi todas las búsquedas que se pueden comparar tienen más o menos la misma posición, así que esta exportación no muestra qué es lo habitual en cada posición.',
  'ui.searches.gap.own':
    'Esta búsqueda contiene el nombre de tu sitio. Quien te busca por tu nombre hace clic de otra manera, por eso no se compara con las demás.',
  'ui.searches.gap.alone':
    'Tus otras búsquedas cerca de esta posición son muy pocas, o se vieron muy pocas veces, para poder comparar.',
  'ui.searches.gap.wrong':
    'La exportación indica más clics que impresiones para esta búsqueda, por eso no se compara.',
  'ui.searches.next': 'Qué mirar ahora',
  'ui.searches.next.title':
    'Lee el título y la descripción que Google muestra en esta búsqueda. ¿Responden a lo que escribió la persona?',
  'ui.searches.next.answer':
    'Abre la página que Google muestra en esta búsqueda. ¿Responden sus primeras líneas a lo que escribió la persona?',
  'ui.searches.next.others':
    'Busca esto en Google y lee las páginas que están por encima de la tuya. ¿Qué información dan que falta en la tuya?',
  'ui.searches.next.fine': 'Aquí no destaca nada. Mira antes otra búsqueda.',
  'ui.searches.missing':
    '{count, plural, one {Alrededor de # clic menos de lo habitual en la misma posición} other {Unos # clics menos de lo habitual en la misma posición}}',
  'ui.searches.rates': 'Porcentaje de clics: {rate}; lo habitual: {usual}',
  'ui.searches.start.how':
    'Lo habitual se calcula con tus propias búsquedas de este archivo. Una búsqueda aparece aquí solo si es poco probable que la diferencia se deba al azar.',
  'ui.searches.start.own':
    'Las búsquedas con el nombre de tu sitio no se tienen en cuenta en este cálculo, porque quien te busca por tu nombre hace clic de otra manera.',
  'ui.searches.start.none':
    'Ninguna búsqueda recibió claramente menos clics que tus otras búsquedas en la misma posición.',
  'ui.searches.list': 'La lista completa',
  'ui.searches.search': 'Búsqueda (consulta)',
  'ui.searches.versus': 'Frente a lo habitual',
  'ui.searches.show-more':
    '{count, plural, one {Mostrar # búsqueda más} other {Mostrar # búsquedas más}}',
  'ui.searches.limits':
    'Search Console omite las búsquedas muy poco frecuentes y muestra como máximo {limit}.',
  'ui.searches.countries': 'Países',
  'ui.searches.devices': 'Dispositivos',
  'ui.searches.country': 'País',
  'ui.searches.share': 'Parte de los clics',
  'ui.searches.desktop': 'Ordenador',
  'ui.searches.mobile': 'Móvil',
  'ui.searches.tablet': 'Tableta',
  'ui.searches.no-table':
    'Tu archivo no incluye estos datos. Abre el archivo ZIP completo de Search Console, tal como lo descargaste.',
  'ui.searches.countries.all':
    '{count, plural, one {# país en una tabla} other {Los # países en una tabla}}',
  'ui.searches.link': 'Ver todas las búsquedas',
  'ui.home.searches.title': '¿En qué búsquedas aparezco?',
  'ui.home.searches.text':
    'Mira en un solo gráfico las búsquedas de tu archivo de Search Console. Se destacan las que recibieron menos clics que otras en una posición parecida.',
  'ui.home.searches.action': 'Abrir todas las búsquedas',
  // End of all searches

  'ui.file.drop': 'o arrastra los archivos aquí',

  'ui.gsc.title': 'Abre tus datos de Search Console',
  'ui.gsc.report': 'Tus datos de Search Console',
  'ui.gsc.lead':
    'Mira cuántas veces apareció tu sitio en Google, cuántos clics recibió y qué cambió.',
  'ui.gsc.instructions': 'Exporta tus datos de rendimiento',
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
  'ui.gsc.sample.title': 'Ejemplo de informe de Search Console',
  'ui.gsc.sample.own': 'Abrir mis archivos',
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
  'ui.chart.daily.impressions': 'Impresiones diarias',
  'ui.chart.daily.clicks': 'Clics diarios',
  'ui.chart.comparison': 'Total de {days} días frente a los {days} anteriores',
  'ui.chart.average': 'Media de 7 días',
  'ui.chart.daily.ctr': 'Porcentaje de clics diario',
  'ui.chart.daily.position': 'Posición media diaria',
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
    'Introduce solo una dirección pública. El servidor recibe la URL para descargar la página. Omite enlaces privados y claves de acceso.',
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
    'La revisión en línea envía la dirección al servidor de SearchUnveil en una pestaña nueva. Evita los enlaces privados. Usa HTML para la revisión local.',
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

  'ui.mentions.sample': 'Ejemplo',
  'ui.mentions.local': 'Los registros solo se guardan en este navegador.',
  'ui.mentions.title': 'Registro de menciones de IA',
  'ui.mentions.lead':
    'Guarda una respuesta de IA que mencione tu marca. Si incluye un enlace a tu sitio, añade la dirección de la página citada.',
  'ui.mentions.add': 'Añadir una mención',
  'ui.mentions.edit-title': 'Editar mención',
  'ui.mentions.observedOn': 'Fecha en que la viste',
  'ui.mentions.assistant': 'Asistente de IA',
  'ui.mentions.assistant.hint': 'Otro asistente',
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
    '{count, plural, one {¿Eliminar la única mención de este navegador? Si quieres conservarla, descarga antes una copia.} other {¿Eliminar las # menciones de este navegador? Si quieres conservarlas, descarga antes una copia.}}',
  'ui.mentions.storage-error':
    'Este navegador no nos permitió guardar. Puede deberse a la navegación privada o a un almacenamiento lleno. Descarga una copia para no perder nada.',

  'ui.privacy.private-input':
    'No se envió nada. Elimina datos como el correo, el teléfono, los números de identificación o las claves de acceso y vuelve a intentarlo.',
  'ui.privacy.local': 'En este dispositivo',
  'ui.privacy.online': 'Servicios en línea',
  'ui.privacy.exa': 'Privacidad de Exa',
  'ui.privacy.exa-terms': 'Condiciones de Exa',
  'ui.privacy.host-title': 'Al cargar la página',
  'ui.privacy.host':
    'Para ofrecer y proteger el sitio, el proveedor de alojamiento puede tratar tu IP, la ruta solicitada, la hora y datos del navegador. Aplica su política a las cookies de acceso y los registros técnicos.',
  'ui.privacy.sites': 'Privacidad de OpenAI',
  'ui.privacy.router': 'Privacidad de OpenRouter',
  'ui.privacy.services':
    'Los sitios externos aplican sus propias normas. Si envías contenido a otro asistente, ese servicio lo procesa.',
  'ui.privacy.scope':
    'Solo se borran los datos de SearchUnveil de este navegador. Las descargas y los registros de los proveedores no se ven afectados.',
  'ui.privacy.failed':
    'No se pudo confirmar el borrado completo. Revisa los ajustes de datos del sitio en el navegador.',
  'ui.privacy.contact': 'Contacto y aviso de privacidad',
  'ui.privacy.preview':
    'En esta vista previa privada aún no se han publicado la identidad y los datos de contacto del responsable del tratamiento. Evita incluir datos personales en las consultas en línea.',
  'ui.privacy.rights': 'Derechos y solicitudes',
  'ui.privacy.kvkk':
    'Cuando se aplica la Ley turca n.º 6698, puedes preguntar si se tratan tus datos, para qué, si el uso coincide con ese fin y quién los recibe en el país o en el extranjero. Puedes solicitar la rectificación, la supresión o destrucción cuando corresponda y la notificación a los destinatarios. Puedes oponerte a efectos adversos derivados solo del análisis automatizado y reclamar daños por tratamiento ilícito.',
  'ui.privacy.apply':
    'Primero, dirígete al responsable del tratamiento por un canal legalmente previsto. El plazo máximo de respuesta es de 30 días. No publiques datos personales en foros de ayuda.',
  'ui.privacy.rights-link': 'Derechos según la ley turca',
  'ui.privacy.complaint': 'Reclamaciones y plazos',
  'ui.privacy.usage': 'Condiciones de uso',
  'ui.privacy.responsibility':
    'Analiza solo contenido que tengas permiso para usar. Las búsquedas y las respuestas de IA pueden contener errores. Consulta la fuente original antes de decidir. El análisis no garantiza posicionamiento ni visibilidad.',
  'ui.privacy.title': 'Tus datos',
  'ui.privacy.lead': 'Descubre qué se guarda en tu dispositivo y qué se comparte.',
  'ui.privacy.lead.server':
    'La revisión de archivos es local. Las comprobaciones de URL y de IA usan el servidor.',
  'ui.privacy.address':
    'El servidor recibe la dirección y solicita al sitio la página y robots.txt. Usa solo URL públicas.',
  'ui.privacy.visibility':
    'En las comprobaciones con licencia, el servidor valida la clave, contabiliza el uso y procesa el formulario para comparar resultados. OpenRouter envía al proveedor la pregunta, el modelo y, para búsquedas web, el país seleccionado. Los datos pueden tratarse en el extranjero. La misma cuenta puede reutilizar la respuesta durante un máximo de 24 horas. El navegador conserva los últimos diez informes que elijas guardar y la clave solo si lo pides.',
  'ui.privacy.network.server':
    'Esta herramienta solo puede conectarse a su propio servidor. La búsqueda en directo se abre aparte.',
  'ui.privacy.files':
    'Los archivos de Search Console, HTML y ZIP se procesan en la memoria de esta pestaña. SearchUnveil no los sube al servidor.',
  'ui.privacy.stored':
    'El idioma elegido y las menciones guardadas se conservan en el almacenamiento local de este sitio para usarlos de nuevo hasta que tú o tu navegador los borréis.',
  'ui.privacy.network':
    'La revisión en línea envía la dirección al servidor de SearchUnveil en una pestaña nueva. La URL puede aparecer en el historial o en registros técnicos. Evita los enlaces privados.',
  'ui.privacy.tracking':
    'SearchUnveil no usa cookies publicitarias ni de analítica. Otras personas con acceso al navegador podrían ver tus registros.',
  'ui.privacy.clear': 'Borrar datos locales',
  'ui.privacy.clear.confirm':
    '¿Borrar de este navegador el idioma elegido, las menciones, las comprobaciones y la clave guardada, si existe?',
  'ui.privacy.cleared': 'Se borraron los registros locales de SearchUnveil de este navegador.',

  'ui.not-found.title': 'Página no encontrada',
  'ui.not-found.back': 'Ir al resumen',
};
