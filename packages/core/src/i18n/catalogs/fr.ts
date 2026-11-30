import type { CoreCatalog } from './en.ts';

/**
 * Français (vouvoiement). Typographie française : espace fine insécable dans les guillemets
 * « … » et avant ; ! ?, espace insécable avant les deux-points.
 */
export const fr: CoreCatalog = {
  'status.attention': 'À traiter en priorité',
  'status.review': 'À examiner',
  'status.good': 'Tout va bien',
  'status.info': 'Bon à savoir',

  'metric.clicks': 'Clics',
  'metric.impressions': 'Impressions',
  'metric.ctr': 'Taux de clics',
  'metric.position': 'Position moyenne',
  'metric.clicks.help':
    'Nombre de fois où des internautes ont cliqué pour accéder à votre site depuis la recherche Google.',
  'metric.impressions.help':
    'Nombre de fois où un lien vers votre site est apparu dans des résultats de recherche vus par quelqu’un.',
  'metric.ctr.help':
    'Sur 100 apparitions de votre site dans les résultats de recherche, le nombre de fois où quelqu’un a cliqué.',
  'metric.position.help':
    'L’endroit où votre site apparaissait généralement dans les résultats. Plus le nombre est petit, mieux c’est\u00A0: 1 est tout en haut.',

  'evidence.recent-period': 'Période récente',
  'evidence.previous-period': 'Période précédente',
  'evidence.period': '{range}',
  'evidence.change': 'Évolution',
  'evidence.first-day': 'Premier jour',
  'evidence.last-day': 'Dernier jour',
  'evidence.impressions-on': 'Impressions le {day}',
  'evidence.typical-impressions': 'Jour habituel',
  'evidence.head-breaker': 'Élément mal placé',
  'evidence.title': 'Titre de la page',
  'evidence.description': 'Description pour les résultats de recherche',
  'evidence.viewport': 'Réglage pour téléphones (viewport)',
  'evidence.canonical': 'Balise d’adresse principale (canonical)',
  'evidence.heading': 'Titre de section',
  'evidence.heading-level': 'h{level}',
  'evidence.status': 'Code de réponse du serveur',
  'evidence.final-address': 'Adresse finale',
  'evidence.redirect': 'Redirections',
  'evidence.header': 'Consigne du serveur',
  'evidence.robots-rule': 'Règle robots.txt',
  'evidence.response-time': 'Temps de réponse (secondes)',
  'table.query': 'Requête',
  'table.page': 'Page',
  'table.text': '{text}',
  'table.typical-ctr': 'Habituel pour votre site',
  'table.primary-period': 'Période principale',
  'table.comparison-period': 'Période comparée',
  'table.tag': 'Balise',
  'table.image': 'Image',
  'table.link': 'Lien',

  'ref.gsc-metrics': 'Aide Search Console\u00A0: ce que signifient impressions, position et clics',
  'ref.gsc-performance': 'Aide Search Console\u00A0: rapport sur les performances',
  'ref.title-links': 'Google Search Central\u00A0: influencer les liens de titre',
  'ref.snippets': 'Google Search Central\u00A0: extraits et balises meta description',
  'ref.robots-meta': 'Google Search Central\u00A0: balise meta robots',
  'ref.canonical': 'Google Search Central\u00A0: URL canoniques',
  'ref.hreflang': 'Google Search Central\u00A0: versions localisées des pages',
  'ref.structured-data': 'Google Search Central\u00A0: introduction aux données structurées',
  'ref.rich-results-test': 'Test des résultats enrichis de Google',
  'ref.images': 'Google Search Central\u00A0: bonnes pratiques pour les images',
  'ref.valid-metadata': 'Google Search Central\u00A0: utiliser des métadonnées de page valides',
  'ref.crawlable-links': 'Google Search Central\u00A0: rendre les liens explorables',
  'ref.wcag-language': 'WCAG 2.2\u00A0: Langue de la page (3.1.1)',
  'ref.wcag-non-text': 'WCAG 2.2\u00A0: Contenu non textuel (1.1.1)',
  'ref.wcag-resize': 'WCAG 2.2\u00A0: Redimensionnement du texte (1.4.4)',
  'ref.wcag-link-purpose': 'WCAG 2.2\u00A0: Fonction du lien (2.4.4)',
  'ref.wcag-structure': 'WCAG 2.2\u00A0: Information et relations (1.3.1)',
  'ref.viewport': 'MDN\u00A0: la balise meta viewport',
  'ref.open-graph': 'Le protocole Open Graph',
  'ref.robots-txt': 'Google Search Central\u00A0: présentation du fichier robots.txt',
  'ref.http-status': 'Google Search Central\u00A0: codes d’état HTTP et erreurs réseau',
  'ref.https': 'web.dev\u00A0: pourquoi HTTPS est important',

  'gsc.headline.method':
    'Nous avons comparé {current} avec {previous}, en associant chaque jour au même jour de la semaine.',
  'gsc.headline.up-up': 'Davantage de personnes ont trouvé vos pages et les ont visitées.',
  'gsc.headline.up-flat':
    'Davantage de personnes ont cliqué, alors que vos pages sont apparues à peu près aussi souvent.',
  'gsc.headline.up-down': 'Les clics ont augmenté alors que vos pages sont apparues moins souvent.',
  'gsc.headline.flat-up':
    'Vos pages sont apparues plus souvent dans la recherche, mais les clics sont restés à peu près stables.',
  'gsc.headline.flat-flat':
    'Vos pages sont apparues à peu près aussi souvent qu’avant, et ont reçu à peu près autant de clics.',
  'gsc.headline.flat-down':
    'Vos pages sont apparues moins souvent, mais les clics sont restés à peu près stables.',
  'gsc.headline.down-up':
    'Vos pages sont apparues plus souvent, mais moins de personnes ont cliqué.',
  'gsc.headline.down-flat':
    'Moins de personnes ont cliqué, alors que vos pages sont apparues à peu près aussi souvent.',
  'gsc.headline.down-down': 'Vos pages sont apparues moins souvent et ont reçu moins de clics.',
  'gsc.headline.impressions-up':
    'Vos pages sont apparues plus souvent dans la recherche. Il y a encore trop peu de clics pour les comparer.',
  'gsc.headline.impressions-flat':
    'Vos pages sont apparues à peu près aussi souvent qu’avant. Il y a encore trop peu de clics pour les comparer.',
  'gsc.headline.impressions-down':
    'Vos pages sont apparues moins souvent dans la recherche. Il y a encore trop peu de clics pour les comparer.',
  'gsc.headline.insufficient':
    'Il n’y a pas encore assez de données de recherche pour comparer des périodes de façon fiable.',

  'gsc.check.growth-drivers':
    'Repérez les pages et les recherches (requêtes) à l’origine de la croissance, et gardez ces pages exactes et à jour.',
  'gsc.check.queries-gained':
    'Comparez les recherches (requêtes) des deux périodes\u00A0: lesquelles ont fait apparaître vos pages plus souvent, et correspondent-elles à ce que proposent vos pages\u202F?',
  'gsc.check.titles':
    'Relisez les titres et les descriptions des pages concernées. C’est ce que les gens lisent avant de décider de cliquer.',
  'gsc.check.position-shift':
    'Regardez la position moyenne. Quand vos pages commencent à apparaître dans de nouvelles recherches, elles se placent souvent bas dans les résultats, là où peu de gens cliquent. Si ce nombre a augmenté, de 8 à 12 par exemple, c’est sans doute pour cela que vos pages sont apparues plus souvent sans recevoir plus de clics.',
  'gsc.check.lost-visibility':
    'Repérez les pages et les recherches (requêtes) qui ont perdu des impressions. Vérifiez que ces pages s’ouvrent toujours, et que rien ne demande aux moteurs de recherche de les écarter.',
  'gsc.check.site-changes':
    'Pensez aux modifications récentes du site, comme une refonte, des pages déplacées ou supprimées, ou de nouvelles règles dans votre fichier robots.txt.',
  'gsc.check.seasonality':
    'Comparez avec les mêmes semaines de l’année précédente. L’intérêt pour de nombreux sujets varie selon les saisons.',
  'gsc.check.serp-features':
    'Recherchez vous-même vos principales requêtes. Les annonces, les vidéos ou les réponses générées par l’IA sur la page de résultats peuvent capter des clics.',
  'gsc.check.opportunities':
    'Consultez ci-dessous les opportunités de requêtes et de pages susceptibles d’obtenir davantage de clics.',
  'gsc.check.export-longer':
    'Exportez une période plus longue depuis la Search Console, idéalement les 3 derniers mois, pour une vue plus claire.',
  'gsc.check.focused-page':
    'Assurez-vous qu’une seule page, claire et à jour, réponde à chaque requête, et créez des liens vers elle depuis les pages liées.',
  'gsc.check.search-intent':
    'Recherchez les requêtes pour lesquelles ces pages apparaissent, et vérifiez qu’elles répondent à ce que les gens veulent.',

  'gsc.change.clicks.up': 'Les clics ont augmenté de {change}, pour atteindre {current}.',
  'gsc.change.clicks.down': 'Les clics ont baissé de {change}, pour s’établir à {current}.',
  'gsc.change.clicks.flat': 'Les clics sont restés à peu près stables, à {current}.',
  'gsc.change.clicks.started': 'Les clics sont passés de zéro à {current}.',
  'gsc.change.impressions.up':
    'Les impressions ont augmenté de {change}, pour atteindre {current}.',
  'gsc.change.impressions.down':
    'Les impressions ont baissé de {change}, pour s’établir à {current}.',
  'gsc.change.impressions.flat': 'Les impressions sont restées à peu près stables, à {current}.',
  'gsc.change.impressions.started': 'Les impressions sont passées de zéro à {current}.',
  'gsc.change.ctr.up': 'Le taux de clics est passé de {previous} à {current}.',
  'gsc.change.ctr.down': 'Le taux de clics a baissé de {previous} à {current}.',
  'gsc.change.ctr.flat': 'Le taux de clics est resté à peu près stable, à {current}.',
  'gsc.change.position.better': 'La position moyenne s’est améliorée, de {previous} à {current}.',
  'gsc.change.position.worse': 'La position moyenne a reculé, de {previous} à {current}.',
  'gsc.change.position.flat': 'La position moyenne est restée à peu près stable, à {current}.',
  'gsc.daybyday.higher':
    'La valeur a été plus élevée {count} jours sur {days} que le même jour de la semaine de la période précédente.',
  'gsc.daybyday.lower':
    'La valeur a été plus basse {count} jours sur {days} que le même jour de la semaine de la période précédente.',
  'gsc.daybyday.uneven':
    'Au jour le jour, l’évolution a été irrégulière ({higher} jours en hausse, {lower} jours en baisse)\u202F; quelques jours pourraient donc en expliquer l’essentiel.',

  'gsc.limit.weekday-matching':
    'Chaque période couvre des semaines entières, pour que les écarts entre semaine et week-end ne faussent pas la comparaison.',
  'gsc.limit.ctr-features':
    'Le taux de clics dépend aussi de ce qu’affiche la page de résultats, comme des annonces, des vidéos ou des réponses générées par l’IA.',
  'gsc.limit.position-mix':
    'La position moyenne change aussi quand la combinaison des recherches change, pas seulement quand les classements évoluent.',
  'gsc.limit.position-average':
    'La position moyenne résume de nombreuses recherches. Dans une recherche donnée, une page peut apparaître plus haut ou plus bas.',

  'gsc.opportunity.low-ctr.query':
    '{count, plural, one {# requête obtient} other {# requêtes obtiennent}} moins de clics que des résultats similaires',
  'gsc.opportunity.low-ctr.page':
    '{count, plural, one {# page obtient} other {# pages obtiennent}} moins de clics que des résultats similaires',
  'gsc.opportunity.low-ctr.summary':
    'Elles apparaissent parmi les dix premiers résultats, mais leur taux de clics n’atteint même pas {share} de celui de vos autres résultats à une position similaire.',
  'gsc.opportunity.near-top.query':
    '{count, plural, one {# requête se classe} other {# requêtes se classent}} juste après les dix premiers résultats',
  'gsc.opportunity.near-top.page':
    '{count, plural, one {# page se classe} other {# pages se classent}} juste après les dix premiers résultats',
  'gsc.opportunity.near-top.summary':
    'Leur position moyenne se situe entre {from} et {to}, et elles sont souvent recherchées. Améliorer la page qui y répond pourrait la faire entrer dans les dix premiers résultats, là où se font la plupart des clics.',
  'gsc.opportunity.zero-click-pages':
    '{count, plural, one {# page est vue mais jamais cliquée} other {# pages sont vues mais jamais cliquées}}',
  'gsc.opportunity.zero-click-pages.summary':
    'Chacune est apparue au moins {min} fois dans les résultats de recherche sans le moindre clic.',
  'gsc.movers.gains': '{kind, select, page {Pages} other {Requêtes}} ayant le plus gagné en clics',
  'gsc.movers.losses': '{kind, select, page {Pages} other {Requêtes}} ayant le plus perdu en clics',

  'gsc.note.no-dates':
    'Cette exportation ne contient pas de données quotidiennes\u202F; les tendances ne peuvent donc pas être affichées.',
  'gsc.note.short-range':
    'Cette exportation couvre {days, plural, one {# jour} other {# jours}}\u00A0: trop peu pour comparer deux périodes.',
  'gsc.note.missing-days':
    '{count, plural, one {# jour n’a pas de données} other {# jours n’ont pas de données}}',
  'gsc.note.missing-days.summary':
    'Les jours sans ligne n’avaient généralement aucune impression. Nous les avons comptés comme zéro.',
  'gsc.note.incomplete-days':
    '{count, plural, one {Le dernier jour semble incomplet} other {Les # derniers jours semblent incomplets}}',
  'gsc.note.incomplete-days.summary':
    'La Search Console traite peut-être encore les données récentes. Nous avons exclu {count, plural, one {ce jour} other {ces jours}} de la comparaison.',
  'gsc.note.anonymized-queries': 'Le tableau Requêtes couvre {share} de l’ensemble des clics',
  'gsc.note.anonymized-queries.summary':
    'La Search Console ne liste pas les requêtes rares, afin de protéger la vie privée des internautes, et exporte au maximum {limit} lignes. Les totaux du tableau Requêtes sont donc inférieurs à ceux du graphique.',
  'gsc.note.row-limit':
    '{kind, select, query {Le tableau Requêtes} page {Le tableau Pages} country {Le tableau Pays} other {Un tableau}} a atteint {limit} lignes',
  'gsc.note.row-limit.summary':
    'C’est la limite d’exportation de la Search Console\u202F; des {kind, select, query {requêtes} page {pages} country {pays} other {lignes}} moins fréquentes peuvent donc manquer.',
  'gsc.note.partial-totals':
    'Les totaux proviennent du tableau {kind, select, query {Requêtes} page {Pages} country {Pays} device {Appareils} other {exporté}}',
  'gsc.note.partial-totals.summary':
    '{kind, select, query {Les requêtes rares sont masquées par souci de confidentialité\u202F; ces totaux sont donc inférieurs aux totaux réels de votre site.} page {Quand plusieurs de vos pages apparaissent dans la même recherche, chacune compte\u202F; ces totaux peuvent donc différer de ceux de votre site.} other {Ils peuvent différer des totaux de votre site. Ajoutez le tableau des dates pour obtenir des totaux complets.}}',
  'gsc.note.comparison-export':
    'Cette exportation compare «\u202F{primary}\u202F» avec «\u202F{comparison}\u202F».',
  'gsc.note.comparison-export.unlabeled': 'Cette exportation compare deux périodes.',
  'gsc.note.filters': 'Paramètres de l’exportation',

  'page.limit.source':
    'Nous avons analysé le code de page que vous nous avez donné. Le texte qu’un programme (JavaScript) ajoute après l’ouverture de la page n’en fait pas partie.',
  'page.limit.scope':
    'Les réglages de votre serveur, votre fichier robots.txt, la vitesse et les liens venant d’autres sites comptent aussi pour les moteurs de recherche. Ils ne font pas partie de cette analyse.',
  'page.limit.width':
    'Les résultats de recherche mesurent la longueur en pixels, pas en caractères\u00A0: c’est donc une estimation.',
  'page.head.ok': 'Les balises importantes sont toutes à leur place, au début du code de la page',
  'page.head.broken':
    '{count, plural, one {# balise importante est} other {# balises importantes sont}} dans la mauvaise partie du code de la page',
  'page.head.broken.summary':
    'Le début du code de la page, la section <head>, contient les balises destinées aux moteurs de recherche. Un élément de la page visible y apparaît avant {count, plural, one {cette balise} other {ces balises}}\u00A0: les navigateurs ferment donc le <head> trop tôt, et les moteurs de recherche {count, plural, one {l’ignorent} other {les ignorent}}.',
  'page.head.noscript':
    '{count, plural, one {# balise risque d’être ignorée} other {# balises risquent d’être ignorées}} à cause d’un bloc noscript',
  'page.head.noscript.summary':
    'Un bloc noscript (du contenu pour les navigateurs qui n’exécutent pas de programmes) contient une image ou un élément semblable dans la section <head>. Les outils qui n’exécutent pas JavaScript arrêtent d’y lire le <head>. Les navigateurs ordinaires ne sont pas concernés.',
  'page.check.head':
    'Descendez l’élément mal placé dans la page visible (le <body>), ou remontez ces balises au-dessus de lui.',
  'page.check.noscript':
    'Déplacez le bloc noscript à la fin de la section <head>, après les balises importantes.',
  'page.robots.noindex':
    'La page demande aux moteurs de recherche de ne pas l’afficher dans les résultats',
  'page.robots.noindex.summary':
    'Les pages portant une balise noindex n’apparaissent jamais dans les résultats de recherche. C’est voulu pour les pages privées ou en double, et une erreur coûteuse partout ailleurs.',
  'page.check.robots':
    'Si cette page doit apparaître dans les recherches, retirez noindex de la balise robots dans sa section <head>, ou désactivez «\u202Fmasquer aux moteurs de recherche\u202F» dans les réglages de votre site.',
  'page.robots.nofollow': 'La page demande aux moteurs de recherche de ne pas suivre ses liens',
  'page.robots.nofollow.summary':
    'Les moteurs de recherche n’utiliseront pas les liens de cette page pour trouver vos autres pages.',
  'page.robots.limited': 'La page limite la façon dont les moteurs de recherche peuvent l’afficher',
  'page.robots.limited.summary':
    'Des règles comme nosnippet ou max-snippet changent la part de la page qui apparaît dans les résultats de recherche.',
  'page.robots.indexable': 'Rien dans le code de la page ne la cache aux moteurs de recherche',
  'page.robots.indexable.summary':
    'Nous n’avons trouvé aucune balise noindex. Une telle consigne peut aussi venir des réglages de votre serveur ou de votre fichier robots.txt, que le code de la page ne montre pas.',
  'page.title.why':
    'Le titre est le lien bleu sur lequel on clique dans les résultats de recherche, et le nom de la page dans l’onglet du navigateur.',
  'page.check.title':
    'Écrivez un titre court qui dit ce que propose la page, avec les mots les plus importants en premier. Donnez à chaque page son propre titre.',
  'page.title.missing': 'La page n’a pas de titre',
  'page.title.empty': 'Le titre de la page est vide',
  'page.title.multiple': 'La page a {count} titres',
  'page.title.multiple.summary':
    'Les navigateurs prennent le premier, et les moteurs de recherche peuvent choisir l’un ou l’autre. Gardez-en un seul.',
  'page.title.short': 'Le titre est très court',
  'page.title.short.summary':
    'Un titre comme «\u202FAccueil\u202F» ne dit pas aux gens ce que propose la page.',
  'page.title.long': 'Le titre risque d’être coupé dans les résultats de recherche',
  'page.title.long.summary':
    'Il fait environ {length} caractères. Les résultats de recherche en affichent généralement environ {fit} avant de le couper.',
  'page.title.ok': 'Le titre est présent et d’une longueur raisonnable',
  'page.description.why':
    'C’est le court texte sous le lien bleu dans les résultats de recherche. Il est facultatif et Google écrit souvent le sien, mais un bon texte aide les gens à choisir votre page.',
  'page.check.description':
    'Écrivez une ou deux phrases qui disent à quelqu’un, dans les résultats de recherche, pourquoi votre page vaut un clic.',
  'page.description.missing':
    'La page n’a pas de description pour les résultats de recherche (méta-description)',
  'page.description.empty': 'La description pour les résultats de recherche est vide',
  'page.description.multiple': 'La page a {count} descriptions pour les résultats de recherche',
  'page.description.multiple.summary':
    'Gardez-en une seule, pour qu’il soit clair laquelle utiliser.',
  'page.description.long': 'La description risque d’être coupée dans les résultats de recherche',
  'page.description.long.summary':
    'Elle fait environ {length} caractères. Sous le lien, il en tient généralement environ {fit}.',
  'page.description.ok': 'La page a une description pour les résultats de recherche',
  'page.lang.missing': 'La page n’indique pas dans quelle langue elle est',
  'page.lang.invalid': 'Le code de langue {value} n’est pas valide',
  'page.lang.why':
    'Les lecteurs d’écran s’en servent pour lire le texte à voix haute avec la bonne prononciation, et les navigateurs pour proposer une traduction.',
  'page.check.lang':
    'Ajoutez la langue à la première balise du code de la page, par exemple <html lang="fr"> pour le français ou <html lang="en"> pour l’anglais.',
  'page.lang.ok': 'La page indique sa langue\u00A0: {value}',
  'page.viewport.missing': 'La page n’est pas adaptée aux téléphones',
  'page.viewport.why':
    'Sans le réglage pour téléphones (la balise viewport), les téléphones affichent la page dézoomée, comme une minuscule page d’ordinateur. Google regarde surtout la version téléphone des pages.',
  'page.check.viewport':
    'Ajoutez cette ligne dans la section <head>, au début du code de la page\u00A0: <meta name="viewport" content="width=device-width, initial-scale=1">',
  'page.viewport.zoom-blocked': 'La page empêche les visiteurs de zoomer',
  'page.viewport.zoom-blocked.summary':
    'Les personnes malvoyantes zooment pour lire, et cette page les en empêche.',
  'page.check.zoom':
    'Dans le réglage pour téléphones (la balise viewport), retirez user-scalable=no et toute valeur maximum-scale inférieure à 2.',
  'page.viewport.ok': 'La page est adaptée aux téléphones',
  'page.canonical.missing': 'La page n’a pas de balise d’adresse principale (canonical)',
  'page.canonical.missing.summary':
    'C’est normal pour la plupart des pages. Si la même page s’ouvre à plusieurs adresses, cette balise indique aux moteurs de recherche laquelle est la bonne.',
  'page.canonical.multiple':
    'La page a {count} balises d’adresse principale (canonical) qui se contredisent',
  'page.canonical.multiple.summary':
    'Quand ces balises pointent vers des adresses différentes, les moteurs de recherche peuvent toutes les ignorer.',
  'page.canonical.invalid':
    'La balise d’adresse principale (canonical) contient {href}, qui n’est pas une adresse valide',
  'page.canonical.relative':
    'La balise d’adresse principale (canonical) contient une adresse incomplète',
  'page.canonical.relative.summary':
    'Une adresse incomplète fonctionne, mais une adresse complète commençant par https:// évite les erreurs, et Google la recommande.',
  'page.canonical.other-site':
    'La balise d’adresse principale (canonical) pointe vers un autre site\u00A0: {host}',
  'page.canonical.other-site.summary':
    'Les moteurs de recherche peuvent afficher la page de ce site à la place de la vôtre. Ce n’est voulu que si cette page en est une copie.',
  'page.canonical.other-page':
    'La balise d’adresse principale (canonical) pointe vers une autre page',
  'page.canonical.other-page.summary':
    'Les moteurs de recherche peuvent traiter cette page comme une copie et afficher l’autre à sa place.',
  'page.canonical.self': 'La balise d’adresse principale (canonical) pointe vers cette page',
  'page.canonical.present': 'La page a une balise d’adresse principale (canonical)',
  'page.h1.missing': 'La page n’a pas de titre principal (h1)',
  'page.h1.why':
    'Le titre principal dit à chaque visiteur, y compris aux personnes qui utilisent un lecteur d’écran, de quoi parle la page.',
  'page.h1.multiple': 'La page a {count} titres principaux (h1)',
  'page.h1.multiple.summary':
    'C’est permis, mais un seul titre principal rend généralement la page plus claire.',
  'page.headings.skipped': 'Les titres sautent un niveau\u00A0: de h{from} à h{to}',
  'page.headings.skipped.summary':
    'Beaucoup de personnes utilisant un lecteur d’écran parcourent une page par ses titres, comme une table des matières. Un niveau sauté donne l’impression qu’il manque quelque chose.',
  'page.headings.empty':
    '{count, plural, one {# titre de section est vide} other {# titres de section sont vides}}',
  'page.headings.empty.summary':
    'Les lecteurs d’écran annoncent ces titres, mais ils ne disent rien.',
  'page.headings.ok':
    '{count, plural, one {Le titre de section forme} other {Les # titres de section forment}} un plan clair',
  'page.images.missing-alt':
    '{count, plural, one {# image n’a pas} other {# images n’ont pas}} de description (texte alternatif)',
  'page.images.missing-alt.summary':
    'Les personnes qui ne voient pas les images, et les moteurs de recherche, ne savent pas ce qu’elles montrent.',
  'page.check.alt':
    'Décrivez chaque image en quelques mots dans son texte alternatif. Laissez-le vide pour les images purement décoratives.',
  'page.images.ok':
    '{count, plural, one {L’image a} other {Les # images ont}} une description (texte alternatif)',
  'page.links.unnamed': '{count, plural, one {# lien n’a pas} other {# liens n’ont pas}} de texte',
  'page.links.unnamed.summary': 'Les lecteurs d’écran annoncent ces liens sans dire où ils mènent.',
  'page.check.link-names':
    'Donnez à chaque lien quelques mots visibles. Si un lien n’est qu’une icône, donnez-lui un nom caché (aria-label).',
  'page.links.javascript':
    '{count, plural, one {# lien lance} other {# liens lancent}} un programme au lieu de pointer vers une adresse',
  'page.links.javascript.summary':
    'Les moteurs de recherche ne peuvent pas suivre ces liens\u00A0: ils risquent de ne pas trouver les pages vers lesquelles ils mènent.',
  'page.check.links-javascript':
    'Mettez une vraie adresse dans chacun de ces liens, par exemple href="/contact".',
  'page.links.summary':
    '{total, plural, =0 {La page ne contient aucun lien} one {La page renvoie vers # adresse\u00A0: {internal} sur ce site et {external} ailleurs} other {La page renvoie vers # adresses\u00A0: {internal} sur ce site et {external} ailleurs}}',
  'page.links.nofollow':
    '{count, plural, one {# lien est marqué} other {# liens sont marqués}} nofollow\u00A0: on demande aux moteurs de recherche de ne pas {count, plural, one {le} other {les}} suivre.',
  'page.structured-data.invalid':
    '{count, plural, one {# bloc de données structurées est illisible} other {# blocs de données structurées sont illisibles}}',
  'page.structured-data.invalid.summary':
    'Les données structurées sont un code qui décrit votre page aux moteurs de recherche, et ils l’ignorent s’il contient des erreurs. Le test des résultats enrichis de Google montre les erreurs.',
  'page.structured-data.found': 'La page contient des données structurées\u00A0: {types}',
  'page.structured-data.untyped':
    'La page contient des données structurées qui ne disent pas ce qu’elles décrivent',
  'page.structured-data.found.summary':
    'Nous avons vérifié qu’elles sont lisibles. Le test des résultats enrichis de Google montre si elles peuvent ajouter des extras à votre résultat, comme des étoiles ou des prix.',
  'page.hreflang.invalid':
    'Certaines balises de langue (hreflang) utilisent des codes non valides\u00A0: {values}',
  'page.hreflang.invalid.summary':
    'Les moteurs de recherche ignorent les balises de langue dont ils ne connaissent pas le code. Le code du Royaume-Uni est GB, pas UK.',
  'page.hreflang.no-self': 'Les balises de langue (hreflang) ne contiennent pas cette page',
  'page.hreflang.no-self.summary':
    'Chaque version linguistique doit se lister elle-même en plus des autres.',
  'page.hreflang.ok':
    'La page liste {count, plural, one {# version linguistique} other {# versions linguistiques}}',
  'page.hreflang.limit':
    'Nous ne pouvons vérifier que cette page. Chaque page qu’elle liste doit lister cette page en retour, sinon les moteurs de recherche ignorent les balises.',
  'page.charset.missing': 'La page n’indique pas comment ses lettres sont codées',
  'page.charset.missing.summary':
    'Si votre serveur ne l’indique pas, les navigateurs peuvent se tromper et afficher des lettres comme é ou ç sous forme de symboles bizarres.',
  'page.check.charset':
    'Ajoutez <meta charset="utf-8"> en première ligne de la section <head>, au début du code de la page.',
  'page.charset.legacy': 'La page utilise pour ses lettres l’ancien codage {value}',
  'page.charset.legacy.summary':
    'UTF-8 est la norme du web\u00A0: il couvre les lettres de toutes les langues.',
  'page.charset.ok': 'La page utilise UTF-8\u00A0: ses lettres s’affichent correctement',
  'page.social.missing':
    'Les liens partagés risquent de sembler incomplets\u00A0: il manque {tags}',
  'page.social.missing.summary':
    'WhatsApp, les réseaux sociaux et les messageries construisent les aperçus de liens à partir de ces balises (Open Graph)\u00A0: un titre, un court texte et une image. Elles n’influencent pas votre position dans les résultats de recherche.',
  'page.social.ok': 'La page a des balises d’aperçu de lien',
  'page.limit.fetched':
    'Nous avons analysé le code de page que votre serveur a envoyé pour cette adresse. Le texte qu’un programme (JavaScript) ajoute après l’ouverture de la page n’en fait pas partie.',
  'page.limit.scope.fetched':
    'La vitesse de chargement et les liens depuis d’autres sites comptent aussi pour la recherche. Ils ne font pas partie de cet examen.',

  'http.status': 'Le serveur a répondu avec le code {status} au lieu de la page',
  'http.status.summary':
    'Les moteurs de recherche n’affichent que les pages qui s’ouvrent normalement (code 200). Les codes d’erreur, comme 404 «\u202Fintrouvable\u202F», et les redirections écartent cette adresse des résultats.',
  'http.check.status':
    'Ouvrez l’adresse dans votre navigateur. Si la page n’apparaît pas, vérifiez les réglages de votre site pour cette adresse, ou demandez à votre hébergeur.',
  'http.https': 'La page n’est pas en connexion sécurisée (HTTPS)',
  'http.https.summary':
    'Les navigateurs affichent «\u202FNon sécurisé\u202F» à côté des pages sans HTTPS, et les moteurs de recherche préfèrent la version sécurisée d’une page.',
  'http.check.https':
    'Activez un certificat SSL dans l’espace client de votre hébergeur (souvent gratuit), et faites en sorte que chaque adresse http:// ouvre automatiquement sa version https://.',
  'http.x-robots-tag':
    'Le serveur demande aux moteurs de recherche de ne pas afficher la page dans les résultats',
  'http.x-robots-tag.summary':
    'Votre serveur envoie cette consigne avec la page dans un en-tête caché (X-Robots-Tag)\u00A0: elle n’apparaît donc pas dans le code de la page et passe facilement inaperçue.',
  'http.check.x-robots-tag':
    'Si cette page doit apparaître dans les recherches, retirez noindex du réglage X-Robots-Tag dans les paramètres de votre serveur, de votre hébergement ou de votre CDN, ou demandez-le à la personne qui les gère.',
  'http.robots-txt': 'Votre fichier robots.txt empêche les moteurs de recherche de lire cette page',
  'http.robots-txt.summary':
    'robots.txt est le fichier qui indique aux moteurs de recherche les pages qu’ils peuvent visiter. Google ne lit pas les pages qu’il bloque\u00A0: il ne peut donc pas voir le contenu de celle-ci.',
  'http.check.robots-txt':
    'Si cette page doit apparaître dans les recherches, supprimez la règle de robots.txt, ou modifiez-la pour qu’elle ne bloque que ce que vous voulez cacher.',
  'http.robots-txt.unreadable': 'Nous n’avons pas pu ouvrir le fichier robots.txt de votre site',
  'http.robots-txt.unreadable.summary':
    'Quand robots.txt affiche une erreur serveur, Google arrête de lire tout votre site jusqu’à pouvoir rouvrir le fichier. Vérifiez qu’il s’ouvre.',
  'http.redirects':
    'L’adresse renvoie les visiteurs ailleurs {count, plural, one {une fois} other {# fois}} avant d’ouvrir la page',
  'http.redirects.summary':
    'Chaque redirection est une étape de plus qui ralentit la page pour les visiteurs et les moteurs de recherche. Faites vos liens directement vers l’adresse finale.',
  'http.ok': 'Le serveur livre la page sans problème',
  'http.ok.summary':
    'Elle s’ouvre normalement en connexion sécurisée (HTTPS), et ni votre fichier robots.txt ni les réglages de votre serveur n’éloignent les moteurs de recherche.',

  'analyst.do.status': 'Faites en sorte que cette adresse ouvre la page',
  'analyst.do.status.how':
    'Quand nous avons ouvert cette adresse, le serveur a répondu avec le code {status} au lieu de la page.\n1. Si la page a déménagé, renvoyez l’ancienne adresse vers la nouvelle avec une redirection permanente (301).\n2. Si la page a été supprimée par erreur, remettez-la en ligne.\n3. Si le serveur affiche une erreur, demandez à votre hébergeur de la vérifier.',
  'analyst.do.https': 'Passez le site en connexion sécurisée (HTTPS)',
  'analyst.do.https.how':
    '1. Activez un certificat SSL dans l’espace client de votre hébergeur. Beaucoup en offrent un gratuitement (Let’s Encrypt).\n2. Faites en sorte que chaque adresse http:// ouvre automatiquement sa version https:// (redirection 301).\n3. Utilisez l’adresse sécurisée dans votre plan du site et dans la balise d’adresse principale de la page (canonical)\u00A0: {url}',
  'analyst.do.header-noindex': 'Empêchez le serveur de cacher la page aux moteurs de recherche',
  'analyst.do.header-noindex.how':
    'La consigne envoyée par votre serveur est\u00A0: {header}.\n1. Trouvez-la dans les paramètres de votre serveur, de votre hébergement ou de votre CDN (un service comme Cloudflare), ou demandez-la à la personne qui les gère.\n2. Retirez-en le mot noindex.\n3. Analysez de nouveau la page ici pour vérifier.',
  'analyst.do.robots-txt': 'Laissez les moteurs de recherche lire cette page',
  'analyst.do.robots-txt.how':
    'La règle {rule} de votre fichier robots.txt bloque {path}.\n1. Ouvrez le fichier robots.txt à la racine de votre site, ou le réglage correspondant dans les options SEO de votre site.\n2. Supprimez cette ligne, ou modifiez-la pour qu’elle ne bloque que les pages que vous voulez vraiment cacher.',
  'analyst.do.robots-txt-error': 'Faites en sorte que votre fichier robots.txt s’ouvre sans erreur',
  'analyst.do.robots-txt-error.how':
    'Ouvrez {url} dans votre navigateur.\n1. Il doit s’ouvrir vite et afficher une courte liste de règles.\n2. Si vous n’avez besoin d’aucune règle, une page «\u202Fintrouvable\u202F» (404) convient aussi.\n3. Il ne doit jamais afficher d’erreur serveur. Si c’est le cas, demandez à votre hébergeur de la corriger.',
  'analyst.do.redirects': 'Faites vos liens directement vers l’adresse finale',
  'analyst.do.redirects.how':
    '1. Dans vos menus, vos liens, votre plan du site et la balise d’adresse principale de la page (canonical), utilisez l’adresse finale\u00A0: {url}\n2. Faites aller chaque ancienne adresse directement vers elle, en une seule étape.',
  'analyst.do.noindex': 'Laissez les moteurs de recherche afficher la page',
  'analyst.do.noindex.how':
    '1. Trouvez la balise robots dans la section `<head>`, au début du code de la page, ou l’option «\u202Fmasquer aux moteurs de recherche\u202F» dans les réglages de votre site.\n2. Remplacez la balise par {snippet}, ou désactivez l’option.',
  'analyst.do.nofollow':
    'Décidez si les moteurs de recherche doivent suivre les liens de cette page',
  'analyst.do.nofollow.how':
    'Si vous voulez que les moteurs de recherche suivent les liens de cette page, retirez nofollow de la balise robots dans la section `<head>`, au début du code de la page.',
  'analyst.do.head': 'Remettez les balises importantes au début du code de la page',
  'analyst.do.head.how':
    '1. Trouvez l’élément cité plus bas comme preuve.\n2. Sortez-le du `<head>` et placez-le dans la page visible (le `<body>`), sous les balises title, meta et link.',
  'analyst.do.title-missing': 'Donnez un titre à la page',
  'analyst.do.title-missing.how':
    '1. Ajoutez cette ligne dans la section `<head>`, au début du code de la page, ou saisissez-la dans le champ «\u202Ftitre\u202F» des réglages de votre site\u00A0: {snippet}\n2. {suggested, select, yes {Changez les mots pour qu’ils vous ressemblent.} other {À la place de …, écrivez ce que propose la page, en 60 caractères environ au maximum.}}',
  'analyst.do.title': 'Réécrivez le titre de la page',
  'analyst.do.title.how':
    '1. Commencez par ce que propose la page, et mettez votre marque à la fin.\n2. Restez sous environ 60 caractères, sinon il est coupé dans les résultats de recherche.{suggested, select, yes {\nPar exemple\u00A0: {snippet}} other {}}',
  'analyst.do.description': 'Écrivez une courte description pour les résultats de recherche',
  'analyst.do.description.how':
    '1. Ajoutez cette ligne dans la section `<head>`, au début du code de la page, ou saisissez-la dans le champ «\u202Fdescription\u202F» des réglages de votre site\u00A0: {snippet}\n2. {suggested, select, yes {Changez les mots pour qu’ils vous ressemblent.} other {À la place de …, écrivez une ou deux phrases qui disent pourquoi la page vaut le clic.}}',
  'analyst.do.lang': 'Indiquez aux navigateurs la langue de la page',
  'analyst.do.lang.how':
    'Faites de {snippet} la première balise du code de la page. Dans beaucoup d’outils de création de site, c’est le réglage «\u202Flangue du site\u202F».',
  'analyst.do.language-mismatch': 'Indiquez la langue dans laquelle le texte est vraiment écrit',
  'analyst.do.language-mismatch.how':
    'La page dit être en {declaredLanguage}, mais son texte est en {detectedLanguage}. Remplacez la première balise du code de la page par {snippet}.',
  'analyst.do.viewport': 'Adaptez la page aux écrans de téléphone',
  'analyst.do.viewport.how':
    '1. Dans la section `<head>`, au début du code de la page, trouvez la ligne qui commence par `<meta name="viewport"`. S’il n’y en a pas, ajoutez celle-ci\u00A0: {snippet}\n2. Si cette ligne contient user-scalable=no ou une valeur maximum-scale inférieure à 2, retirez cette partie pour que les visiteurs puissent zoomer.',
  'analyst.do.zoom': 'Laissez les visiteurs zoomer',
  'analyst.do.canonical': 'Corrigez la balise d’adresse principale (canonical)',
  'analyst.do.canonical.how':
    'Quand une page s’ouvre à plusieurs adresses, cette balise indique aux moteurs de recherche laquelle est la bonne.\n1. Gardez une seule balise de ce type dans la section `<head>`, au début du code de la page.\n2. Mettez-y l’adresse complète que vous voulez montrer dans les résultats de recherche\u00A0: {snippet}',
  'analyst.do.h1': 'Donnez à la page un seul titre principal',
  'analyst.do.h1.how':
    'Le titre principal est le grand titre en haut de la page\u202F; dans le code, il s’appelle h1.\nAjoutez-en un en haut qui dit ce que propose la page, par exemple {snippet}.',
  'analyst.do.generic-heading': 'Faites dire au titre principal ce que propose la page',
  'analyst.do.generic-heading.how':
    '«\u202F{heading}\u202F» pourrait être le titre de n’importe quel site. Écrivez plutôt le sujet de cette page, par exemple {snippet}.',
  'analyst.do.heading-order': 'Mettez les titres dans l’ordre',
  'analyst.do.heading-order.how':
    'Les titres fonctionnent comme une table des matières\u00A0: d’abord le titre principal (h1), puis les titres de section (h2), puis les sous-titres dans une section (h3).\nDonnez à chaque section un h2 et à chaque partie de section un h3, sans sauter de niveau.',
  'analyst.do.heading-empty': 'Remplissez ou supprimez les titres vides',
  'analyst.do.heading-empty.how':
    'Écrivez quelques mots dans chaque titre vide, ou supprimez-le s’il ne sert qu’à faire de l’espace.',
  'analyst.do.alt': 'Décrivez les images importantes',
  'analyst.do.alt.how':
    '{count, plural, one {# image a besoin} other {# images ont besoin}} d’une description (texte alternatif).\n1. Pour chaque image, écrivez quelques mots sur ce qu’elle montre, par exemple «\u202Fchaussures de course rouges, vue de profil\u202F».\n2. Si une image n’est qu’une décoration, laissez sa description vide.\nCommencez par {examples}.',
  'analyst.do.link-names': 'Donnez un nom à chaque lien',
  'analyst.do.link-names.how':
    '{count, plural, one {# lien a besoin} other {# liens ont besoin}} d’un nom.\n1. Donnez à chaque lien quelques mots visibles, par exemple «\u202FVoir nos tarifs\u202F».\n2. Si un lien n’est qu’une icône, donnez-lui un nom caché pour les lecteurs d’écran, par exemple `aria-label="Instagram"`.\nCommencez par {examples}.',
  'analyst.do.crawlable': 'Utilisez de vraies adresses dans les liens',
  'analyst.do.crawlable.how':
    'Ces liens lancent un petit programme (javascript:) au lieu de pointer vers une adresse.\nTransformez chacun en lien normal portant l’adresse de la page qu’il ouvre, par exemple `href="/contact"`.',
  'analyst.do.structured-data': 'Corrigez les données structurées',
  'analyst.do.structured-data.how':
    '1. Ouvrez le test des résultats enrichis de Google\u00A0: search.google.com/test/rich-results\n2. Saisissez l’adresse de la page et corrigez les erreurs qu’il liste.\n3. Testez de nouveau jusqu’à ce qu’il ne reste aucune erreur.',
  'analyst.do.hreflang': 'Reliez les versions de votre page dans chaque langue',
  'analyst.do.hreflang.how':
    'Les balises de langue (hreflang) indiquent aux moteurs de recherche quelle version de votre page montrer aux personnes qui parlent chaque langue.\n1. Utilisez les codes standard\u00A0: fr pour le français, fr-CA pour le français du Canada, en pour l’anglais.\n2. Dans la section `<head>` de chaque version, listez toutes les versions, y compris la page elle-même.\n3. Mettez la même liste sur chaque page qui y figure, pour que les versions se renvoient l’une à l’autre.',
  'analyst.do.charset': 'Faites en sorte que les lettres s’affichent correctement (UTF-8)',
  'analyst.do.charset.how':
    'Faites-en la première ligne de la section `<head>`, au début du code de la page\u00A0: {snippet}',
  'analyst.do.social': 'Ajoutez les balises d’aperçu de lien',
  'analyst.do.social.how':
    'Ajoutez ces lignes dans la section `<head>`, au début du code de la page, puis mettez-y votre propre titre, votre texte et l’adresse de votre image\u00A0: {snippet}',
  'analyst.do.thin': 'Parlez davantage de ce que vous proposez',
  'analyst.do.thin.how':
    'Avec vos propres mots, ajoutez\u00A0:\n1. Ce que vous proposez.\n2. À qui cela s’adresse.\n3. Où vous êtes, si cela compte.\n4. Ce que le visiteur doit faire ensuite\u00A0: appeler, réserver ou acheter, par exemple.',
  'analyst.why.language-mismatch':
    'Les lecteurs d’écran lisent le texte à voix haute dans la langue indiquée par la page, et les navigateurs s’en servent pour proposer une traduction.',
  'analyst.why.generic-heading':
    'Le titre principal dit aux visiteurs et aux moteurs de recherche de quoi parle la page. Une formule comme «\u202FBienvenue\u202F» ne leur dit rien.',
  'analyst.why.generic-title':
    '«\u202F{title}\u202F» pourrait être le titre de n’importe quelle page, et le titre est la première chose qu’on lit dans les résultats de recherche.',
  'analyst.why.thin':
    'Les moteurs de recherche et les visiteurs comprennent une page grâce à ses mots. Avec très peu de texte, ils ne savent pas ce que vous proposez.',
  'analyst.evidence.declared': 'Langue déclarée',
  'analyst.evidence.detected': 'Langue du texte',
  'analyst.evidence.words': 'Nombre de mots',
  'analyst.note.topic-title':
    'La page parle surtout de «\u202F{topic}\u202F», mais son titre ne le mentionne pas. Pensez à l’ajouter.',
  'analyst.note.topic-h1':
    'Le titre principal ne mentionne pas «\u202F{topic}\u202F», le sujet principal de la page.',
  'analyst.note.topic-description':
    'La description pour les résultats de recherche ne mentionne pas «\u202F{topic}\u202F».',
  'analyst.note.brand':
    'Le titre ne contient pas votre marque, «\u202F{brand}\u202F». Placée à la fin, elle aide les gens à vous reconnaître dans les résultats de recherche.',
  'analyst.note.thin':
    'Le texte est assez court ({words} mots). Vérifiez qu’il répond aux questions de vos clients.',
  'analyst.note.long-sentences':
    'Les phrases comptent en moyenne {average} mots. Des phrases plus courtes se lisent mieux, surtout sur téléphone.',
  'analyst.note.same-title-description':
    'Le titre et la description disent la même chose. Servez-vous de la description pour donner des détails\u00A0: prix, lieux ou ce qui vous distingue.',
  'analyst.note.description-short':
    'La description est courte ({count} caractères). Il reste la place pour une phrase de plus qui donne envie de cliquer.',
  'analyst.note.headings-few':
    'La page n’a pas de titres de section. Les titres aident les visiteurs à parcourir la page et montrent aux moteurs de recherche comment elle est organisée.',
  'analyst.note.internal-links':
    'La page ne renvoie vers aucune autre page de votre site. Des liens vers des pages proches aident les visiteurs et les moteurs de recherche à les trouver.',
  'analyst.note.contact':
    'La page affiche des coordonnées. Des données structurées de type LocalBusiness ou Organization peuvent décrire votre entreprise aux moteurs de recherche\u00A0: nom, adresse, téléphone et horaires.',
  'analyst.note.prices':
    'La page mentionne des prix. Des données structurées de type Product ou Offer peuvent les décrire aux moteurs de recherche\u202F; ils peuvent alors aussi apparaître dans les résultats de recherche.',
  'analyst.note.slow':
    'Le serveur a mis {seconds} secondes à envoyer la page. Visez bien moins d’une seconde\u00A0: demandez à votre hébergeur une mise en cache ou un hébergement plus rapide.',
  'analyst.note.compression':
    'Le code de la page ({kilobytes} Ko) est envoyé sans compression. Activer la compression (gzip ou Brotli) sur le serveur le rend plus léger et plus rapide\u202F; votre hébergeur peut s’en charger.',
  'analyst.note.heavy':
    'Le code de la page pèse à lui seul {kilobytes} Ko, et les grosses pages s’ouvrent lentement sur téléphone. Cherchez des données ou des scripts écrits dans la page qui pourraient aller dans des fichiers séparés.',
  'analyst.note.hsts':
    'La connexion sécurisée (HTTPS) fonctionne, mais le serveur ne demande pas aux navigateurs de l’utiliser toujours. Votre hébergeur peut activer ce réglage (HSTS).',
  'analyst.note.sitemap':
    'Votre fichier robots.txt n’indique pas où se trouve votre plan du site (la liste de toutes vos pages). Ajoutez une ligne comme «\u202FSitemap: https://example.com/sitemap.xml\u202F» avec votre propre adresse, pour que les moteurs de recherche trouvent chaque page.',
  'analyst.caveat.scope':
    'Cette analyse ne lit que cette page. Elle ne voit ni vos positions, ni vos concurrents, ni les liens venant d’autres sites, ni la vitesse ressentie sur un téléphone.',
  'analyst.caveat.pasted':
    'Comme vous avez collé le code de la page, nous n’avons pas pu vérifier la réponse de votre serveur ni votre fichier robots.txt.',
  'analyst.caveat.little-text':
    'Le code de la page contient très peu de texte. Si un programme (JavaScript) ajoute le texte ensuite, les moteurs de recherche peuvent en voir moins que vos visiteurs.',
  'analyst.caveat.no-language':
    'Nous n’avons pas pu reconnaître la langue de la page à partir de son texte\u00A0: les vérifications qui lisent ses mots ont été sautées.',
  'analyst.caveat.ideas':
    'Les idées de titre et de description viennent des mots de la page elle-même. Ajustez-les pour qu’elles vous ressemblent.',
  'analyst.summary.strong':
    'La page est en bon état\u00A0: rien de ce que nous avons trouvé ne l’écarte des recherches, et l’essentiel est en place.',
  'analyst.summary.fair':
    'La page peut être trouvée, mais {count, plural, one {# problème la freine} other {# problèmes la freinent}}.',
  'analyst.summary.weak':
    '{count, plural, one {# problème grave peut} other {# problèmes graves peuvent}} empêcher les gens de trouver ou d’utiliser cette page.',
  'analyst.summary.blocked':
    'Pour l’instant, on demande aux moteurs de recherche de ne pas afficher cette page, ou ils ne peuvent pas l’atteindre.',
  'analyst.summary.topic': 'Son texte porte surtout sur «\u202F{topic}\u202F».',
  'analyst.summary.start': 'Commencez par ceci\u00A0: {action}.',
  'analyst.summary.done':
    'Il ne reste rien d’urgent. Tenez le texte à jour et analysez de nouveau la page après l’avoir modifiée.',

  'mentions.kind.citation': 'Cité avec un lien',
  'mentions.kind.mention': 'Nommé sans lien',
  'mentions.method.own-check': 'J’ai interrogé l’assistant moi-même',
  'mentions.method.shared-with-me': 'Quelqu’un me l’a partagé',
  'mentions.method.screenshot': 'D’après une capture d’écran',
  'mentions.method.other': 'Autrement',
  'mentions.certainty.confirmed': 'Confirmé',
  'mentions.certainty.uncertain': 'Incertain',
  'mentions.error.required': 'Ce champ est obligatoire.',
  'mentions.error.too-long': 'Utilisez au maximum {max} caractères.',
  'mentions.error.invalid-url':
    'Saisissez une adresse Web complète commençant par https:// ou http://.',
  'mentions.error.invalid-date': 'Saisissez une date valide.',
  'mentions.error.future-date': 'La date ne peut pas être dans le futur.',
  'mentions.error.invalid-choice': 'Choisissez l’une des options.',
  'mentions.limit.scope':
    'Voici les mentions que vous avez enregistrées. Elles montrent où vous avez vu votre site, et non la fréquence à laquelle les assistants IA le mentionnent en général.',

  // AI visibility check
  'visibility.approximate': 'Visibilité approximative',
  'visibility.approximate.why':
    'Nous posons les questions par un programme, pas dans les applications que les gens utilisent\u00A0: les réponses peuvent donc différer de ce qu’ils voient. Elles changent aussi d’un jour à l’autre. Lisez ces résultats comme une estimation, pas comme une mesure.',
  'visibility.paid-tools': 'Cette vérification utilise des outils payants sur {provider}.',
  'visibility.cost.calls':
    '{questions, plural, one {# question} other {# questions}} × {engines, plural, one {# IA} other {# IA}} × {repeats, plural, one {# fois} other {# fois}} = {calls, plural, one {# appel} other {# appels}}',
  'visibility.cost.estimate':
    'Coût estimé\u00A0: {calls, plural, one {# appel} other {# appels}}, environ {amount}.',
  'visibility.cost.unpriced':
    '{calls, plural, one {# appel n’a pas de prix indiqué, l’estimation ne le compte donc pas.} other {# appels n’ont pas de prix indiqué, l’estimation ne les compte donc pas.}}',
  'visibility.cost.billing':
    '{billing, select, account {Ces frais ne sont inclus ni dans votre abonnement SearchUnveil ni dans votre essai gratuit de {trialDays, plural, one {# jour} other {# jours}}, et sont facturés sur votre propre compte {provider}.} other {Ces frais ne sont inclus ni dans votre abonnement SearchUnveil ni dans votre essai gratuit de {trialDays, plural, one {# jour} other {# jours}}, et sont prélevés sur votre solde {provider}.}}',
  'visibility.cost.failed-free': 'Les appels qui échouent ne sont pas facturés.',
  'visibility.cost.confirm': 'Voulez-vous continuer\u00A0?',
  'visibility.cost.reduce':
    'Pour payer moins, posez moins de questions, choisissez moins d’IA ou répétez chaque question moins souvent. Les concurrents ne coûtent rien de plus.',
  'visibility.cost.actual':
    'Cette vérification a fait {calls, plural, one {# appel} other {# appels}} et a coûté environ {amount}.',
  'visibility.cost.actual.unpriced':
    '{calls, plural, one {# appel facturé n’avait pas de prix indiqué et n’est pas compté.} other {# appels facturés n’avaient pas de prix indiqué et ne sont pas comptés.}}',
  'visibility.cost.interrupted':
    '{calls, plural, one {# appel a été interrompu quand vous avez arrêté la vérification\u00A0; {provider} peut quand même le facturer.} other {# appels ont été interrompus quand vous avez arrêté la vérification\u00A0; {provider} peut quand même les facturer.}}',
  'visibility.cell.cited': 'Cité',
  'visibility.cell.position': 'source n°\u00A0{position}',
  'visibility.cell.named': 'Nommé, sans lien',
  'visibility.cell.absent': 'Absent',
  'visibility.cell.no-answer': 'Pas de réponse',
  'visibility.cell.rate': '{count} sur {answers}',
  'visibility.summary':
    '{present, plural, one {Vous apparaissez dans # réponse sur {answers}.} other {Vous apparaissez dans # réponses sur {answers}.}}',
  'visibility.summary.competitor':
    '{present, plural, one {{name} apparaît dans # réponse sur {answers}.} other {{name} apparaît dans # réponses sur {answers}.}}',
  'visibility.summary.none': 'Aucune réponse n’est revenue, il n’y a donc encore rien à comparer.',
  'visibility.stopped':
    'Vous avez arrêté la vérification\u00A0: ces résultats ne couvrent que les réponses reçues jusque-là.',
  'visibility.other-sources': 'Sites cités à votre place',
  'visibility.failure':
    '{reason, select, unavailable {L’IA n’était pas disponible} rate-limited {Trop de demandes à la fois} refused {L’IA a refusé de répondre} no-balance {Solde insuffisant} timeout {Pas de réponse à temps} stopped {Arrêté par vous} other {Une erreur s’est produite}}',
  'visibility.cost.failed-charged': 'Les appels qui échouent sont facturés aussi.',
  'visibility.cost.failed-free-count':
    '{calls, plural, one {# appel a échoué et n’a pas été facturé.} other {# appels ont échoué et n’ont pas été facturés.}}',
  'visibility.engine.unavailable':
    '{count, plural, one {{products} ne peut pas être vérifié sur {provider}\u00A0: aucun outil n’y est proposé pour cela.} other {{products} ne peuvent pas être vérifiés sur {provider}\u00A0: aucun outil n’y est proposé pour cela.}}',
  'visibility.engine.price': '{price} par appel, environ {cost} pour cette vérification',
  'visibility.engine.unpriced': 'Aucun prix indiqué',
  'visibility.engine.cheapest': 'Le moins cher',
  'visibility.engine.chosen': 'Choisi',
  'visibility.column.question': 'Question posée',
  'visibility.source.count':
    '{site}\u00A0: cité dans {count, plural, one {# réponse} other {# réponses}}',
  'visibility.calls.failed':
    '{count, plural, one {# appel n’a apporté aucune réponse} other {# appels n’ont apporté aucune réponse}}\u00A0: {reasons}.',
  'visibility.heading.engines': 'IA et modèles au choix',
  'visibility.heading.cost': 'Coût',
  'visibility.trend.title': 'Évolution dans le temps',
  'visibility.trend.point': '{date}\u00A0: {present} sur {answers}',
  'visibility.trend.basis':
    'Nous ne comparons que ce que toutes les vérifications ont en commun\u00A0: {questions, plural, one {# question} other {# questions}} et {products}.',
  'visibility.trend.skipped':
    '{count, plural, one {# vérification pour un autre site, pays ou langue a été écartée.} other {# vérifications pour un autre site, pays ou langue ont été écartées.}}',
  'visibility.trend.not-checked': 'Non recherché',

  // Pricing
  'pricing.trial':
    'Votre essai gratuit de {trialDays, plural, one {# jour} other {# jours}} ne couvre que l’abonnement SearchUnveil. La vérification de visibilité dans l’IA utilise des outils payants sur {provider}, et leurs frais sont prélevés sur votre solde {provider} pendant l’essai aussi.',

  // AI visibility check: plans and quotas
  'plan.name':
    '{plan, select, starter {Essentiel} pro {Pro} agency {Agence} unlimited {Illimité} trial {Essai gratuit} other {Formule}}',
  'visibility.level.full':
    'Vérification complète\u00A0: les IA cherchent sur le web et leurs sources sont vérifiées.',
  'visibility.level.basic':
    'Vérification de base, sans recherche web\u00A0: elle montre si l’IA connaît votre marque d’après ce qu’elle a appris. Les sources ne sont pas vérifiées.',
  'visibility.quota.uses':
    'Cette vérification utilisera {questions, plural, one {# question} other {# questions}}.',
  'visibility.quota.cached':
    '{cached, plural, one {# de ses questions a reçu la réponse de toutes les IA dans les dernières 24 heures, elle ne compte donc pas.} other {# de ses questions ont reçu la réponse de toutes les IA dans les dernières 24 heures, elles ne comptent donc pas.}}',
  'visibility.quota.remaining':
    'Il vous reste {remaining, plural, one {# question} other {# questions}} ce mois-ci.',
  'visibility.quota.remaining.trial':
    'Il vous reste {remaining, plural, one {# question} other {# questions}} dans votre essai gratuit.',
  'visibility.quota.not-enough':
    'C’est plus que ce qu’il vous reste, la vérification ne peut donc pas commencer. Vous pouvez\u00A0:',
  'visibility.quota.trial-ended':
    'Votre essai gratuit est terminé. Choisissez une formule pour continuer\u00A0:',
  'visibility.quota.option.questions':
    'Poser {count, plural, one {# question} other {# questions}} au plus',
  'visibility.quota.option.repeats':
    '{count, plural, one {Poser chaque question une seule fois} other {Poser chaque question # fois au plus}}',
  'visibility.quota.option.upgrade':
    '{plan, select, starter {Passer à Essentiel} pro {Passer à Pro} agency {Passer à Agence} unlimited {Passer à Illimité} other {Choisir une formule}}\u00A0: {questions, plural, one {# question} other {# questions}} par mois, jusqu’à {perDay} par jour',
  'visibility.quota.option.extra-pack': 'Acheter un pack de questions supplémentaires',
  'visibility.quota.option.wait': 'Attendre le {date}, quand vos questions se renouvellent',
  'visibility.trial.once':
    'L’essai gratuit comprend une question, posée à toutes les IA. Elle est accordée une fois par personne et par moyen de paiement, et pas de nouveau à un autre compte de la même personne.',
  'visibility.quota.unlimited': 'Votre formule n’a pas de limite mensuelle.',
  'visibility.quota.remaining.day':
    '{remaining, plural, =0 {Vous ne pouvez plus poser de question aujourd’hui} one {Vous pouvez encore poser # question aujourd’hui} other {Vous pouvez encore poser # questions aujourd’hui}}, sur {limit, plural, one {# question} other {# questions}} par jour au maximum.',
  'visibility.quota.option.upgrade.unlimited':
    '{plan, select, starter {Passer à Essentiel} pro {Passer à Pro} agency {Passer à Agence} unlimited {Passer à Illimité} other {Choisir une formule}}\u00A0: sans limite mensuelle, jusqu’à {perDay, plural, one {# question} other {# questions}} par jour',
  'visibility.quota.option.wait.day':
    'Attendre le {time}, quand votre limite quotidienne se renouvelle',
  'visibility.quota.basic-not-in-trial':
    'Les vérifications de base ne font pas partie de l’essai gratuit. Chaque formule les inclut\u00A0:',
  'visibility.trial.models':
    'Pendant l’essai gratuit, chaque IA répond avec son modèle standard, et les modèles ne peuvent pas être choisis. Quand vous achetez une formule, vous pouvez choisir le modèle de chaque IA.',
  'visibility.trial.model-choice':
    'Les modèles ne peuvent pas être choisis pendant l’essai gratuit, donc cette vérification ne peut pas démarrer avec le modèle choisi. Retirez le choix de modèle, et chaque IA répondra avec son modèle standard. Quand vous achetez une formule, vous pouvez choisir le modèle de chaque IA.',
  'visibility.engines.one-per-ai':
    'Choisissez un modèle par IA\u00A0: une question compte une fois, donc chaque IA y répond une fois.',
  'visibility.paused':
    'Les vérifications par IA sont en pause pour le moment. Réessayez plus tard.',
  'visibility.daily-limit.subscriber':
    'Vous ne pouvez pas lancer cette vérification pour le moment, car votre compte a atteint la limite de vérifications par IA du jour. Chaque compte a une limite quotidienne, pour qu’une clé de licence divulguée ou un programme hors de contrôle ne puisse pas épuiser vos questions en une seule journée. Rien n’a été retiré de vos questions.',
  'visibility.daily-limit.server':
    'Vous ne pouvez pas lancer cette vérification pour le moment, car la capacité d’IA du jour pour tous les utilisateurs de SearchUnveil est épuisée. Cette limite maîtrise les coûts du service. Votre compte n’a aucun problème, et rien n’a été retiré de vos questions.',
  'visibility.daily-limit.renews': 'Vous pourrez vérifier de nouveau à partir du {time}.',
  'visibility.trial.daily-limit':
    'Vous ne pouvez pas poser votre question gratuite pour le moment, car les questions d’essai gratuit du jour sont épuisées. Pour que l’essai gratuit reste ouvert à tous, nous réservons chaque jour un nombre limité de questions, partagé par tous les essais gratuits. Votre compte n’a aucun problème.',
  'visibility.trial.daily-limit.kept':
    'Votre question gratuite n’a pas été utilisée et vous est réservée. Vous pourrez la poser à partir du {time}.',
  'visibility.trial.daily-limit.ends':
    'Votre essai gratuit se termine le {time}, avant l’ajout de nouvelles questions d’essai. Vous ne pourrez donc plus poser votre question gratuite pendant l’essai.',
  'visibility.trial.daily-limit.meanwhile':
    'Vous pouvez continuer à utiliser l’examen de page et l’analyse Search Console. Les formules ne sont pas concernées par cette limite\u00A0: avec une formule, vous pouvez vérifier tout de suite.',
  'visibility.reused':
    '{count, plural, one {# réponse des dernières 24 heures a été réutilisée.} other {# réponses des dernières 24 heures ont été réutilisées.}}',
  'visibility.license.invalid':
    'Cette clé de licence n’est pas valide. Vérifiez-la ou demandez-en une nouvelle.',

  'diagnostic.input.empty': 'Ce fichier est vide.',
  'diagnostic.input.binary':
    'Ce n’est pas un fichier texte. Choisissez un fichier CSV, ou le fichier ZIP que télécharge la Search Console.',
  'diagnostic.input.spreadsheet':
    'C’est un classeur de tableur. Enregistrez-le au format CSV, ou utilisez le fichier ZIP d’origine de la Search Console.',
  'diagnostic.input.unsupported-type': 'Ce type de fichier n’est pas pris en charge.',
  'diagnostic.encoding.legacy-fallback':
    'Ce fichier n’est pas enregistré en UTF-8\u202F; nous l’avons donc lu en {encoding}. Si des lettres semblent incorrectes, exportez-le de nouveau depuis la Search Console sans l’ouvrir au préalable dans un tableur.',
  'diagnostic.encoding.utf16-without-bom':
    'Ce fichier utilise l’encodage {encoding}. Nous l’avons détecté automatiquement.',
  'diagnostic.csv.no-header':
    'Ce fichier n’a pas de ligne d’en-tête, la première ligne qui nomme les colonnes (comme Clics et Impressions). Exportez de nouveau le fichier depuis la Search Console.',
  'diagnostic.csv.unterminated-quote':
    'Une valeur commence par un guillemet qui ne se ferme jamais\u00A0: le fichier est peut-être tronqué. Exportez-le de nouveau depuis la Search Console.',
  'diagnostic.csv.stray-quote':
    'Un guillemet apparaît au milieu d’une valeur. Nous l’avons conservé tel quel.',
  'diagnostic.csv.text-after-quote':
    'Du texte suit un guillemet fermant. Nous l’avons conservé dans la valeur.',
  'diagnostic.csv.field-count':
    'Cette ligne contient {actual} valeurs, mais la première ligne nomme {expected} colonnes.',
  'diagnostic.csv.too-many-rows':
    'Ce fichier contient plus de {limit} lignes, le maximum que nous pouvons lire.',
  'diagnostic.csv.too-many-columns':
    'Une ligne contient plus de {limit} colonnes, le maximum que nous pouvons lire.',
  'diagnostic.csv.field-too-long':
    'Une valeur dépasse {limit} caractères, le maximum que nous pouvons lire.',
  'diagnostic.zip.invalid':
    'Ce fichier ZIP est endommagé ou incomplet. Essayez de le télécharger à nouveau.',
  'diagnostic.zip.multi-disk':
    'Ce fichier ZIP est découpé en plusieurs parties. Choisissez un fichier ZIP d’un seul tenant, comme celui que télécharge la Search Console.',
  'diagnostic.zip.encrypted':
    'Ce fichier ZIP est protégé par un mot de passe. Utilisez une exportation sans mot de passe.',
  'diagnostic.zip.unsupported-method':
    '«\u202F{entry}\u202F», dans ce fichier ZIP, est compressé d’une façon que nous ne savons pas lire. Décompressez le fichier sur votre ordinateur, puis choisissez les fichiers CSV.',
  'diagnostic.zip.too-many-entries': 'Ce fichier ZIP contient plus de {limit} fichiers.',
  'diagnostic.zip.entry-too-large':
    '«\u202F{entry}\u202F», dans ce fichier ZIP, dépasse {megabytes}\u00A0Mo une fois décompressé.',
  'diagnostic.zip.suspicious-ratio':
    '«\u202F{entry}\u202F», dans ce fichier ZIP, est si compressé que sa décompression pourrait être dangereuse\u202F; nous nous sommes donc arrêtés.',
  'diagnostic.zip.overlapping-entries':
    'Les fichiers de cette archive ZIP se chevauchent, signe d’une archive endommagée ou dangereuse\u202F; nous nous sommes donc arrêtés.',
  'diagnostic.zip.corrupt-entry': '«\u202F{entry}\u202F», dans ce fichier ZIP, est endommagé.',
  'diagnostic.zip.checksum-mismatch':
    '«\u202F{entry}\u202F», dans ce fichier ZIP, est arrivé abîmé. Essayez de télécharger de nouveau le fichier ZIP.',
  'diagnostic.zip.no-csv':
    'Ce fichier ZIP ne contient aucun fichier CSV. Choisissez le fichier ZIP que la Search Console télécharge depuis le rapport Performances.',
  'diagnostic.zip.website':
    'Ce fichier ZIP contient un site web ({pages, plural, one {# page web} other {# pages web}} parmi {files, plural, one {# fichier} other {# fichiers}}), pas un export Search Console. L’examen de page peut vérifier chacune de ses pages.',

  'diagnostic.gsc.no-tables':
    'Nous n’avons trouvé aucune donnée de la Search Console dans les fichiers choisis. Dans la Search Console, ouvrez le rapport Performances et exportez-le au format CSV.',
  'diagnostic.gsc.unrecognized-table':
    'Ce fichier ne ressemble pas à une exportation des performances de la Search Console.',
  'diagnostic.gsc.duplicate-table':
    'Vous avez choisi plusieurs tableaux {kind, select, date {de dates} query {Requêtes} page {Pages} country {Pays} device {Appareils} searchAppearance {Apparence dans les résultats de recherche} other {du même type}}. Nous avons utilisé le premier.',
  'diagnostic.gsc.columns-inferred':
    'Nous n’avons pas reconnu le nom des colonnes\u202F; nous les avons donc associées selon l’ordre standard de la Search Console et avons vérifié leurs valeurs.',
  'diagnostic.gsc.dimension-inferred':
    'Nous n’avons pas reconnu le nom de la première colonne. {kind, select, date {Ses valeurs sont des dates.} page {Ses valeurs sont des adresses de pages.} other {Nous affichons ses valeurs telles quelles.}}',
  'diagnostic.gsc.missing-columns':
    'Ce tableau n’a pas de colonne {metric, select, clicks {Clics} impressions {Impressions} ctr {CTR} position {Position} other {{metric}}}.',
  'diagnostic.gsc.invalid-number': '«\u202F{value}\u202F» n’est pas un nombre valide.',
  'diagnostic.gsc.invalid-date': '«\u202F{value}\u202F» n’est pas une date valide.',
  'diagnostic.gsc.ambiguous-dates':
    'Nous ne pouvons pas savoir si ces dates commencent par le jour ou par le mois. Exportez de nouveau le fichier depuis la Search Console, sans le modifier.',
  'diagnostic.gsc.mixed-decimal-separators':
    'La colonne «\u202F{column}\u202F» mélange points et virgules décimales, comme dans 2.5 et 2,5. Exportez de nouveau le fichier depuis la Search Console sans l’ouvrir au préalable dans un tableur.',
  'diagnostic.gsc.decimal-comma':
    'La colonne «\u202F{column}\u202F» utilise la virgule pour les décimales, comme dans 2,5. Nous l’avons lue correctement.',
  'diagnostic.gsc.ctr-as-fraction':
    'La colonne «\u202F{column}\u202F» donne le taux de clics sous forme de fraction\u00A0: 0,05 signifie 5\u202F%.',
  'diagnostic.gsc.clicks-exceed-impressions':
    'Cette ligne compte plus de clics ({clicks}) que d’impressions ({impressions}), ce que la Search Console n’indique jamais.',
  'diagnostic.gsc.columns-swapped':
    'La plupart des lignes comptent plus de clics que d’impressions. Les deux colonnes sont peut-être inversées\u202F; nous n’avons donc pas utilisé ce tableau.',
  'diagnostic.gsc.ctr-mismatch':
    'Sur {rows, plural, one {# ligne} other {# lignes}}, le taux de clics ne correspond pas aux clics divisés par les impressions. Le fichier a peut-être été modifié.',
  'diagnostic.gsc.position-out-of-range':
    '«\u202F{value}\u202F» n’est pas une position moyenne valide. Les positions commencent à 1.',
  'diagnostic.gsc.duplicate-key':
    '«\u202F{key}\u202F» apparaît plusieurs fois. Nous avons utilisé la première ligne.',
  'diagnostic.gsc.empty-key':
    'La première colonne de cette ligne est vide\u202F; nous l’avons donc ignorée.',
  'diagnostic.gsc.empty-table': 'Ce tableau ne contient aucune ligne exploitable.',

  'diagnostic.mentions.invalid-json':
    'Nous ne pouvons pas lire ce fichier. Choisissez un journal de mentions que vous avez enregistré depuis SearchUnveil.',
  'diagnostic.mentions.invalid-format': 'Ce fichier n’est pas un journal de mentions SearchUnveil.',
  'diagnostic.mentions.unsupported-version':
    'Ce journal de mentions a été créé par une version plus récente de SearchUnveil (format {version}).',
  'diagnostic.mentions.too-many':
    'Ce journal contient plus de {limit} mentions, le maximum que nous pouvons lire.',
  'diagnostic.mentions.invalid-field':
    'Entrée {index}\u00A0: «\u202F{field}\u202F» est manquant ou non valide.',
  'diagnostic.mentions.duplicate-id':
    'L’entrée {index} répète une entrée précédente. Nous avons conservé la première.',

  // Diagnostics: saved AI visibility checks
  'diagnostic.visibility.invalid-json':
    'Nous ne pouvons pas lire ce fichier. Choisissez une vérification de visibilité dans l’IA que vous avez enregistrée depuis SearchUnveil.',
  'diagnostic.visibility.invalid-format':
    'Ce fichier n’est pas une vérification de visibilité dans l’IA enregistrée par SearchUnveil.',
  'diagnostic.visibility.unsupported-version':
    'Cette vérification a été enregistrée par une version plus récente de SearchUnveil (format {version}).',
  'diagnostic.visibility.invalid-field':
    'Cette vérification enregistrée est endommagée\u00A0: «\u202F{field}\u202F» est manquant ou non valide.',
  'diagnostic.visibility.invalid-answer':
    'La réponse {index} est endommagée, nous l’avons donc écartée.',
  'diagnostic.visibility.duplicate-answer':
    'La réponse {index} répète une réponse précédente. Nous avons conservé la première.',

  'diagnostic.page.empty':
    'Collez le HTML d’une page, ou choisissez un fichier HTML, pour l’examiner.',
  'diagnostic.page.too-large':
    'Ce HTML dépasse {limit} caractères, le maximum que nous pouvons examiner.',
  'diagnostic.page.not-html':
    'Cela ne ressemble pas à du HTML. Collez le code source de la page, pas son adresse.',
  'diagnostic.page.invalid-url':
    '«\u202F{value}\u202F» n’est pas une adresse Web complète, comme https://example.com/page\u202F; nous avons donc ignoré les vérifications qui en ont besoin.',
  'diagnostic.site.no-pages':
    'Aucun des fichiers choisis n’est une page web (un fichier .html ou .htm).',

  'diagnostic.diagnostic.more':
    '…et {count, plural, one {# autre cas semblable} other {# autres cas semblables}}.',
};
