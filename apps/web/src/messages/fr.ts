import type { UiCatalog } from './en.ts';

export const uiFr: UiCatalog = {
  // Analysis and evidence
  'ui.live.open': 'Recherche IA en direct',
  'ui.live.intro':
    'Recherchez sur le Web avec Exa. Consultez les sources de la réponse et vérifiez si votre site en fait partie.',
  'ui.live.compare':
    'La comparaison de quatre assistants est indisponible. Lancez une recherche en direct avec Exa ou examinez vos réponses existantes.',
  'ui.live.privacy':
    'Quand vous lancez une recherche ou la question d’exemple, votre navigateur envoie la question et la langue à Exa Labs aux États-Unis pour obtenir des résultats. Exa voit votre adresse IP et peut utiliser les requêtes pour entraîner ses modèles. Le traitement peut se faire à l’étranger. Évitez toute donnée personnelle ou confidentielle. Les champs de site et de marque servent uniquement au filtrage sur cet appareil.',
  'ui.setup.works': 'Compatible avec',
  'ui.setup.open': 'Démarrage rapide',
  'ui.setup.close': 'Fermer',
  'ui.setup.choose': 'Où utiliser SearchUnveil ?',
  'ui.setup.web': 'Navigateur',
  'ui.setup.immediate': 'Sans installation',
  'ui.setup.start':
    'Choisissez une action. Pour ajouter SearchUnveil à un projet, sélectionnez votre assistant en haut.',
  'ui.setup.pick-note':
    'Choisissez le dossier que vous ouvrez avec {app}. Vous confirmerez avant tout ajout.',
  'ui.setup.pick': 'Choisir le dossier du projet',
  'ui.setup.another': 'Choisir un autre dossier',
  'ui.setup.confirm':
    'Ajouter les trois fichiers de SearchUnveil pour {app} dans ce dossier ? Les fichiers existants seront conservés.',
  'ui.setup.add': 'Ajouter au projet',
  'ui.setup.cancel': 'Annuler',
  'ui.setup.writing': 'Ajout et vérification des fichiers…',
  'ui.setup.installed': 'Ajout terminé. Les trois fichiers ont été vérifiés.',
  'ui.setup.existing': 'Cette version est déjà installée dans votre projet.',
  'ui.setup.conflict':
    'Une autre copie existe. Elle reste intacte. Vérifiez-la ou choisissez un autre projet.',
  'ui.setup.failed': 'Installation non vérifiée. Vérifiez les permissions ou utilisez le ZIP.',
  'ui.setup.denied': 'Accès au dossier indisponible. Utilisez le ZIP ci-dessous.',
  'ui.setup.zip': 'Télécharger le ZIP pour {app}',
  'ui.setup.unzip':
    'Ouvrez le fichier ZIP téléchargé et copiez le dossier {folder} qu’il contient.',
  'ui.setup.paste':
    'Sur votre ordinateur, ouvrez le dossier qui contient les fichiers de votre site. Collez-y le dossier copié.',
  'ui.setup.location': 'Exemple',
  'ui.setup.site': 'Mon site',
  'ui.setup.protect':
    'Si le système propose de remplacer un fichier ou un dossier, choisissez Annuler.',
  'ui.setup.find': 'Le dossier est introuvable ?',
  'ui.setup.hidden': 'Si le dossier extrait semble vide, affichez les fichiers cachés.',
  'ui.setup.windows':
    'Windows · Dans l’Explorateur de fichiers, choisissez Afficher → Afficher → Éléments masqués.',
  'ui.setup.mac': 'Mac · Dans le Finder, appuyez sur ⌘ + Maj + point (.).',
  'ui.setup.linux': 'Linux · Dans le gestionnaire de fichiers, appuyez sur Ctrl + H.',
  'ui.setup.alternative': 'Utiliser un ZIP',
  'ui.setup.original': 'Télécharger le paquet d’origine',
  'ui.setup.original-note':
    'Le ZIP personnalisé n’a pas pu être chargé. Enregistrez l’original dans le projet et demandez à {app} d’installer SearchUnveil à partir du ZIP.',
  'ui.setup.try': 'Ouvrez ensuite une nouvelle discussion dans {app} et écrivez',
  'ui.setup.prompt':
    'Analyse ma page d’accueil avec SearchUnveil. Que dois-je corriger en premier et pourquoi ?',
  'ui.setup.copy': 'Copier le message',
  'ui.setup.copied': 'Message copié. Collez-le dans votre assistant.',
  'ui.setup.manual': 'Copiez le message sélectionné sur votre appareil.',
  'ui.setup.node': 'Pour analyser avec votre assistant, votre ordinateur doit disposer de',
  'ui.inspect.linked': 'Examiner les liens du texte collé',
  'ui.inspect.add-links': 'Ajouter les liens à la réponse',
  'ui.trial.note':
    'Une réponse peut citer une marque sans lien. Si un lien apparaît, vérifiez dans la réponse originale si l’assistant l’a utilisé comme source.',
  'ui.trial.open': 'Tester l’analyse des réponses',
  'ui.trial.title': 'Analyse des réponses IA',
  'ui.trial.back': 'Revenir à l’exemple',
  'ui.trial.question': 'Où acheter une tente pour mon premier camping ?',
  'ui.trial.mentioned': 'Réponses avec la marque',
  'ui.trial.links': 'Réponses avec lien vers le site',
  'ui.trial.select': 'Choisissez un assistant pour lire l’exemple.',
  'ui.trial.openai': 'Le guide Atlas Outdoor explique comment choisir la taille de la tente.',
  'ui.trial.claude': 'Essayez la tente en magasin chez Atlas Outdoor avant de l’acheter.',
  'ui.trial.gemini': 'Un magasin de camping près de chez vous peut vous montrer le montage.',
  'ui.trial.perplexity': 'Comparez les tentes deux places chez Atlas Outdoor.',
  'ui.trial.remove': 'Retirer le lien de l’exemple',
  'ui.trial.restore': 'Rétablir le lien',
  'ui.trial.need': 'Vous n’avez pas encore de réponse ?',
  'ui.trial.write': 'Posez une question de client sans nommer votre marque.',
  'ui.trial.ask':
    'Où me conseilles-tu d’acheter ma première tente ? Ajoute les liens de tes sources.',
  'ui.trial.copy': 'Copier la question',
  'ui.trial.visit': 'Ouvrir {app}',
  'ui.trial.copied': 'Question copiée.',
  'ui.trial.manual': 'Copiez la question sélectionnée.',
  'ui.trial.return':
    'Collez et envoyez la question dans l’assistant. Copiez la réponse et ses liens ici. Aucun texte n’est transmis à l’ouverture.',
  'ui.trial.retry': 'Vérifier la connexion',
  'ui.trial.unknown': 'Recherche inaccessible. Vous pouvez toujours analyser les réponses collées.',
  'ui.inspect.title': 'Analyser vos réponses',
  'ui.inspect.intro':
    'Choisissez un assistant et collez sa réponse. Changez d’assistant pour comparer les réponses à la même question. Les textes restent sur cet appareil.',
  'ui.inspect.answer': 'Réponse de {name}',
  'ui.inspect.ready': 'Réponse ajoutée',
  'ui.inspect.run': 'Analyser les réponses',
  'ui.inspect.clear': 'Effacer les réponses',
  'ui.inspect.invalid': 'Indiquez une adresse valide comme example.com.',
  'ui.inspect.empty': 'Collez au moins une réponse.',
  'ui.inspect.results': 'Contenu des réponses',
  'ui.inspect.cited': 'Lien vers votre site',
  'ui.inspect.named': 'Nom ou adresse uniquement',
  'ui.inspect.absent': 'Aucune correspondance',
  'ui.inspect.others': 'Autres sites liés',
  'ui.inspect.note':
    'Seuls les liens HTTP ou HTTPS explicites sont comptés. Vérifiez leur usage dans la réponse d’origine. Relisez le brouillon avant de l’enregistrer.',
  'ui.inspect.draft': 'Vérifier dans le journal de marque',
  'ui.inspect.limit':
    'Cette réponse dépasse les limites d’analyse. Certains passages ou liens ont été ignorés.',
  'ui.inspect.next':
    'Vérifiez si votre page répond directement à la question et donne un exemple vérifiable.',
  'ui.inspect.open': 'Ouvrir ou comparer des rapports enregistrés',
  'ui.inspect.close': 'Fermer le rapport',
  'ui.gap.title': 'Quand les assistants ont-ils cité uniquement d’autres sites ?',
  'ui.gap.detail':
    'Sur {answers} réponses, {misses, plural, one {# ne citait} other {# ne citaient}} que d’autres sites. Le plus fréquent était {site} ({count, plural, one {# réponse} other {# réponses}}).',
  'ui.drivers.title': 'Comment le total des clics a-t-il évolué ?',
  'ui.drivers.volume': 'Part des impressions',
  'ui.drivers.rate': 'Part du taux de clics',
  'ui.drivers.net': 'Écart net de clics',
  'ui.drivers.bridge':
    'Avec le taux de clics précédent ({rate}), les {impressions} impressions auraient donné environ {expected} clics. Vous en avez reçu {actual}.',
  'ui.drivers.method':
    'Le calcul fait varier les impressions puis le taux de clics. À lui seul, il ne prouve pas la cause de l’évolution.',
  'ui.drivers.sensitive':
    'Sans les journées du {before} et du {after}, l’écart de clics disparaît ou s’inverse.',
  'ui.drivers.days': 'Principaux écarts à jour de semaine égal',
  'ui.drivers.scenario': 'Tester un autre taux de clics',
  'ui.drivers.assumption': 'Taux de clics simulé',
  'ui.drivers.simulation':
    'Pour {impressions} impressions, cela donnerait {clicks} clics ({delta} par rapport au résultat réel). Il s’agit d’une simulation.',
  'ui.drivers.reset': 'Utiliser le taux précédent',
  'ui.focus.title': 'Par où commencer ?',
  'ui.focus.scope':
    'La sélection porte sur tout l’export. Les tableaux distincts ne relient pas chaque requête à une page.',
  'ui.focus.benchmark':
    'Le taux de clics est de {rate}. La moyenne des {peers} autres lignes de position similaire, pondérée par les impressions, est de {typical}. Vérifiez le titre et l’extrait au regard de l’intention de recherche.',
  'ui.focus.zero':
    'Il y a eu des impressions sans clic. Examinez les résultats par appareil et pays dans Search Console avant de modifier la page.',
  'ui.focus.near':
    'La position moyenne est de {position}. Vérifiez que la page répond dès le début et que des pages connexes y renvoient.',
  'ui.focus.download': 'Télécharger l’analyse (.txt)',
  'ui.focus.check': 'Chercher dans une page',
  'ui.focus.queued': 'Ajoutez le code HTML de la page pour trouver les passages sur ce sujet.',
  'ui.ask.title': 'Trouver des éléments sur la page',
  'ui.ask.hint':
    'Posez la question dans la langue de la page. Les extraits les plus pertinents et leurs titres vous permettent de vérifier la réponse.',
  'ui.ask.label': 'Question ou expression à chercher',
  'ui.ask.submit': 'Trouver les passages',
  'ui.ask.empty': 'Indiquez un sujet ou un produit précis.',
  'ui.ask.none':
    'Aucun passage assez proche. Essayez les mots de la page ou ajoutez une réponse directe si le sujet est pertinent.',
  'ui.ask.found': 'Passages les plus pertinents',
  'ui.ask.block': 'Bloc de texte {number}',
  'ui.ask.match': 'Correspondances dans le passage ou le titre',
  'ui.ask.missing': 'Introuvable dans les passages analysés',
  'ui.ask.more': 'Autres passages',
  'ui.ask.cut':
    'Seul le début de cette longue page a été analysé. La suite peut contenir des passages pertinents.',
  'ui.ask.verify': 'Vérifier avec l’IA de l’appareil',
  'ui.ask.verifying': 'Vérification des passages sur cet appareil…',
  'ui.ask.chosen': 'L’IA de l’appareil a retenu ce passage',
  'ui.ask.declined': 'L’IA de l’appareil n’a pas trouvé de réponse directe dans ces passages.',
  'ui.ask.offline':
    'La vérification complémentaire est indisponible. Les extraits originaux restent consultables.',
  'ui.pair.input':
    'Ouvrez un rapport de visibilité SearchUnveil ou sélectionnez deux fichiers JSON à comparer. Chaque fichier peut peser jusqu’à 8 Mo. Les fichiers restent dans cet onglet.',
  'ui.pair.title': 'Mêmes questions et mêmes modèles',
  'ui.pair.answers': 'Réponses · {count}',
  'ui.pair.read': 'Comparer les réponses d’origine',
  'ui.pair.unchanged': 'Les taux mesurés restent les mêmes pour chaque paire.',
  'ui.pair.basis':
    'Les {pairs} couples question et modèle communs ont le même poids. Seules les réponses nouvelles et valides comptent. Les taux peuvent varier fortement avec peu de réponses.',
  'ui.pair.scope':
    'Sélectionnez des rapports portant sur le même site, pays, langue, fournisseur et niveau d’analyse.',
  'ui.pair.same':
    'Les deux rapports ont la même heure de début. Choisissez deux analyses distinctes.',
  'ui.pair.empty':
    'Aucune question n’a reçu une réponse nouvelle du même modèle dans les deux rapports.',
  'ui.pair.movers': 'Principaux changements dans les réponses',
  'ui.pair.select': 'Rapport à afficher',
  'ui.pair.change': '{value} points de pourcentage',
  'ui.inspect.start': 'Analyser mes réponses',
  'ui.inspect.export': 'Télécharger le comparatif',
  'ui.inspect.privacy':
    'Les réponses collées et les rapports importés restent dans cet onglet. Sur demande, un modèle local peut choisir un passage. Il reçoit seulement la question et jusqu’à trois extraits avec leurs titres.',
  'ui.gap.proof': 'Voir une réponse et sa source',
  'ui.rev.start': 'Comparer avec ma prochaine modification',
  'ui.rev.hint':
    'La première analyse reste dans cet onglet. Modifiez le HTML ou ouvrez la nouvelle version et relancez l’analyse avec la même adresse.',
  'ui.rev.stop': 'Terminer la comparaison',
  'ui.rev.title': 'Qu’est-ce qui a changé dans le HTML ?',
  'ui.rev.scope':
    'Utilisez la même adresse pour les deux versions ou laissez les deux champs vides.',
  'ui.rev.note':
    'La comparaison porte sur le HTML. Une alerte peut disparaître avec la suppression d’un élément. Vérifiez le résultat sur la page en ligne.',
  'ui.rev.added': 'Nouvelles alertes',
  'ui.rev.gone': 'Alertes disparues',
  'ui.rev.remaining': 'Alertes persistantes',
  'ui.rev.stable':
    'Aucune alerte nouvelle ou disparue. Le nombre d’éléments concernés a pu changer.',
  'ui.pair.try': 'Comparer deux rapports d’exemple',
  'ui.pair.heading': 'Évolution de la visibilité dans l’IA',
  'ui.pair.intro':
    'Comparez les mentions de votre marque et les liens vers votre site à deux dates.',
  'ui.pair.boots': 'Quelles chaussures choisir pour randonner en hiver\u202F?',
  'ui.pair.tent': 'Comment choisir ma première tente\u202F?',
  'ui.pair.bootsOwn':
    'Example Outdoor recommande des chaussures imperméables et isolantes, assez larges pour de grosses chaussettes.',
  'ui.pair.bootsElse':
    'Choisissez des chaussures imperméables et isolantes, puis essayez-les avec de grosses chaussettes.',
  'ui.pair.tentOwn':
    'Pour une première tente, Example Outdoor recommande une tente dôme deux places, légère et facile à monter.',
  'ui.pair.tentElse':
    'Pensez au nombre de personnes et à la saison. Les tentes dôme sont faciles à monter.',
  'ui.rev.loading': 'Lecture de {file}…',
  'ui.rev.loaded': 'Prêt pour l’analyse · {file}',
  'ui.rev.failed':
    'Impossible de charger {file}. Choisissez un autre fichier HTML ou modifiez le code avant l’analyse.',
  'ui.app.local': 'Vos fichiers restent sur cet appareil.',
  'ui.app.unavailable': 'Impossible de charger cet outil.',
  'ui.app.reload': 'Recharger la page',
  'ui.app.loading': 'Chargement de SearchUnveil…',
  'ui.noscript':
    'SearchUnveil fonctionne dans votre navigateur et a besoin de JavaScript. Vos fichiers ne quittent jamais votre appareil.',
  'ui.skip': 'Aller au contenu principal',
  'ui.menu': 'Menu',
  'ui.nav.label': 'Navigation principale',
  'ui.nav.home': 'Vue d’ensemble',
  'ui.nav.search-console': 'Search Console',
  'ui.nav.all-searches': 'Toutes les recherches',
  'ui.nav.page-review': 'Examen de page',
  'ui.nav.visibility': 'Visibilité dans l’IA',
  'ui.visibility.example.title': 'Visibilité dans *l’IA*',
  'ui.visibility.example.open': 'Voir l’exemple de rapport',
  'ui.visibility.example.demo': 'Exemple de rapport',
  'ui.visibility.example.select': 'Choisissez un assistant',
  'ui.visibility.example.answers': '{count} réponses simulées',
  'ui.visibility.metric.visible': 'Réponses où la marque apparaît',
  'ui.visibility.metric.citations': 'Réponses avec un lien vers le site',
  'ui.visibility.metric.page': 'Page la plus citée',
  'ui.visibility.example.compare': 'Comparer les quatre assistants',
  'ui.visibility.example.brand': 'Visibilité',
  'ui.visibility.example.links': 'Liens',
  'ui.visibility.example.simulated':
    'Données simulées. Aucune question n’a été envoyée aux assistants.',
  'ui.visibility.lead':
    'Voyez si les assistants d’IA citent ou nomment votre site quand on leur pose vos questions.',
  'ui.visibility.note':
    'Les données du formulaire sont envoyées au serveur SearchUnveil. OpenRouter transmet les questions aux fournisseurs choisis. Évitez les données personnelles.',
  'ui.visibility.no-server':
    'Cette version de SearchUnveil fonctionne uniquement sur votre appareil. La recherche automatique est désactivée. Testez l’exemple ou collez vos réponses sans clé.',
  'ui.visibility.key': 'Clé de licence',
  'ui.visibility.key.hint':
    'La clé reçue avec votre formule ou votre essai gratuit. Elle commence par su_.',
  'ui.visibility.key.remember': 'La mémoriser sur cet appareil',
  'ui.visibility.key.use': 'Utiliser cette clé',
  'ui.visibility.key.forget': 'Oublier cette clé',
  'ui.visibility.account.plan': 'Votre formule\u00A0: {plan}',
  'ui.visibility.account.month':
    'Il vous reste {remaining, plural, one {# question} other {# questions}} ce mois-ci.',
  'ui.visibility.account.trial-ends': 'Votre essai gratuit se termine le {time}.',
  'ui.visibility.site': 'Votre site',
  'ui.visibility.site.hint': 'Son adresse, par exemple exemple.fr.',
  'ui.visibility.brand': 'Le nom de votre marque',
  'ui.visibility.brand.hint': 'Les réponses nomment parfois une marque sans lien vers elle.',
  'ui.visibility.questions': 'Questions',
  'ui.visibility.questions.hint':
    'Une par ligne, comme on les poserait, jusqu’à 50. Une question compte une fois, quel que soit le nombre d’IA interrogées.',
  'ui.visibility.competitors': 'Concurrents',
  'ui.visibility.competitors.hint':
    'Jusqu’à 5, un par ligne\u00A0: le site, puis une virgule et le nom si vous le souhaitez. Ils ne coûtent rien.',
  'ui.visibility.level': 'Type de vérification',
  'ui.visibility.engines': 'IA à interroger',
  'ui.visibility.model': 'Modèle pour {ai}',
  'ui.visibility.country': 'Pays depuis lequel chercher',
  'ui.visibility.country.hint': 'Deux lettres, comme FR ou US.',
  'ui.visibility.language': 'Langue des questions',
  'ui.visibility.language.hint': 'Un code comme fr, en ou de.',
  'ui.visibility.repeats': 'Nombre de fois où chaque question est posée',
  'ui.visibility.repeats.hint':
    'Les réponses varient d’un essai à l’autre. Poser la question plusieurs fois montre à quelle fréquence vous apparaissez. Chaque fois compte comme une question de plus.',
  'ui.visibility.estimate': 'Voir combien de questions elle utilise',
  'ui.visibility.run': 'Lancer la vérification',
  'ui.visibility.change': 'Modifier la vérification',
  'ui.visibility.running': 'Interrogation des IA en cours. Cela peut prendre une ou deux minutes.',
  'ui.visibility.stop': 'Arrêter',
  'ui.visibility.invalid':
    'Quelque chose ne va pas dans la vérification. Regardez le site, les questions, le pays et la langue.',
  'ui.visibility.too-large':
    'Cette vérification est trop grande pour une seule fois. Posez moins de questions, à moins d’IA ou moins de fois.',
  'ui.visibility.account.trial-ended': 'Votre essai gratuit s’est terminé le {time}.',
  'ui.visibility.too-large.questions':
    '{questions, plural, one {Cette vérification est trop grande pour une seule fois. Avec ces IA et ces répétitions, posez # question au plus à la fois.} other {Cette vérification est trop grande pour une seule fois. Avec ces IA et ces répétitions, posez # questions au plus à la fois.}}',
  'ui.visibility.history.save': 'Enregistrer dans ce navigateur',
  'ui.visibility.history.saved': 'Enregistré dans ce navigateur.',
  'ui.visibility.key.unsaved':
    'La clé n’a pas pu être enregistrée. Elle ne sera utilisée que sur cette page.',
  'ui.visibility.history.full':
    'Le navigateur n’a pas pu enregistrer cette vérification. Téléchargez le résultat pour le conserver.',
  'ui.visibility.problem.site': 'Votre site\u00A0: écrivez son adresse, par exemple exemple.fr.',
  'ui.visibility.problem.brand': 'Le nom de votre marque\u00A0: {max} caractères au plus.',
  'ui.visibility.problem.questions.required': 'Questions\u00A0: écrivez-en au moins une.',
  'ui.visibility.problem.questions.too-many': 'Questions\u00A0: {max} au plus par vérification.',
  'ui.visibility.problem.questions.too-long':
    'La question {index} est trop longue\u00A0: {max} caractères au plus.',
  'ui.visibility.problem.competitors.too-many': 'Concurrents\u00A0: {max} au plus.',
  'ui.visibility.problem.competitor':
    '{code, select, same-as-brand {Le concurrent {index} est votre propre site.} duplicate {Le concurrent {index} figure deux fois.} too-long {Le concurrent {index}\u00A0: son nom est trop long.} other {Le concurrent {index}\u00A0: écrivez l’adresse de son site, par exemple exemple.fr.}}',
  'ui.visibility.problem.engines': 'IA à interroger\u00A0: choisissez-en au moins une.',
  'ui.visibility.problem.country': 'Pays\u00A0: deux lettres, comme FR ou US.',
  'ui.visibility.problem.language': 'Langue des questions\u00A0: un code comme fr ou en.',
  'ui.visibility.error':
    '{reason, select, offline {Le serveur est injoignable. Vérifiez votre connexion et réessayez.} busy {Trop de demandes à la fois. Patientez une minute, puis réessayez.} unavailable {La vérification de visibilité dans l’IA n’est pas disponible sur ce serveur pour le moment.} other {Un problème est survenu sur le serveur. Réessayez.}}',
  'ui.visibility.results': 'Résultats',
  'ui.visibility.presence': '{brand} apparaît dans {rate} des réponses.',
  'ui.visibility.approximate':
    'Les résultats sont approximatifs\u00A0: nous posons les questions par un programme, pas dans les applications que les gens utilisent\u202F; les réponses peuvent donc différer de ce qu’ils voient, et elles changent d’un jour à l’autre.',
  'ui.visibility.basic-note':
    'Une vérification de base\u00A0: les IA n’ont pas cherché sur le web, leurs sources n’ont donc pas été vérifiées.',
  'ui.visibility.brands': 'Votre marque et vos concurrents',
  'ui.visibility.by-engine': 'Votre marque, par IA',
  'ui.visibility.by-question': 'Votre marque, par question',
  'ui.visibility.col.brand': 'Marque',
  'ui.visibility.col.appears': 'Présente',
  'ui.visibility.col.cited': 'Citée',
  'ui.visibility.col.named': 'Nommée',
  'ui.visibility.col.place': 'Meilleure place',
  'ui.visibility.col.ai': 'IA',
  'ui.visibility.col.question': 'Question',
  'ui.visibility.col.site': 'Site',
  'ui.visibility.col.answers': 'Réponses',
  'ui.visibility.col.date': 'Date',
  'ui.visibility.cell':
    '{status, select, cited {Citée} named {Nommée} absent {Absente} other {Pas de réponse}}',
  'ui.visibility.calls':
    '{answered, plural, one {# réponse} other {# réponses}}, {reused} réutilisées des dernières 24 heures, {failed} sans réponse.',
  'ui.visibility.download.json': 'Télécharger la vérification (JSON)',
  'ui.visibility.download.csv': 'Télécharger les réponses (CSV)',
  'ui.visibility.download.pdf': 'Enregistrer en PDF ou imprimer',
  'ui.visibility.history': 'Vérifications précédentes sur cet appareil',
  'ui.visibility.history.show': 'Afficher',
  'ui.visibility.plans': 'Formules',
  'ui.visibility.plans.lead':
    'Une question compte une fois, quel que soit le nombre d’IA interrogées.',
  'ui.visibility.plans.price': 'Prix par mois',
  'ui.visibility.plans.questions': 'Questions par mois',
  'ui.visibility.plans.daily': 'Questions par jour, au plus',
  'ui.visibility.plans.unlimited': 'Sans limite',
  'ui.visibility.plans.models': 'Choix du modèle pour chaque IA',
  'ui.visibility.plans.sites': 'Sites suivis',
  'ui.visibility.plans.history': 'Historique conservé',
  'ui.visibility.plans.months': '{months, plural, one {# mois} other {# mois}}',
  'ui.visibility.plans.weekly': 'Suivi hebdomadaire',
  'ui.visibility.plans.reports': 'Rapports PDF et CSV',
  'ui.visibility.yes': 'Oui',
  'ui.visibility.no': 'Non',
  'ui.visibility.plans.soon':
    'Les offres et les tarifs sont présentés à titre indicatif. Cette page ne prélève aucun paiement et ne lance ni abonnement ni essai.',
  'ui.visibility.loading': 'Vérification de votre clé de licence…',
  'ui.visibility.level.trial':
    'Les vérifications de base ne font pas partie de l’essai gratuit. Toutes les formules les incluent.',
  'ui.nav.mentions': 'Mentions par l’IA',
  'ui.nav.privacy': 'Vos données',
  'ui.language': 'Langue',
  'ui.footer.built-by': 'SearchUnveil · Conçu par Atelance',
  'ui.footer.status': 'En développement. Ce n’est pas une version publique.',
  'ui.footer.privacy':
    'Les fichiers sont analysés dans le navigateur. SearchUnveil n’utilise aucun cookie publicitaire ou de mesure d’audience.',
  'ui.footer.privacy.server':
    'Les fichiers sont analysés localement. Les vérifications en ligne utilisent le serveur.',
  'ui.page-title': '{page} · SearchUnveil',

  'ui.home.now': 'La Terre, en ce moment',
  'ui.home.drag': 'Faites glisser pour la faire tourner',
  'ui.home.report': 'Ouvrir le rapport complet',
  'ui.home.explore': 'Voir les outils',
  'ui.home.rotate': 'Faire tourner la Terre',
  'ui.home.choose': 'Que souhaitez-vous *explorer* ?',
  'ui.home.visibility.title': 'Les IA citent-elles mon site ?',
  'ui.home.eyebrow': 'SEO et visibilité dans l’IA',
  'ui.home.audit': 'Analyser une page',
  'ui.home.demo': 'Voir un exemple',
  'ui.home.visibility':
    'Comparez les mentions et les citations de quatre assistants IA. Découvrez le contenu des futurs abonnements.',
  'ui.home.plans': 'Voir les offres',
  'ui.home.title': 'Voyez comment votre site est *trouvé*',
  'ui.home.lead':
    'Comprenez les évolutions dans Google, corrigez les problèmes de vos pages et suivez les mentions de votre marque dans les réponses des IA.',
  'ui.home.gsc.title': 'Comment mon site se comporte-t-il dans la recherche Google\u202F?',
  'ui.home.gsc.text':
    'Voyez combien de fois votre site est apparu sur Google et combien de clics il a reçus. Sélectionnez une date sur le graphique pour voir les chiffres du jour.',
  'ui.home.gsc.action': 'Analyser une exportation',
  'ui.home.page.title': 'Ma page est-elle facile à trouver\u202F?',
  'ui.home.page.text':
    'Vérifiez le HTML d’une page ou le ZIP de votre site. Chaque recommandation s’appuie sur un constat précis.',
  'ui.home.page.action': 'Examiner une page',
  'ui.home.mentions.title': 'Où l’IA a-t-elle mentionné mon site\u202F?',
  'ui.home.mentions.text':
    'Quand un assistant d’IA nomme votre site ou renvoie vers lui, notez-le ici et retrouvez vos notes résumées par assistant et par mois.',
  'ui.home.mentions.action': 'Ouvrir le journal',
  'ui.home.principles': 'Comment fonctionne *SearchUnveil*',
  'ui.home.principle.local':
    'Chaque examen se fait dans votre navigateur, et les fichiers que vous choisissez ne sont jamais envoyés.',
  'ui.home.principle.evidence': 'Chaque constat montre les éléments sur lesquels il repose.',
  'ui.home.principle.limits':
    'Chaque résultat indique ce que les données ne permettent pas de savoir.',
  'ui.faq.title': 'Questions fréquentes',
  'ui.faq.q1': 'Qu’est-ce que SearchUnveil\u202F?',
  'ui.faq.a1':
    'SearchUnveil montre comment votre site est trouvé. Il explique simplement vos données de la Google Search Console, examine n’importe quelle page web pour repérer les problèmes de recherche et d’accessibilité, et vérifie si des assistants d’IA comme ChatGPT, Gemini, Claude et Perplexity citent votre site ou nomment votre marque.',
  'ui.faq.q2': 'Mes fichiers sont-ils envoyés quelque part\u202F?',
  'ui.faq.a2':
    'Les fichiers et le code HTML collé sont analysés dans le navigateur. Pour examiner une page en ligne, le serveur reçoit son adresse publique et la télécharge.',
  'ui.faq.q3': 'Que vérifie l’examen d’une page\u202F?',
  'ui.faq.a3':
    'Le titre et la description que les gens voient dans les résultats de recherche, la balise d’adresse principale (canonical), la langue de la page, le réglage pour téléphones, les titres, les descriptions d’images, les noms des liens, les données structurées et les aperçus de liens. Pour une adresse, il vérifie aussi la réponse du serveur, le HTTPS et le fichier robots.txt. Chaque constat montre ses preuves et les étapes pour corriger.',
  'ui.faq.q4': 'Comment sortir mes données de la Search Console\u202F?',
  'ui.faq.a4':
    'Dans la Google Search Console, ouvrez le rapport sur les performances, choisissez une période, de préférence les 3 derniers mois, puis Exporter et Télécharger au format CSV. Ouvrez le fichier ZIP dans SearchUnveil\u00A0: il est lu sur votre appareil.',
  'ui.faq.q5': 'Que me dit SearchUnveil sur mes données de la Search Console\u202F?',
  'ui.faq.a5':
    'Comment les clics, les impressions, le taux de clics et la position moyenne ont évolué sur les quatre dernières semaines par rapport aux quatre précédentes, jour de semaine par jour de semaine\u202F; ce qui peut l’expliquer\u202F; et quelles recherches et pages pourraient obtenir plus de clics. Chaque point montre les chiffres sur lesquels il repose et ce qu’il faut vérifier ensuite.',
  'ui.faq.q6': 'Qu’est-ce que la visibilité dans l’IA, et comment la mesurer\u202F?',
  'ui.faq.a6':
    'La visibilité IA indique si une réponse mentionne votre marque ou cite votre site. Vous pouvez comparer vos réponses existantes. La recherche web est distincte de la consultation de quatre assistants. Les résultats peuvent varier.',
  'ui.faq.q7': 'En quoi SearchUnveil diffère-t-il de la Google Search Console\u202F?',
  'ui.faq.a7':
    'La Search Console vous donne les chiffres. SearchUnveil les lit pour vous\u00A0: il dit simplement ce qui a changé, ce qui peut l’expliquer et ce qu’il faut vérifier ensuite, avec les preuves de chaque point. Il ajoute ce que la Search Console ne couvre pas\u00A0: l’examen des pages et les réponses des IA.',
  'ui.faq.q8': 'En quelles langues SearchUnveil est-il disponible\u202F?',
  'ui.faq.a8':
    'En anglais, turc, allemand, espagnol, français, arabe et chinois simplifié, pour l’interface comme pour chaque explication.',
  'ui.faq.q9': 'Qui développe SearchUnveil\u202F?',
  'ui.faq.a9':
    'Atelance développe SearchUnveil. Les fichiers sont analysés sur votre appareil. La rubrique Vos données précise ce que reçoivent les services en ligne.',
  'ui.home.showcase.title': 'Ce que *montre* l’export d’exemple',
  'ui.home.showcase.text':
    'Un site fictif, example.com, analysé dans votre navigateur. Ses dates suivent le calendrier\u00A0: comme dans une vraie exportation, la dernière période se termine quelques jours avant aujourd’hui.',
  'ui.meta.title': 'SearchUnveil\u00A0: votre site vu par la recherche et l’IA',
  'ui.meta.description':
    'Comprenez vos données de la Search Console en mots simples, examinez vos pages pour la recherche et l’accessibilité, et voyez si les IA citent votre site.',
  'ui.meta.image-alt':
    'SearchUnveil — Voyez comment votre site est trouvé. À côté du titre, la Terre vue de l’espace.',
  'ui.home.motion.pause': 'Suspendre le globe',
  'ui.home.motion.play': 'Animer le globe',
  // Places in the photographs
  'ui.photo.atoll': 'Atoll de Tikehau, Polynésie française',
  'ui.photo.bridge': 'Pont Yavuz Sultan Selim, Istanbul',
  'ui.photo.city': 'Istanbul la nuit',
  'ui.photo.coast': 'Lever du soleil sur la côte de Madagascar',
  'ui.photo.crater': 'Lac de cratère du mont Nemrut, Turquie',
  'ui.photo.dunes': 'Dunes du désert du Ténéré, Niger',
  'ui.photo.horizon': 'Lever du soleil sur l’océan Indien',
  'ui.photo.strait': 'Istanbul et le Bosphore',
  'ui.relief.delta': 'Delta du Gange',
  'ui.relief.everest': 'L’Everest et l’Himalaya',
  // All searches
  'ui.searches.lead':
    'Les recherches de votre fichier Search Console\u00A0: la position de votre site dans chacune, combien de fois il a été vu et combien de clics il a reçus.',
  'ui.searches.file': 'Ouvrez votre fichier Search Console',
  'ui.searches.file.text': 'Il suffit du fichier ZIP du rapport sur les performances.',
  'ui.searches.how': 'Où trouver ce fichier\u202F?',
  'ui.searches.another': 'Ouvrir un autre fichier',
  'ui.searches.count': '{count, plural, one {# recherche} other {# recherches}}',
  'ui.searches.shown':
    '{count, plural, one {Recherches affichées\u00A0: {shown} sur #} other {Recherches affichées\u00A0: {shown} sur #}}',
  'ui.searches.unplaced':
    '{count, plural, one {# recherche n’a pas de position sur cette période et n’apparaît donc pas ici.} other {# recherches n’ont pas de position sur cette période et n’apparaissent donc pas ici.}}',
  'ui.searches.nothing': 'Ce fichier ne contient aucune recherche à afficher',
  'ui.searches.no-searches':
    'Soit il ne contient pas de recherches (requêtes), soit il n’indique pas leur position. Exportez à nouveau le rapport sur les performances de la Search Console et ouvrez le fichier ZIP entier.',
  'ui.searches.find': 'Trouver une recherche',
  'ui.searches.choice': 'Quelles recherches',
  'ui.searches.all': 'Toutes',
  'ui.searches.page-one': 'Première page',
  'ui.searches.page-two': 'Deuxième page',
  'ui.searches.fewer': 'Moins de clics que la normale',
  'ui.searches.questions': 'Questions',
  'ui.searches.topic': 'Thème',
  'ui.searches.topic.all': 'Tous les thèmes',
  'ui.searches.topic.own': 'Le nom de votre site',
  'ui.searches.topic.rest': 'Autres recherches',
  'ui.searches.clear': 'Effacer les filtres',
  'ui.searches.none':
    'Aucune recherche ne correspond. Essayez un autre mot ou effacez les filtres.',
  'ui.searches.chart': 'Votre place dans chaque recherche',
  'ui.searches.chart.help':
    'Chaque cercle est une recherche. Les plus grandes sont vues plus souvent, celles de gauche sont mieux placées sur Google.',
  'ui.searches.chart.page-one': 'Première page de Google',
  'ui.searches.chart.later': 'Pages suivantes',
  'ui.searches.chart.less': 'Moins de clics que la normale à cette place',
  'ui.searches.chart.more': 'Plus de clics que la normale à cette place',
  'ui.searches.chart.choose': 'Choisir une recherche, par ordre de position',
  'ui.searches.read':
    '{search}\u00A0: position {position}, {impressions, plural, one {# impression} other {# impressions}}, {clicks, plural, one {# clic} other {# clics}}',
  'ui.searches.tip':
    '{impressions, plural, one {# impression} other {# impressions}} · {clicks, plural, one {# clic} other {# clics}} · position {position}',
  'ui.searches.less': 'Moins que la normale',
  'ui.searches.usual': 'Pas de différence nette',
  'ui.searches.more': 'Plus que la normale',
  'ui.searches.compared':
    '{standing, select, less {Moins de clics que la normale.} more {Plus de clics que la normale.} other {Pas de différence nette avec la normale.}} À cette position, vos recherches ont en général un taux de clics de {usual}.',
  'ui.searches.gap.few':
    'Cette exportation contient trop peu de recherches ou de clics à comparer pour savoir quelle est la normale sur votre site. Exportez une période plus longue depuis la Search Console, par exemple les 6 derniers mois.',
  'ui.searches.gap.alike':
    'Les recherches à comparer sont presque toutes à peu près à la même position. Cette exportation ne montre donc pas quelle est la normale à chaque position.',
  'ui.searches.gap.own':
    'Cette recherche contient le nom de votre site. Elle n’est pas comparée aux autres, car les personnes qui vous cherchent par votre nom cliquent autrement.',
  'ui.searches.gap.alone':
    'Vos autres recherches proches de cette position sont trop peu nombreuses, ou ont été vues trop rarement, pour permettre une comparaison.',
  'ui.searches.gap.wrong':
    'L’exportation indique plus de clics que d’impressions pour cette recherche, elle n’est donc pas comparée.',
  'ui.searches.next': 'Que regarder maintenant\u202F?',
  'ui.searches.next.title':
    'Lisez le titre et la description que Google affiche pour cette recherche. Répondent-ils à ce que la personne a tapé\u202F?',
  'ui.searches.next.answer':
    'Ouvrez la page que Google affiche pour cette recherche. Ses premières lignes répondent-elles à ce que la personne a tapé\u202F?',
  'ui.searches.next.others':
    'Faites cette recherche sur Google et lisez les pages placées au-dessus de la vôtre. Quelles informations donnent-elles qui manquent sur la vôtre\u202F?',
  'ui.searches.next.fine': 'Rien de particulier ici. Regardez d’abord une autre recherche.',
  'ui.searches.missing':
    '{count, plural, one {Environ # clic de moins que la normale à la même position} other {Environ # clics de moins que la normale à la même position}}',
  'ui.searches.rates': 'Taux de clics\u00A0: {rate}, contre {usual} en général',
  'ui.searches.start.how':
    'La normale est calculée à partir de vos propres recherches dans ce fichier. Une recherche figure ici seulement si l’écart n’est probablement pas dû au hasard.',
  'ui.searches.start.own':
    'Les recherches contenant le nom de votre site ne sont pas prises en compte dans ce calcul, car les personnes qui vous cherchent par votre nom cliquent autrement.',
  'ui.searches.start.none':
    'Aucune recherche n’a reçu nettement moins de clics que vos autres recherches à la même position.',
  'ui.searches.list': 'La liste complète',
  'ui.searches.search': 'Recherche (requête)',
  'ui.searches.versus': 'Par rapport à la normale',
  'ui.searches.show-more':
    '{count, plural, one {Afficher # recherche de plus} other {Afficher # recherches de plus}}',
  'ui.searches.limits':
    'La Search Console n’affiche pas les recherches très rares et liste au maximum {limit} recherches.',
  'ui.searches.countries': 'Pays',
  'ui.searches.devices': 'Appareils',
  'ui.searches.country': 'Pays',
  'ui.searches.share': 'Part des clics',
  'ui.searches.desktop': 'Ordinateur',
  'ui.searches.mobile': 'Téléphone',
  'ui.searches.tablet': 'Tablette',
  'ui.searches.no-table':
    'Votre fichier ne contient pas ces données. Ouvrez le fichier ZIP entier de la Search Console, tel que vous l’avez téléchargé.',
  'ui.searches.countries.all':
    '{count, plural, one {# pays en tableau} other {Les # pays en tableau}}',
  'ui.searches.link': 'Voir toutes les recherches',
  'ui.home.searches.title': 'Dans quelles recherches mon site apparaît-il\u202F?',
  'ui.home.searches.text':
    'Voyez sur un seul graphique les recherches de votre fichier Search Console. Celles qui ont reçu moins de clics que d’autres à une position proche sont mises en évidence.',
  'ui.home.searches.action': 'Voir toutes les recherches',
  // End of all searches

  'ui.file.drop': 'ou faites glisser les fichiers ici',

  'ui.gsc.title': 'Ouvrez vos données Search Console',
  'ui.gsc.report': 'Vos données Search Console',
  'ui.gsc.lead':
    'Voyez combien de fois votre site est apparu dans Google, combien de clics il a reçus et ce qui a changé.',
  'ui.gsc.instructions': 'Exporter vos données de performances',
  'ui.gsc.step.report': 'Ouvrez le rapport sur les performances dans Google Search Console.',
  'ui.gsc.step.dates': 'Laissez la période sur les 3 derniers mois.',
  'ui.gsc.step.export':
    'Sélectionnez Exporter, puis Télécharger au format CSV. Un fichier ZIP est téléchargé.',
  'ui.gsc.step.open': 'Ouvrez ce fichier ZIP ici.',
  'ui.gsc.choose': 'Choisir le fichier',
  'ui.gsc.choose.hint': 'Le fichier ZIP de la Search Console, ou les fichiers CSV qu’il contient.',
  'ui.gsc.sample': 'Essayer avec des données d’exemple',
  'ui.gsc.sample.note':
    'Pas de fichier\u202F? Voyez comment cela fonctionne avec les données fictives d’un site d’exemple.',
  'ui.gsc.sample.title': 'Rapport Search Console d’exemple',
  'ui.gsc.sample.own': 'Ouvrir mes fichiers',
  'ui.gsc.sample.badge': 'Données d’exemple',
  'ui.gsc.reading': 'Lecture de vos fichiers…',
  'ui.gsc.ready': 'Analyse prête.',
  'ui.gsc.failed': 'Nous n’avons pas pu lire ces fichiers',
  'ui.gsc.unexpected':
    'Un problème est survenu pendant la lecture des fichiers. Rien n’a été envoyé. Réessayez, ou essayez une autre exportation.',
  'ui.gsc.again': 'Analyser d’autres fichiers',
  'ui.gsc.website': 'Examiner les pages de ce site',
  'ui.gsc.what-happened': 'Ce qui s’est passé',
  'ui.gsc.overview': 'Vue d’ensemble',
  'ui.gsc.covers': 'Période\u00A0: {range}',
  'ui.gsc.previous-value': 'Avant\u00A0: {value}',
  'ui.gsc.findings': 'Constats',
  'ui.gsc.findings.none': 'Aucune évolution ni opportunité ne ressort de cette exportation.',
  'ui.gsc.notes': 'À propos de ces données',
  'ui.gsc.top-queries': 'Principales recherches (requêtes)',
  'ui.gsc.top-pages': 'Principales pages',
  'ui.gsc.files': 'Fichiers lus',
  'ui.gsc.diagnostics': 'Remarques sur vos fichiers',

  'ui.chart.title': '{metric} par jour',
  'ui.chart.description':
    '{metric} pour chaque jour du {start} au {end}. La ligne la plus épaisse montre la moyenne sur 7 jours.',
  'ui.chart.metric': 'Afficher',
  'ui.chart.daily.impressions': 'Impressions par jour',
  'ui.chart.daily.clicks': 'Clics par jour',
  'ui.chart.comparison': 'Total sur {days} jours comparé aux {days} précédents',
  'ui.chart.average': 'Moyenne sur 7 jours',
  'ui.chart.daily.ctr': 'Taux de clics quotidien',
  'ui.chart.daily.position': 'Position moyenne par jour',
  'ui.chart.lower-better': 'Plus le nombre est petit, mieux c’est',
  'ui.chart.incomplete': 'Peut-être incomplet',
  'ui.chart.table': 'Afficher les chiffres dans un tableau',
  'ui.table.date': 'Date',

  'ui.finding.evidence': 'Éléments',
  'ui.finding.limits': 'À garder en tête',
  'ui.finding.next': 'Que faire ensuite',
  'ui.finding.sources': 'Sources',
  'ui.finding.more': 'Limites et sources',
  'ui.finding.new-tab': '(s’ouvre dans un nouvel onglet)',
  'ui.location.line': 'ligne {line}',
  'ui.location.column': 'colonne «\u202F{column}\u202F»',

  'ui.page.title': 'Examen de page',
  'ui.page.lead':
    'Saisissez l’adresse d’un site ou collez le code d’une page (HTML). Chaque constat s’accompagne de ses preuves et de ses sources.',
  'ui.page.mode': 'Que faut-il examiner\u202F?',
  'ui.page.mode.address': 'Une adresse',
  'ui.page.mode.html': 'Du code collé (HTML)',
  'ui.page.address': 'Adresse du site',
  'ui.page.address.hint':
    'Saisissez une adresse publique. Le serveur reçoit cette URL pour télécharger la page. Évitez les liens privés et les clés d’accès.',
  'ui.page.address.no-server':
    'L’examen par adresse nécessite le serveur de SearchUnveil, et cette copie fonctionne sans lui. Vous pouvez toujours coller le HTML de la page.',
  'ui.page.address.invalid': 'Saisissez l’adresse d’un site, par exemple example.com.',
  'ui.page.html': 'Code de la page (HTML)',
  'ui.page.html.hint':
    'Dans la plupart des navigateurs, ouvrez la page, appuyez sur Ctrl+U (⌥⌘U sur Mac), puis sélectionnez tout et copiez.',
  'ui.page.url': 'Adresse de la page',
  'ui.page.url.hint':
    'Nous permet de savoir quels liens restent sur votre site et de vérifier la balise d’adresse principale (canonical). Rien n’est téléchargé.',
  'ui.page.file': 'Ou choisissez un fichier HTML',
  'ui.page.submit': 'Examiner la page',
  'ui.page.sample': 'Essayer une page d’exemple',
  'ui.page.fetching': 'Téléchargement de {address}…',
  'ui.page.no-server.title': 'Cette copie ne peut pas télécharger de pages',
  'ui.page.no-server.steps':
    'Sur un ordinateur, ouvrez {address} dans votre navigateur et appuyez sur Ctrl+U (⌥⌘U sur Mac) pour afficher son code. Copiez-le en entier, puis collez-le sous «\u202FDu code collé (HTML)\u202F».',
  'ui.page.no-server.switch': 'Coller le HTML à la place',
  'ui.page.address.online':
    'L’examen en ligne envoie l’adresse au serveur SearchUnveil dans un nouvel onglet. Évitez les liens privés. Utilisez le HTML pour un examen local.',
  'ui.page.no-server.online':
    'SearchUnveil en ligne le peut\u00A0: il ouvre {address} dans un nouvel onglet et l’examine là-bas, sans rien copier.',
  'ui.page.no-server.open': 'Examiner sur SearchUnveil en ligne',
  'ui.page.fetch.invalid-address':
    'Cela ne ressemble pas à l’adresse d’un site. Essayez par exemple example.com.',
  'ui.page.fetch.blocked-address':
    'Par sécurité, nous ne pouvons télécharger que des sites publics à des adresses Web ordinaires.',
  'ui.page.fetch.unknown-host': 'Aucun site ne répond à cette adresse. Vérifiez l’orthographe.',
  'ui.page.fetch.unreachable':
    'Le site n’a pas répondu. Il est peut-être hors service, ou il refuse les visites automatisées.',
  'ui.page.fetch.timeout': 'Le site a mis trop de temps à répondre. Réessayez dans un instant.',
  'ui.page.fetch.tls':
    'Le certificat de sécurité du site n’a pas pu être vérifié\u202F; la page n’a donc pas été téléchargée.',
  'ui.page.fetch.too-many-redirects':
    'L’adresse redirige trop de fois. Ouvrez-la dans un navigateur pour vérifier.',
  'ui.page.fetch.too-large': 'La page est trop volumineuse pour être examinée.',
  'ui.page.fetch.not-html': 'L’adresse mène à un fichier, pas à une page web.',
  'ui.page.fetch.http-status': 'Le site a répondu avec le code {detail} au lieu de la page.',
  'ui.page.fetch.rate-limited':
    'Trop d’examens en peu de temps. Patientez une minute, puis réessayez.',
  'ui.page.fetch.offline':
    'Le serveur de SearchUnveil est injoignable. Vérifiez votre connexion et réessayez.',
  'ui.page.fetch.failed': 'La page n’a pas pu être téléchargée. Réessayez, ou collez son HTML.',
  'ui.page.results': 'Résultats',
  'ui.page.reviewed': 'Page examinée\u00A0: {url}',
  'ui.page.reviewed-pasted': 'Le code que vous avez fourni a été examiné',
  'ui.page.done': 'Examen prêt.',
  'ui.overview.title': 'Ce que voient les moteurs de recherche',
  'ui.overview.serp': 'Son apparence possible dans Google',
  'ui.overview.serp.note':
    'Google peut raccourcir le titre et la description, ou rédiger les siens à partir de la page.',
  'ui.overview.serp.no-description': 'Aucune description. Google choisira un texte de la page.',
  'ui.overview.page': 'La page',
  'ui.overview.server': 'Le serveur',
  'ui.overview.language': 'Langue',
  'ui.overview.canonical': 'Adresse principale (canonical)',
  'ui.overview.robots': 'Consignes aux moteurs de recherche (robots)',
  'ui.overview.words': 'Nombre de mots',
  'ui.overview.headings': 'Titres de section',
  'ui.overview.images': 'Images',
  'ui.overview.images.value': '{total} · {missing} sans description (texte alternatif)',
  'ui.overview.links': 'Liens',
  'ui.overview.links.value': '{internal} sur ce site · {external} ailleurs',
  'ui.overview.structured-data': 'Données structurées',
  'ui.overview.social': 'Aperçu du lien',
  'ui.overview.social.complete': 'Titre, description et image',
  'ui.overview.social.partial': 'Incomplet',
  'ui.overview.languages': 'Versions linguistiques',
  'ui.overview.none': 'Aucun',
  'ui.overview.not-set': 'Non indiqué',
  'ui.overview.status': 'Code de réponse',
  'ui.overview.final-address': 'Adresse finale',
  'ui.overview.redirects': 'Redirections',
  'ui.overview.time': 'Durée de téléchargement',
  'ui.overview.time.value': '{seconds}\u00A0s',
  'ui.overview.size': 'Taille du HTML',
  'ui.overview.size.value': '{kilobytes}\u00A0Ko',
  'ui.overview.compression': 'Compression',
  'ui.overview.https': 'Connexion sécurisée',
  'ui.overview.https.hsts': 'HTTPS, toujours imposé (HSTS)',
  'ui.overview.https.on': 'HTTPS',
  'ui.overview.https.off': 'Aucune',
  'ui.overview.robots-txt': 'Fichier robots.txt',
  'ui.overview.robots-txt.allows': 'Permet à Google de lire la page',
  'ui.overview.robots-txt.blocks': 'Empêche Google de lire la page',
  'ui.overview.robots-txt.missing': 'Aucun, donc tout est autorisé',
  'ui.overview.robots-txt.unknown': 'Illisible',
  'ui.overview.sitemaps': 'Sitemaps indiqués',
  'ui.overview.outline': 'Plan des titres',
  'ui.overview.outline.empty': 'La page n’a aucun titre de section.',
  'ui.overview.outline.more': '{count, plural, one {et # autre titre} other {et # autres titres}}',
  'ui.analyst.title': 'Analyse experte',
  'ui.analyst.lead':
    'SearchUnveil Analyst, notre propre moteur d’analyse, transforme cet examen en une liste de choses à faire, la plus importante d’abord. Il fonctionne sur votre appareil, instantanément et gratuitement, et chaque point repose sur un élément trouvé sur cette page.',
  'ui.analyst.by': 'Rédigé par SearchUnveil Analyst {version}, sur votre appareil.',
  'ui.analysis.verdict':
    'Bilan\u00A0: {verdict, select, strong {solide} weak {faible} other {correct}}',
  'ui.analysis.priorities': 'Que faire, dans l’ordre',
  'ui.analysis.handoff':
    'Vous pouvez suivre ces étapes vous-même, ou les transmettre à la personne qui crée ou gère votre site.',
  'ui.analysis.why': 'Pourquoi c’est important',
  'ui.analysis.how': 'Comment faire',
  'ui.analysis.evidence': 'S’appuie sur',
  'ui.analysis.impact': 'Effet\u00A0: {level, select, high {fort} low {faible} other {moyen}}',
  'ui.analysis.effort':
    'Effort\u00A0: {level, select, high {important} low {faible} other {moyen}}',
  'ui.analysis.titles': 'Idées de titres',
  'ui.analysis.descriptions': 'Idées de descriptions',
  'ui.analysis.characters': '{count, plural, one {# caractère} other {# caractères}}',
  'ui.analysis.content': 'Sur le contenu',
  'ui.analysis.technical': 'Remarques techniques',
  'ui.analysis.caveats': 'Ce que cette analyse ne peut pas savoir',
  'ui.site.title': 'Examiner un site entier',
  'ui.site.lead':
    'Choisissez un fichier ZIP avec les fichiers de votre site, comme une sauvegarde, ou plusieurs fichiers HTML. Chaque page est examinée sur cet appareil. Les images, les styles et les autres fichiers sont comptés, mais pas lus.',
  'ui.site.url': 'Adresse du site',
  'ui.site.url.hint':
    'Donne à chaque page son adresse, pour que nous sachions quels liens restent sur votre site et vérifiions les balises d’adresse principale (canonical).',
  'ui.site.choose': 'Choisir les fichiers du site',
  'ui.site.files.hint': 'Un fichier ZIP de toute taille, ou des fichiers HTML.',
  'ui.site.preparing': 'Ouverture des fichiers…',
  'ui.site.progress': 'Examen de la page {done} sur {total}…',
  'ui.site.stop': 'Arrêter',
  'ui.site.stopped': 'L’examen a été arrêté.',
  'ui.site.done': 'Examen du site prêt.',
  'ui.site.results': 'Examen du site',
  'ui.site.summary': '{pages, plural, one {# page examinée.} other {# pages examinées.}}',
  'ui.site.other':
    '{count, plural, one {# autre fichier, comme une image ou une feuille de style, n’a pas été examiné.} other {# autres fichiers, comme des images et des feuilles de style, n’ont pas été examinés.}}',
  'ui.site.issues': 'Problèmes les plus fréquents',
  'ui.site.issues.none': 'Aucune page ne demande d’attention ni d’examen plus poussé.',
  'ui.site.issue.pages':
    '{count, plural, one {Sur # page\u00A0:} other {Sur # pages, comme}} {path}',
  'ui.site.issue.list': 'Voir les pages',
  'ui.site.and-more': '{count, plural, one {et # autre page} other {et # autres pages}}',
  'ui.site.pages': 'Pages',
  'ui.site.untitled': 'Sans titre',
  'ui.site.more': '{count, plural, one {Afficher # page de plus} other {Afficher # pages de plus}}',
  'ui.site.skipped': 'Pages qui n’ont pas pu être examinées',
  'ui.site.again': 'Examiner un autre site',

  'ui.mentions.sample': 'Exemple',
  'ui.mentions.local': 'Les entrées restent dans ce navigateur.',
  'ui.mentions.title': 'Journal des mentions par l’IA',
  'ui.mentions.lead':
    'Enregistrez une réponse qui mentionne votre marque. Si elle contient un lien vers votre site, ajoutez l’adresse de la page citée.',
  'ui.mentions.add': 'Ajouter une mention',
  'ui.mentions.edit-title': 'Modifier la mention',
  'ui.mentions.observedOn': 'Date de l’observation',
  'ui.mentions.assistant': 'Assistant IA',
  'ui.mentions.assistant.hint': 'Autre assistant',
  'ui.mentions.kind': 'Type',
  'ui.mentions.citedUrl': 'Page de votre site citée',
  'ui.mentions.citedUrl.hint': 'Obligatoire si la réponse renvoyait vers votre site.',
  'ui.mentions.prompt': 'Ce qui a été demandé',
  'ui.mentions.excerpt': 'Ce que disait la réponse',
  'ui.mentions.evidenceUrl': 'Lien vers la réponse',
  'ui.mentions.evidenceUrl.hint':
    'Un lien de partage de la conversation, si l’assistant en propose un.',
  'ui.mentions.method': 'Comment vous l’avez vue',
  'ui.mentions.certainty': 'Quel est votre degré de certitude\u202F?',
  'ui.mentions.notes': 'Notes',
  'ui.mentions.optional': 'facultatif',
  'ui.mentions.save': 'Enregistrer la mention',
  'ui.mentions.update': 'Enregistrer les modifications',
  'ui.mentions.cancel': 'Annuler',
  'ui.mentions.saved': 'Mention enregistrée.',
  'ui.mentions.deleted': 'Mention supprimée.',
  'ui.mentions.fix': 'Veuillez corriger les champs signalés ci-dessous.',
  'ui.mentions.list': 'Mentions enregistrées',
  'ui.mentions.empty': 'Aucune mention enregistrée pour le moment.',
  'ui.mentions.edit': 'Modifier',
  'ui.mentions.delete': 'Supprimer',
  'ui.mentions.delete.confirm': 'Supprimer cette mention\u202F? Cette action est irréversible.',
  'ui.mentions.summary': 'Synthèse',
  'ui.mentions.total': 'Mentions enregistrées',
  'ui.mentions.citations': 'Avec un lien vers votre site',
  'ui.mentions.uncertain': 'Marquées comme incertaines',
  'ui.mentions.period': 'Première et dernière observation',
  'ui.mentions.by-assistant': 'Par assistant',
  'ui.mentions.by-month': 'Par mois',
  'ui.mentions.cited-pages': 'Pages les plus citées',
  'ui.mentions.count': 'Mentions',
  'ui.mentions.export': 'Conserver une copie',
  'ui.mentions.export.json': 'Télécharger le journal (JSON)',
  'ui.mentions.export.csv': 'Télécharger pour un tableur (CSV)',
  'ui.mentions.import': 'Importer un journal',
  'ui.mentions.imported':
    '{count, plural, one {# mention importée.} other {# mentions importées.}}',
  'ui.mentions.clear': 'Supprimer toutes les mentions',
  'ui.mentions.clear.confirm':
    '{count, plural, one {Supprimer la seule mention de ce navigateur\u202F? Téléchargez d’abord une copie si vous souhaitez la conserver.} other {Supprimer les # mentions de ce navigateur\u202F? Téléchargez d’abord une copie si vous souhaitez les conserver.}}',
  'ui.mentions.storage-error':
    'Ce navigateur ne nous a pas permis d’enregistrer. La navigation privée ou un stockage plein peuvent en être la cause. Téléchargez une copie pour ne rien perdre.',

  'ui.privacy.private-input':
    'Aucun envoi. Retirez les données privées, par exemple les adresses e-mail, numéros de téléphone ou de pièce d’identité et clés d’accès, puis réessayez.',
  'ui.privacy.local': 'Sur cet appareil',
  'ui.privacy.online': 'Services en ligne',
  'ui.privacy.exa': 'Confidentialité chez Exa',
  'ui.privacy.exa-terms': 'Conditions d’utilisation d’Exa',
  'ui.privacy.host-title': 'Au chargement de la page',
  'ui.privacy.host':
    'Pour fournir et sécuriser le site, l’hébergeur peut traiter l’adresse IP, le chemin demandé, l’heure et des informations sur le navigateur. Les cookies de connexion et les journaux techniques relèvent de sa politique.',
  'ui.privacy.sites': 'Confidentialité chez OpenAI',
  'ui.privacy.router': 'Confidentialité chez OpenRouter',
  'ui.privacy.services':
    'Chaque service externe applique ses propres règles et traite les contenus que vous décidez de lui envoyer.',
  'ui.privacy.scope':
    'Seules les données SearchUnveil de ce navigateur sont effacées. Les fichiers téléchargés et les données des prestataires ne sont pas concernés.',
  'ui.privacy.failed':
    'L’effacement complet n’a pas pu être confirmé. Vérifiez les paramètres de données du site dans le navigateur.',
  'ui.privacy.contact': 'Contact et notice de confidentialité',
  'ui.privacy.preview':
    'L’identité et les coordonnées du responsable du traitement ne sont pas encore publiées dans cet aperçu privé. Ne saisissez pas de données personnelles dans les requêtes en ligne.',
  'ui.privacy.rights': 'Vos droits et vos demandes',
  'ui.privacy.kvkk':
    'Si la loi turque n° 6698 s’applique, vous pouvez demander si vos données sont traitées, à quelles fins, si leur usage y correspond et qui les reçoit dans le pays ou à l’étranger. Vous pouvez demander leur rectification, sous conditions leur effacement ou destruction, et la notification des destinataires. Vous pouvez contester les conséquences défavorables d’une analyse exclusivement automatisée et demander réparation en cas de traitement illicite.',
  'ui.privacy.apply':
    'Adressez-vous d’abord au responsable du traitement par un moyen prévu par la loi. Le délai de réponse est de 30 jours maximum. Évitez de publier des données personnelles sur les forums d’aide.',
  'ui.privacy.rights-link': 'Droits en droit turc',
  'ui.privacy.complaint': 'Réclamations et délais',
  'ui.privacy.usage': 'Conditions d’utilisation',
  'ui.privacy.responsibility':
    'Analysez uniquement des contenus que vous êtes autorisé à utiliser. Les recherches et réponses IA peuvent comporter des erreurs. Vérifiez la source d’origine. L’analyse ne garantit ni le classement ni la visibilité.',
  'ui.privacy.title': 'Vos données',
  'ui.privacy.lead': 'Quelles données restent sur cet appareil et lesquelles sont partagées ?',
  'ui.privacy.lead.server':
    'L’analyse des fichiers est locale. Les contrôles d’URL et d’IA utilisent le serveur.',
  'ui.privacy.address':
    'Le serveur reçoit votre adresse web et demande la page et le fichier robots.txt au site. Utilisez des URL publiques uniquement.',
  'ui.privacy.visibility':
    'Pour les contrôles sous licence, le serveur vérifie la clé, comptabilise l’usage et traite le formulaire pour comparer les résultats. OpenRouter transmet la question, le choix du modèle et, pour la recherche web, le pays sélectionné au fournisseur. Le traitement peut avoir lieu à l’étranger. Une réponse peut resservir sur le même compte pendant 24 heures au maximum. Le navigateur conserve les dix derniers rapports que vous choisissez d’enregistrer et la clé uniquement si vous le demandez.',
  'ui.privacy.network.server':
    'Cet outil ne peut se connecter qu’à son propre serveur. La recherche en direct s’ouvre séparément.',
  'ui.privacy.files':
    'Les exports Search Console et les fichiers HTML et ZIP sont traités en mémoire dans cet onglet. SearchUnveil ne les envoie pas au serveur.',
  'ui.privacy.stored':
    'Le choix de langue et les mentions enregistrées restent dans le stockage local de ce site pour les retrouver plus tard, jusqu’à leur effacement par vous ou votre navigateur.',
  'ui.privacy.network':
    'Si vous ouvrez l’examen en ligne, l’URL est envoyée au serveur SearchUnveil dans un nouvel onglet. Elle peut apparaître dans l’historique ou les journaux techniques. Évitez les liens privés.',
  'ui.privacy.tracking':
    'SearchUnveil n’utilise aucun cookie publicitaire ou de mesure d’audience. Les autres personnes qui partagent ce navigateur peuvent lire vos données.',
  'ui.privacy.clear': 'Effacer les données locales',
  'ui.privacy.clear.confirm':
    'Effacer de ce navigateur la langue choisie, les mentions, les contrôles enregistrés et toute clé mémorisée ?',
  'ui.privacy.cleared': 'Les données locales de SearchUnveil ont été effacées de ce navigateur.',

  'ui.not-found.title': 'Page introuvable',
  'ui.not-found.back': 'Aller à la vue d’ensemble',
};
