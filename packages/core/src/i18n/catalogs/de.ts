import type { CoreCatalog } from './en.ts';

/** Deutsch (Sie-Form). Anführungszeichen „…“, geschützte Leerzeichen vor Prozent- und Maßeinheiten. */
export const de: CoreCatalog = {
  'status.attention': 'Braucht Aufmerksamkeit',
  'status.review': 'Einen Blick wert',
  'status.good': 'Sieht gut aus',
  'status.info': 'Gut zu wissen',

  'metric.clicks': 'Klicks',
  'metric.impressions': 'Impressionen',
  'metric.ctr': 'Klickrate',
  'metric.position': 'Durchschnittliche Position',
  'metric.clicks.help': 'Wie oft Menschen aus der Google-Suche auf Ihre Website geklickt haben.',
  'metric.impressions.help':
    'Wie oft ein Link zu Ihrer Website in Suchergebnissen erschien, die jemand gesehen hat.',
  'metric.ctr.help':
    'Wie oft jemand geklickt hat, von je 100 Malen, die Ihre Website in Suchergebnissen erschien.',
  'metric.position.help':
    'Wo Ihre Website in den Ergebnissen meist erschien. Eine kleinere Zahl ist besser: 1 ist ganz oben.',

  'evidence.recent-period': 'Aktueller Zeitraum',
  'evidence.previous-period': 'Vorheriger Zeitraum',
  'evidence.period': '{range}',
  'evidence.change': 'Veränderung',
  'evidence.first-day': 'Erster Tag',
  'evidence.last-day': 'Letzter Tag',
  'evidence.impressions-on': 'Impressionen am {day}',
  'evidence.typical-impressions': 'Typischer Tag',
  'evidence.head-breaker': 'Element an falscher Stelle',
  'evidence.title': 'Seitentitel',
  'evidence.description': 'Beschreibung für Suchergebnisse',
  'evidence.viewport': 'Handy-Einstellung (viewport)',
  'evidence.canonical': 'Hauptadressen-Tag (canonical)',
  'evidence.heading': 'Überschrift',
  'evidence.heading-level': 'h{level}',
  'evidence.status': 'Antwortcode des Servers',
  'evidence.final-address': 'Endgültige Adresse',
  'evidence.redirect': 'Weiterleitungen',
  'evidence.header': 'Anweisung des Servers',
  'evidence.robots-rule': 'robots.txt-Regel',
  'evidence.response-time': 'Antwortzeit (Sekunden)',
  'table.query': 'Suchanfrage',
  'table.page': 'Seite',
  'table.text': '{text}',
  'table.typical-ctr': 'Typisch für Ihre Website',
  'table.primary-period': 'Hauptzeitraum',
  'table.comparison-period': 'Vergleichszeitraum',
  'table.tag': 'Tag',
  'table.image': 'Bild',
  'table.link': 'Link',

  'ref.gsc-metrics': 'Search Console-Hilfe: was Impressionen, Position und Klicks bedeuten',
  'ref.gsc-performance': 'Search Console-Hilfe: Leistungsbericht',
  'ref.title-links': 'Google Search Central: Titellinks beeinflussen',
  'ref.snippets': 'Google Search Central: Snippets und Meta-Beschreibungen',
  'ref.robots-meta': 'Google Search Central: Robots-Meta-Tag',
  'ref.canonical': 'Google Search Central: kanonische URLs',
  'ref.hreflang': 'Google Search Central: lokalisierte Versionen von Seiten',
  'ref.structured-data': 'Google Search Central: Einführung in strukturierte Daten',
  'ref.rich-results-test': 'Google-Test für Rich-Suchergebnisse',
  'ref.images': 'Google Search Central: Best Practices für Bilder',
  'ref.valid-metadata': 'Google Search Central: gültige Seitenmetadaten verwenden',
  'ref.crawlable-links': 'Google Search Central: crawlbare Links',
  'ref.wcag-language': 'WCAG 2.2: Sprache der Seite (3.1.1)',
  'ref.wcag-non-text': 'WCAG 2.2: Nicht-Text-Inhalt (1.1.1)',
  'ref.wcag-resize': 'WCAG 2.2: Textgröße ändern (1.4.4)',
  'ref.wcag-link-purpose': 'WCAG 2.2: Linkzweck (2.4.4)',
  'ref.wcag-structure': 'WCAG 2.2: Info und Beziehungen (1.3.1)',
  'ref.viewport': 'MDN: das Viewport-Meta-Tag',
  'ref.open-graph': 'Das Open-Graph-Protokoll',
  'ref.robots-txt': 'Google Search Central: Einführung in robots.txt',
  'ref.http-status': 'Google Search Central: HTTP-Statuscodes und Netzwerkfehler',
  'ref.https': 'web.dev: Warum HTTPS wichtig ist',

  'gsc.headline.method':
    'Wir haben {current} mit {previous} verglichen und dabei jeden Tag dem gleichen Wochentag gegenübergestellt.',
  'gsc.headline.up-up': 'Mehr Menschen haben Ihre Seiten gefunden und besucht.',
  'gsc.headline.up-flat':
    'Mehr Menschen haben geklickt, während Ihre Seiten etwa gleich oft erschienen.',
  'gsc.headline.up-down': 'Die Klicks sind gestiegen, obwohl Ihre Seiten seltener erschienen.',
  'gsc.headline.flat-up':
    'Ihre Seiten erschienen häufiger in der Suche, aber die Klicks blieben etwa gleich.',
  'gsc.headline.flat-flat':
    'Ihre Seiten erschienen etwa so oft wie zuvor und bekamen etwa gleich viele Klicks.',
  'gsc.headline.flat-down': 'Ihre Seiten erschienen seltener, aber die Klicks blieben etwa gleich.',
  'gsc.headline.down-up': 'Ihre Seiten erschienen häufiger, aber weniger Menschen haben geklickt.',
  'gsc.headline.down-flat':
    'Weniger Menschen haben geklickt, während Ihre Seiten etwa gleich oft erschienen.',
  'gsc.headline.down-down': 'Ihre Seiten erschienen seltener und erhielten weniger Klicks.',
  'gsc.headline.impressions-up':
    'Ihre Seiten erschienen häufiger in der Suche. Für einen Vergleich gibt es noch zu wenige Klicks.',
  'gsc.headline.impressions-flat':
    'Ihre Seiten erschienen etwa so oft wie zuvor. Für einen Vergleich gibt es noch zu wenige Klicks.',
  'gsc.headline.impressions-down':
    'Ihre Seiten erschienen seltener in der Suche. Für einen Vergleich gibt es noch zu wenige Klicks.',
  'gsc.headline.insufficient':
    'Es gibt noch nicht genug Suchdaten, um Zeiträume verlässlich zu vergleichen.',

  'gsc.check.growth-drivers':
    'Finden Sie die Seiten und Suchbegriffe (Suchanfragen) hinter dem Wachstum, und halten Sie diese Seiten korrekt und aktuell.',
  'gsc.check.queries-gained':
    'Vergleichen Sie die Suchbegriffe (Suchanfragen) beider Zeiträume: Bei welchen erschienen Ihre Seiten häufiger, und passen sie zu dem, was Ihre Seiten bieten?',
  'gsc.check.titles':
    'Prüfen Sie Titel und Beschreibungen der betroffenen Seiten. Diese lesen Menschen, bevor sie entscheiden, ob sie klicken.',
  'gsc.check.position-shift':
    'Sehen Sie sich die durchschnittliche Position an. Wenn Ihre Seiten bei neuen Suchanfragen erscheinen, stehen sie meist weit unten in den Ergebnissen, wo nur wenige klicken. Ist die Zahl gestiegen, etwa von 8 auf 12, erklärt das wahrscheinlich, warum Ihre Seiten öfter erschienen, aber nicht öfter angeklickt wurden.',
  'gsc.check.lost-visibility':
    'Finden Sie die Seiten und Suchbegriffe (Suchanfragen), die Impressionen verloren haben. Prüfen Sie, ob diese Seiten noch öffnen und nichts Suchmaschinen anweist, sie wegzulassen.',
  'gsc.check.site-changes':
    'Denken Sie an kürzliche Änderungen an der Website, etwa ein Redesign, verschobene oder gelöschte Seiten oder neue Regeln in Ihrer robots.txt.',
  'gsc.check.seasonality':
    'Vergleichen Sie mit denselben Wochen des Vorjahres. Das Interesse an vielen Themen schwankt mit den Jahreszeiten.',
  'gsc.check.serp-features':
    'Suchen Sie selbst nach Ihren wichtigsten Suchanfragen. Anzeigen, Videos oder KI-generierte Antworten auf der Ergebnisseite können Klicks abziehen.',
  'gsc.check.opportunities':
    'Unten finden Sie Chancen für Suchanfragen und Seiten, die mehr Klicks erzielen könnten.',
  'gsc.check.export-longer':
    'Exportieren Sie einen längeren Zeitraum aus der Search Console, am besten die letzten 3 Monate, für ein klareres Bild.',
  'gsc.check.focused-page':
    'Sorgen Sie dafür, dass jeweils eine klare, aktuelle Seite die Suchanfrage beantwortet, und verlinken Sie sie von verwandten Seiten.',
  'gsc.check.search-intent':
    'Suchen Sie nach den Suchanfragen, bei denen diese Seiten erscheinen, und prüfen Sie, ob die Seiten beantworten, was Menschen wissen wollen.',

  'gsc.change.clicks.up': 'Die Klicks sind um {change} auf {current} gestiegen.',
  'gsc.change.clicks.down': 'Die Klicks sind um {change} auf {current} gesunken.',
  'gsc.change.clicks.flat': 'Die Klicks blieben mit {current} etwa gleich.',
  'gsc.change.clicks.started': 'Die Klicks stiegen von null auf {current}.',
  'gsc.change.impressions.up': 'Die Impressionen sind um {change} auf {current} gestiegen.',
  'gsc.change.impressions.down': 'Die Impressionen sind um {change} auf {current} gesunken.',
  'gsc.change.impressions.flat': 'Die Impressionen blieben mit {current} etwa gleich.',
  'gsc.change.impressions.started': 'Die Impressionen stiegen von null auf {current}.',
  'gsc.change.ctr.up': 'Die Klickrate stieg von {previous} auf {current}.',
  'gsc.change.ctr.down': 'Die Klickrate sank von {previous} auf {current}.',
  'gsc.change.ctr.flat': 'Die Klickrate blieb mit {current} etwa gleich.',
  'gsc.change.position.better':
    'Die durchschnittliche Position hat sich von {previous} auf {current} verbessert.',
  'gsc.change.position.worse':
    'Die durchschnittliche Position hat sich von {previous} auf {current} verschlechtert.',
  'gsc.change.position.flat': 'Die durchschnittliche Position blieb mit {current} etwa gleich.',
  'gsc.daybyday.higher':
    'Der Wert lag an {count} von {days} Tagen höher als am gleichen Wochentag des vorherigen Zeitraums.',
  'gsc.daybyday.lower':
    'Der Wert lag an {count} von {days} Tagen niedriger als am gleichen Wochentag des vorherigen Zeitraums.',
  'gsc.daybyday.uneven':
    'Von Tag zu Tag war die Veränderung ungleichmäßig ({higher} Tage höher, {lower} Tage niedriger). Wenige Tage könnten also den Großteil erklären.',

  'gsc.limit.weekday-matching':
    'Jeder Zeitraum umfasst ganze Wochen, sodass Muster von Werktagen und Wochenenden den Vergleich nicht verzerren.',
  'gsc.limit.ctr-features':
    'Die Klickrate hängt auch davon ab, was die Ergebnisseite sonst zeigt, etwa Anzeigen, Videos oder KI-generierte Antworten.',
  'gsc.limit.position-mix':
    'Die durchschnittliche Position ändert sich auch, wenn sich die Mischung der Suchanfragen ändert, nicht nur, wenn sich Rankings bewegen.',
  'gsc.limit.position-average':
    'Die durchschnittliche Position fasst viele Suchvorgänge zusammen. In einzelnen Suchen kann eine Seite höher oder tiefer erscheinen.',

  'gsc.opportunity.low-ctr.query':
    '{count, plural, one {# Suchanfrage erhält} other {# Suchanfragen erhalten}} weniger Klicks als ähnliche Ergebnisse',
  'gsc.opportunity.low-ctr.page':
    '{count, plural, one {# Seite erhält} other {# Seiten erhalten}} weniger Klicks als ähnliche Ergebnisse',
  'gsc.opportunity.low-ctr.summary':
    'Sie erscheinen unter den ersten zehn Ergebnissen, doch ihre Klickrate erreicht nicht einmal {share} dessen, was Ihre anderen Ergebnisse an ähnlicher Position erzielen.',
  'gsc.opportunity.near-top.query':
    '{count, plural, one {# Suchanfrage rankt} other {# Suchanfragen ranken}} knapp hinter den ersten zehn',
  'gsc.opportunity.near-top.page':
    '{count, plural, one {# Seite rankt} other {# Seiten ranken}} knapp hinter den ersten zehn',
  'gsc.opportunity.near-top.summary':
    'Ihre durchschnittliche Position liegt zwischen {from} und {to}, und sie werden oft gesucht. Eine bessere Seite dazu könnte es unter die ersten zehn schaffen, wo die meisten Klicks stattfinden.',
  'gsc.opportunity.zero-click-pages':
    '{count, plural, one {# Seite wird gesehen, aber nie angeklickt} other {# Seiten werden gesehen, aber nie angeklickt}}',
  'gsc.opportunity.zero-click-pages.summary':
    'Jede erschien mindestens {min}-mal in Suchergebnissen, ohne einen einzigen Klick.',
  'gsc.movers.gains':
    '{kind, select, page {Seiten} other {Suchanfragen}} mit den größten Zuwächsen bei Klicks',
  'gsc.movers.losses':
    '{kind, select, page {Seiten} other {Suchanfragen}} mit den größten Verlusten bei Klicks',

  'gsc.note.no-dates':
    'Dieser Export enthält keine Tagesdaten, daher können keine Trends gezeigt werden.',
  'gsc.note.short-range':
    'Dieser Export umfasst {days, plural, one {# Tag} other {# Tage}}: zu kurz, um zwei Zeiträume zu vergleichen.',
  'gsc.note.missing-days':
    '{count, plural, one {Für # Tag fehlen Daten} other {Für # Tage fehlen Daten}}',
  'gsc.note.missing-days.summary':
    'Tage ohne Zeile hatten meist keine Impressionen. Wir haben sie als null gezählt.',
  'gsc.note.incomplete-days':
    '{count, plural, one {Der letzte Tag wirkt unvollständig} other {Die letzten # Tage wirken unvollständig}}',
  'gsc.note.incomplete-days.summary':
    'Die Search Console verarbeitet aktuelle Daten möglicherweise noch. Wir haben {count, plural, one {diesen Tag} other {diese Tage}} beim Vergleich ausgelassen.',
  'gsc.note.anonymized-queries': 'Die Tabelle „Suchanfragen“ deckt {share} aller Klicks ab',
  'gsc.note.anonymized-queries.summary':
    'Die Search Console listet seltene Suchanfragen zum Schutz der Privatsphäre nicht auf und exportiert höchstens {limit} Zeilen. Die Summen der Tabelle „Suchanfragen“ sind daher niedriger als die Summen im Diagramm.',
  'gsc.note.row-limit':
    '{kind, select, query {Die Tabelle „Suchanfragen“} page {Die Tabelle „Seiten“} country {Die Tabelle „Länder“} other {Eine Tabelle}} hat {limit} Zeilen erreicht',
  'gsc.note.row-limit.summary':
    'Das ist das Exportlimit der Search Console, daher fehlen möglicherweise seltenere {kind, select, query {Suchanfragen} page {Seiten} country {Länder} other {Zeilen}}.',
  'gsc.note.partial-totals':
    'Die Summen stammen aus der Tabelle {kind, select, query {„Suchanfragen“} page {„Seiten“} country {„Länder“} device {„Geräte“} other {des Exports}}',
  'gsc.note.partial-totals.summary':
    '{kind, select, query {Seltene Suchanfragen werden aus Datenschutzgründen ausgeblendet, daher liegen diese Summen unter den tatsächlichen Summen Ihrer Website.} page {Wenn mehrere Ihrer Seiten in derselben Suche erscheinen, zählt jede einzeln. Diese Summen können daher von den Summen Ihrer Website abweichen.} other {Sie können von den Summen Ihrer Website abweichen. Fügen Sie für vollständige Summen die Tabelle mit den Tagesdaten hinzu.}}',
  'gsc.note.comparison-export': 'Dieser Export vergleicht „{primary}“ mit „{comparison}“.',
  'gsc.note.comparison-export.unlabeled': 'Dieser Export vergleicht zwei Zeiträume.',
  'gsc.note.filters': 'Export-Einstellungen',

  'page.limit.source':
    'Wir haben den Seitencode geprüft, den Sie uns gegeben haben. Text, den ein Programm (JavaScript) nach dem Öffnen der Seite hinzufügt, ist nicht enthalten.',
  'page.limit.scope':
    'Die Einstellungen Ihres Servers, Ihre robots.txt, die Geschwindigkeit und Links von anderen Websites zählen ebenfalls für die Suche. Sie sind nicht Teil dieser Prüfung.',
  'page.limit.width':
    'Suchergebnisse messen die Länge in Pixeln, nicht in Zeichen; das ist also eine Schätzung.',
  'page.head.ok': 'Die wichtigen Tags stehen alle an ihrem Platz, am Anfang des Seitencodes',
  'page.head.broken':
    '{count, plural, one {# wichtiges Tag steht} other {# wichtige Tags stehen}} im falschen Teil des Seitencodes',
  'page.head.broken.summary':
    'Der Anfang des Seitencodes, der <head>-Bereich, enthält die Tags für Suchmaschinen. Vor {count, plural, one {diesem Tag} other {diesen Tags}} steht dort etwas, das zur sichtbaren Seite gehört. Browser beenden den <head> deshalb zu früh, und Suchmaschinen ignorieren {count, plural, one {es} other {sie}}.',
  'page.head.noscript':
    '{count, plural, one {# Tag wird} other {# Tags werden}} wegen eines noscript-Blocks womöglich ignoriert',
  'page.head.noscript.summary':
    'Ein noscript-Block (Inhalt für Browser, die keine Programme ausführen) enthält im <head>-Bereich ein Bild oder Ähnliches. Werkzeuge, die kein JavaScript ausführen, hören dort auf, den <head> zu lesen. Normale Browser sind nicht betroffen.',
  'page.check.head':
    'Verschieben Sie das fehl platzierte Element nach unten in die sichtbare Seite (den <body>), oder setzen Sie diese Tags darüber.',
  'page.check.noscript':
    'Verschieben Sie den noscript-Block ans Ende des <head>-Bereichs, hinter die wichtigen Tags.',
  'page.robots.noindex': 'Die Seite bittet Suchmaschinen, sie nicht in den Ergebnissen zu zeigen',
  'page.robots.noindex.summary':
    'Seiten mit einem noindex-Tag erscheinen nie in Suchergebnissen. Für private oder doppelte Seiten ist das richtig, überall sonst ein teurer Fehler.',
  'page.check.robots':
    'Soll diese Seite in der Suche erscheinen, entfernen Sie noindex aus dem robots-Tag im <head>-Bereich, oder schalten Sie „Vor Suchmaschinen verbergen“ in den Einstellungen Ihrer Website aus.',
  'page.robots.nofollow': 'Die Seite bittet Suchmaschinen, ihren Links nicht zu folgen',
  'page.robots.nofollow.summary':
    'Suchmaschinen nutzen die Links dieser Seite nicht, um Ihre anderen Seiten zu finden.',
  'page.robots.limited': 'Die Seite schränkt ein, wie Suchmaschinen sie zeigen dürfen',
  'page.robots.limited.summary':
    'Regeln wie nosnippet oder max-snippet bestimmen, wie viel von der Seite in Suchergebnissen erscheint.',
  'page.robots.indexable': 'Nichts im Code der Seite versteckt sie vor der Suche',
  'page.robots.indexable.summary':
    'Wir haben kein noindex-Tag gefunden. Eine solche Anweisung kann auch aus den Einstellungen Ihres Servers oder aus Ihrer robots.txt kommen; die zeigt der Seitencode nicht.',
  'page.title.why':
    'Der Titel ist der blaue Link, den Menschen in Suchergebnissen anklicken, und der Name der Seite im Browser-Tab.',
  'page.check.title':
    'Schreiben Sie einen kurzen Titel, der sagt, was die Seite bietet, mit den wichtigsten Wörtern zuerst. Geben Sie jeder Seite einen eigenen Titel.',
  'page.title.missing': 'Die Seite hat keinen Titel',
  'page.title.empty': 'Der Titel der Seite ist leer',
  'page.title.multiple': 'Die Seite hat {count} Titel',
  'page.title.multiple.summary':
    'Browser nehmen den ersten, Suchmaschinen können jeden davon wählen. Behalten Sie genau einen.',
  'page.title.short': 'Der Titel ist sehr kurz',
  'page.title.short.summary':
    'Ein Titel wie „Startseite“ sagt Menschen nicht, was die Seite bietet.',
  'page.title.long': 'Der Titel wird in Suchergebnissen womöglich abgeschnitten',
  'page.title.long.summary':
    'Er ist etwa {length} Zeichen lang. Suchergebnisse zeigen meist etwa {fit}, bevor sie ihn abschneiden.',
  'page.title.ok': 'Der Titel ist vorhanden und sinnvoll lang',
  'page.description.why':
    'Das ist der kurze Text unter dem blauen Link in den Suchergebnissen. Er ist freiwillig, und Google schreibt oft einen eigenen, aber ein guter hilft Menschen, Ihre Seite zu wählen.',
  'page.check.description':
    'Schreiben Sie ein oder zwei Sätze, die jemandem in den Suchergebnissen sagen, warum sich ein Klick auf Ihre Seite lohnt.',
  'page.description.missing':
    'Die Seite hat keine Beschreibung für Suchergebnisse (Meta-Beschreibung)',
  'page.description.empty': 'Die Beschreibung für Suchergebnisse ist leer',
  'page.description.multiple': 'Die Seite hat {count} Beschreibungen für Suchergebnisse',
  'page.description.multiple.summary': 'Behalten Sie genau eine, damit klar ist, welche gilt.',
  'page.description.long': 'Die Beschreibung wird in Suchergebnissen womöglich abgeschnitten',
  'page.description.long.summary':
    'Sie ist etwa {length} Zeichen lang. Unter den Link passen meist etwa {fit}.',
  'page.description.ok': 'Die Seite hat eine Beschreibung für Suchergebnisse',
  'page.lang.missing': 'Die Seite sagt nicht, in welcher Sprache sie ist',
  'page.lang.invalid': 'Der Sprachcode {value} ist ungültig',
  'page.lang.why':
    'Screenreader brauchen sie, um den Text mit der richtigen Aussprache vorzulesen, und Browser, um eine Übersetzung anzubieten.',
  'page.check.lang':
    'Ergänzen Sie die Sprache im ersten Tag des Seitencodes, zum Beispiel <html lang="de"> für Deutsch oder <html lang="en"> für Englisch.',
  'page.lang.ok': 'Die Seite gibt ihre Sprache an: {value}',
  'page.viewport.missing': 'Die Seite ist nicht für Smartphones eingerichtet',
  'page.viewport.why':
    'Ohne die Handy-Einstellung (das viewport-Tag) zeigen Handys die Seite verkleinert, wie eine winzige Desktop-Seite. Google schaut vor allem auf die Handy-Version von Seiten.',
  'page.check.viewport':
    'Fügen Sie diese Zeile in den <head>-Bereich ganz oben im Code der Seite ein: <meta name="viewport" content="width=device-width, initial-scale=1">',
  'page.viewport.zoom-blocked': 'Die Seite verhindert, dass Besucher vergrößern',
  'page.viewport.zoom-blocked.summary':
    'Menschen mit Sehschwäche vergrößern, um zu lesen, und diese Seite verhindert das.',
  'page.check.zoom':
    'Entfernen Sie in der Handy-Einstellung (dem viewport-Tag) user-scalable=no und jedes maximum-scale unter 2.',
  'page.viewport.ok': 'Die Seite ist für Smartphones eingerichtet',
  'page.canonical.missing': 'Die Seite hat kein Hauptadressen-Tag (canonical)',
  'page.canonical.missing.summary':
    'Für die meisten Seiten ist das in Ordnung. Öffnet dieselbe Seite unter mehreren Adressen, sagt dieses Tag Suchmaschinen, welche die richtige ist.',
  'page.canonical.multiple':
    'Die Seite hat {count} Hauptadressen-Tags (canonical), die sich widersprechen',
  'page.canonical.multiple.summary':
    'Zeigen diese Tags auf verschiedene Adressen, ignorieren Suchmaschinen womöglich alle.',
  'page.canonical.invalid':
    'Das Hauptadressen-Tag (canonical) enthält {href}, und das ist keine gültige Adresse',
  'page.canonical.relative':
    'Das Hauptadressen-Tag (canonical) enthält eine unvollständige Adresse',
  'page.canonical.relative.summary':
    'Eine unvollständige Adresse funktioniert, aber eine vollständige mit https:// vermeidet Fehler, und Google empfiehlt sie.',
  'page.canonical.other-site':
    'Das Hauptadressen-Tag (canonical) zeigt auf eine andere Website: {host}',
  'page.canonical.other-site.summary':
    'Suchmaschinen zeigen womöglich die Seite jener Website statt Ihrer. Richtig ist das nur, wenn diese Seite eine Kopie davon ist.',
  'page.canonical.other-page': 'Das Hauptadressen-Tag (canonical) zeigt auf eine andere Seite',
  'page.canonical.other-page.summary':
    'Suchmaschinen behandeln diese Seite womöglich als Kopie und zeigen stattdessen die andere.',
  'page.canonical.self': 'Das Hauptadressen-Tag (canonical) zeigt auf diese Seite',
  'page.canonical.present': 'Die Seite hat ein Hauptadressen-Tag (canonical)',
  'page.h1.missing': 'Die Seite hat keine Hauptüberschrift (h1)',
  'page.h1.why':
    'Die Hauptüberschrift sagt jedem Besucher, auch Menschen mit Screenreader, worum es auf der Seite geht.',
  'page.h1.multiple': 'Die Seite hat {count} Hauptüberschriften (h1)',
  'page.h1.multiple.summary':
    'Das ist erlaubt, aber eine einzige Hauptüberschrift macht die Seite meist klarer.',
  'page.headings.skipped': 'Die Überschriften lassen eine Ebene aus: von h{from} zu h{to}',
  'page.headings.skipped.summary':
    'Viele Menschen mit Screenreader bewegen sich wie in einem Inhaltsverzeichnis von Überschrift zu Überschrift. Eine ausgelassene Ebene wirkt, als fehle etwas.',
  'page.headings.empty':
    '{count, plural, one {# Überschrift ist} other {# Überschriften sind}} leer',
  'page.headings.empty.summary':
    'Screenreader kündigen diese Überschriften an, aber sie sagen nichts.',
  'page.headings.ok':
    '{count, plural, one {Die Überschrift bildet} other {Die # Überschriften bilden}} eine klare Gliederung',
  'page.images.missing-alt':
    '{count, plural, one {# Bild hat} other {# Bilder haben}} keine Beschreibung (Alternativtext)',
  'page.images.missing-alt.summary':
    'Menschen, die die Bilder nicht sehen, und Suchmaschinen wissen nicht, was darauf ist.',
  'page.check.alt':
    'Beschreiben Sie jedes Bild mit ein paar Wörtern im Alternativtext. Lassen Sie ihn bei reiner Dekoration leer.',
  'page.images.ok':
    '{count, plural, one {Das Bild hat} other {Alle # Bilder haben}} eine Beschreibung (Alternativtext)',
  'page.links.unnamed': '{count, plural, one {# Link hat} other {# Links haben}} keinen Text',
  'page.links.unnamed.summary':
    'Screenreader lesen diese Links vor, ohne zu sagen, wohin sie führen.',
  'page.check.link-names':
    'Geben Sie jedem Link ein paar sichtbare Wörter. Ist ein Link nur ein Symbol, geben Sie ihm einen versteckten Namen (aria-label).',
  'page.links.javascript':
    '{count, plural, one {# Link startet} other {# Links starten}} ein Programm, statt auf eine Adresse zu zeigen',
  'page.links.javascript.summary':
    'Suchmaschinen können diesen Links nicht folgen und finden die Seiten dahinter womöglich nicht.',
  'page.check.links-javascript':
    'Tragen Sie in jeden dieser Links eine echte Adresse ein, zum Beispiel href="/kontakt".',
  'page.links.summary':
    '{total, plural, =0 {Die Seite enthält keine Links} one {Die Seite verlinkt auf # Adresse: {internal} auf dieser Website und {external} anderswo} other {Die Seite verlinkt auf # Adressen: {internal} auf dieser Website und {external} anderswo}}',
  'page.links.nofollow':
    '{count, plural, one {# Link ist} other {# Links sind}} mit nofollow markiert: Suchmaschinen werden gebeten, {count, plural, one {ihm} other {ihnen}} nicht zu folgen.',
  'page.structured-data.invalid':
    '{count, plural, one {# Block strukturierter Daten ist} other {# Blöcke strukturierter Daten sind}} nicht lesbar',
  'page.structured-data.invalid.summary':
    'Strukturierte Daten sind Code, der Ihre Seite für Suchmaschinen beschreibt; enthält er Fehler, wird er ignoriert. Der Test für Rich-Suchergebnisse von Google zeigt die Fehler.',
  'page.structured-data.found': 'Die Seite enthält strukturierte Daten: {types}',
  'page.structured-data.untyped':
    'Die Seite enthält strukturierte Daten, die nicht sagen, was sie beschreiben',
  'page.structured-data.found.summary':
    'Wir haben geprüft, dass sie lesbar sind. Ob sie Ihrem Suchergebnis Extras wie Sterne oder Preise geben können, zeigt der Test für Rich-Suchergebnisse von Google.',
  'page.hreflang.invalid': 'Einige Sprach-Tags (hreflang) verwenden ungültige Codes: {values}',
  'page.hreflang.invalid.summary':
    'Suchmaschinen ignorieren Sprach-Tags mit Codes, die sie nicht kennen. Der Code für das Vereinigte Königreich ist GB, nicht UK.',
  'page.hreflang.no-self': 'Die Sprach-Tags (hreflang) enthalten diese Seite nicht',
  'page.hreflang.no-self.summary':
    'Jede Sprachversion sollte sich selbst ebenso aufführen wie die anderen.',
  'page.hreflang.ok':
    'Die Seite listet {count, plural, one {# Sprachversion} other {# Sprachversionen}} auf',
  'page.hreflang.limit':
    'Wir können nur diese Seite prüfen. Jede Seite, die sie aufführt, muss diese Seite ebenfalls aufführen, sonst ignorieren Suchmaschinen die Tags.',
  'page.charset.missing': 'Die Seite sagt nicht, wie ihre Buchstaben kodiert sind',
  'page.charset.missing.summary':
    'Sagt Ihr Server es nicht, raten Browser womöglich falsch und zeigen Buchstaben wie ä oder ß als seltsame Zeichen.',
  'page.check.charset':
    'Fügen Sie <meta charset="utf-8"> als erste Zeile in den <head>-Bereich ganz oben im Code der Seite ein.',
  'page.charset.legacy': 'Die Seite verwendet für ihre Buchstaben die ältere Kodierung {value}',
  'page.charset.legacy.summary':
    'UTF-8 ist der Standard im Web: Es umfasst die Buchstaben aller Sprachen.',
  'page.charset.ok': 'Die Seite verwendet UTF-8, ihre Buchstaben erscheinen also richtig',
  'page.social.missing': 'Geteilte Links sehen womöglich unvollständig aus: {tags} fehlen',
  'page.social.missing.summary':
    'WhatsApp, soziale Netzwerke und Chat-Apps bauen Link-Vorschauen aus diesen Tags (Open Graph): einen Titel, einen kurzen Text und ein Bild. Auf Ihre Platzierung in Suchergebnissen wirken sie sich nicht aus.',
  'page.social.ok': 'Die Seite hat Tags für Link-Vorschauen',
  'page.limit.fetched':
    'Wir haben den Seitencode geprüft, den Ihr Server für diese Adresse gesendet hat. Text, den ein Programm (JavaScript) nach dem Öffnen der Seite hinzufügt, ist nicht enthalten.',
  'page.limit.scope.fetched':
    'Ladegeschwindigkeit und Links von anderen Websites sind für die Suche ebenfalls wichtig. Sie sind nicht Teil dieser Prüfung.',

  'http.status': 'Der Server hat statt der Seite mit dem Code {status} geantwortet',
  'http.status.summary':
    'Suchmaschinen zeigen nur Seiten, die normal öffnen (Code 200). Fehlercodes wie 404 „nicht gefunden“ und Weiterleitungen halten diese Adresse aus den Suchergebnissen fern.',
  'http.check.status':
    'Öffnen Sie die Adresse in Ihrem Browser. Erscheint die Seite nicht, prüfen Sie die Einstellungen Ihrer Website für diese Adresse, oder fragen Sie Ihren Hosting-Anbieter.',
  'http.https': 'Die Seite läuft nicht über eine sichere Verbindung (HTTPS)',
  'http.https.summary':
    'Browser zeigen neben Seiten ohne HTTPS „Nicht sicher“ an, und Suchmaschinen bevorzugen die sichere Version einer Seite.',
  'http.check.https':
    'Aktivieren Sie in Ihrem Hosting-Konto ein SSL-Zertifikat (oft kostenlos), und sorgen Sie dafür, dass jede http://-Adresse automatisch ihre https://-Version öffnet.',
  'http.x-robots-tag':
    'Der Server weist Suchmaschinen an, die Seite nicht in den Ergebnissen zu zeigen',
  'http.x-robots-tag.summary':
    'Ihr Server schickt diese Anweisung mit der Seite in einem versteckten Header (X-Robots-Tag). Sie steht deshalb nicht im Seitencode und wird leicht übersehen.',
  'http.check.x-robots-tag':
    'Soll diese Seite in der Suche erscheinen, entfernen Sie noindex aus der Einstellung X-Robots-Tag in Ihren Server-, Hosting- oder CDN-Einstellungen, oder bitten Sie die Person, die sie verwaltet.',
  'http.robots-txt': 'Ihre robots.txt hindert Suchmaschinen daran, diese Seite zu lesen',
  'http.robots-txt.summary':
    'robots.txt ist die Datei, die Suchmaschinen sagt, welche Seiten sie besuchen dürfen. Google liest die gesperrten Seiten nicht und sieht deshalb den Inhalt dieser Seite nicht.',
  'http.check.robots-txt':
    'Soll diese Seite in der Suche erscheinen, löschen Sie die Regel aus der robots.txt, oder ändern Sie sie so, dass sie nur sperrt, was Sie verbergen wollen.',
  'http.robots-txt.unreadable': 'Wir konnten die robots.txt Ihrer Website nicht öffnen',
  'http.robots-txt.unreadable.summary':
    'Zeigt die robots.txt einen Serverfehler, hört Google auf, Ihre ganze Website zu lesen, bis die Datei wieder öffnet. Prüfen Sie, dass sie öffnet.',
  'http.redirects':
    'Die Adresse leitet Besucher {count, plural, one {einmal} other {#-mal}} weiter, bevor die Seite öffnet',
  'http.redirects.summary':
    'Jede Weiterleitung ist ein zusätzlicher Schritt, der die Seite für Besucher und Suchmaschinen verlangsamt. Verlinken Sie direkt auf die endgültige Adresse.',
  'http.ok': 'Der Server liefert die Seite ohne Probleme',
  'http.ok.summary':
    'Sie öffnet normal über eine sichere Verbindung (HTTPS), und weder Ihre robots.txt noch die Einstellungen Ihres Servers halten Suchmaschinen fern.',

  'analyst.do.status': 'Sorgen Sie dafür, dass diese Adresse die Seite öffnet',
  'analyst.do.status.how':
    'Als wir diese Adresse geöffnet haben, hat der Server statt der Seite mit dem Code {status} geantwortet.\n1. Ist die Seite umgezogen, leiten Sie die alte Adresse dauerhaft auf die neue weiter (301).\n2. Wurde die Seite versehentlich gelöscht, stellen Sie sie wieder her.\n3. Meldet der Server einen Fehler, bitten Sie Ihren Hosting-Anbieter, ihn zu prüfen.',
  'analyst.do.https': 'Stellen Sie die Website auf eine sichere Verbindung um (HTTPS)',
  'analyst.do.https.how':
    '1. Aktivieren Sie in Ihrem Hosting-Konto ein SSL-Zertifikat. Viele Anbieter stellen es kostenlos bereit (Let’s Encrypt).\n2. Sorgen Sie dafür, dass jede http://-Adresse automatisch ihre https://-Version öffnet (301-Weiterleitung).\n3. Verwenden Sie die sichere Adresse in Ihrer Sitemap und im Hauptadressen-Tag der Seite (canonical): {url}',
  'analyst.do.header-noindex': 'Verhindern Sie, dass der Server die Seite vor der Suche versteckt',
  'analyst.do.header-noindex.how':
    'Die Anweisung Ihres Servers lautet: {header}.\n1. Suchen Sie sie in Ihren Server-, Hosting- oder CDN-Einstellungen (ein CDN ist ein Dienst wie Cloudflare), oder fragen Sie die Person, die sie verwaltet.\n2. Entfernen Sie daraus das Wort noindex.\n3. Prüfen Sie die Seite hier danach noch einmal.',
  'analyst.do.robots-txt': 'Lassen Sie Suchmaschinen diese Seite lesen',
  'analyst.do.robots-txt.how':
    'Die Regel {rule} in Ihrer robots.txt sperrt {path}.\n1. Öffnen Sie die Datei robots.txt im Hauptverzeichnis Ihrer Website oder die passende Einstellung in den SEO-Optionen Ihrer Website.\n2. Löschen Sie diese Zeile, oder ändern Sie sie so, dass sie nur die Seiten sperrt, die Sie wirklich verbergen wollen.',
  'analyst.do.robots-txt-error': 'Sorgen Sie dafür, dass Ihre robots.txt ohne Fehler öffnet',
  'analyst.do.robots-txt-error.how':
    'Öffnen Sie {url} in Ihrem Browser.\n1. Die Datei sollte schnell öffnen und eine kurze Liste von Regeln zeigen.\n2. Brauchen Sie keine Regeln, ist auch eine Seite „nicht gefunden“ (404) in Ordnung.\n3. Sie darf nie einen Serverfehler zeigen. Tut sie es, bitten Sie Ihren Hosting-Anbieter um Hilfe.',
  'analyst.do.redirects': 'Verlinken Sie direkt auf die endgültige Adresse',
  'analyst.do.redirects.how':
    '1. Verwenden Sie in Menüs, Links, Sitemap und im Hauptadressen-Tag der Seite (canonical) die endgültige Adresse: {url}\n2. Lassen Sie jede alte Adresse in einem Schritt direkt dorthin führen.',
  'analyst.do.noindex': 'Lassen Sie Suchmaschinen die Seite anzeigen',
  'analyst.do.noindex.how':
    '1. Suchen Sie das robots-Tag im `<head>`-Bereich ganz oben im Code der Seite oder die Option „Vor Suchmaschinen verbergen“ in den Einstellungen Ihrer Website.\n2. Ändern Sie das Tag in {snippet}, oder schalten Sie die Option aus.',
  'analyst.do.nofollow': 'Entscheiden Sie, ob Suchmaschinen den Links dieser Seite folgen sollen',
  'analyst.do.nofollow.how':
    'Sollen Suchmaschinen den Links dieser Seite folgen, entfernen Sie nofollow aus dem robots-Tag im `<head>`-Bereich ganz oben im Code der Seite.',
  'analyst.do.head': 'Holen Sie die wichtigen Tags zurück an den Anfang des Codes',
  'analyst.do.head.how':
    '1. Suchen Sie das Element, das unten als Beleg genannt ist.\n2. Verschieben Sie es aus dem `<head>` in die sichtbare Seite (den `<body>`), unter die title-, meta- und link-Tags.',
  'analyst.do.title-missing': 'Geben Sie der Seite einen Titel',
  'analyst.do.title-missing.how':
    '1. Fügen Sie diese Zeile in den `<head>`-Bereich ganz oben im Code der Seite ein, oder tragen Sie sie in das Feld „Titel“ in den Einstellungen Ihrer Website ein: {snippet}\n2. {suggested, select, yes {Passen Sie die Wörter an Ihren eigenen Ton an.} other {Schreiben Sie anstelle von … in höchstens etwa 60 Zeichen, was die Seite bietet.}}',
  'analyst.do.title': 'Schreiben Sie den Seitentitel neu',
  'analyst.do.title.how':
    '1. Nennen Sie zuerst, was die Seite bietet, und Ihre Marke am Ende.\n2. Bleiben Sie unter etwa 60 Zeichen, sonst wird er in Suchergebnissen abgeschnitten.{suggested, select, yes {\nZum Beispiel: {snippet}} other {}}',
  'analyst.do.description': 'Schreiben Sie eine kurze Beschreibung für Suchergebnisse',
  'analyst.do.description.how':
    '1. Fügen Sie diese Zeile in den `<head>`-Bereich ganz oben im Code der Seite ein, oder tragen Sie sie in das Feld „Beschreibung“ in den Einstellungen Ihrer Website ein: {snippet}\n2. {suggested, select, yes {Passen Sie die Wörter an Ihren eigenen Ton an.} other {Schreiben Sie anstelle von … ein, zwei Sätze, die zeigen, warum sich ein Klick auf die Seite lohnt.}}',
  'analyst.do.lang': 'Sagen Sie Browsern, in welcher Sprache die Seite ist',
  'analyst.do.lang.how':
    'Machen Sie das erste Tag im Code der Seite zu {snippet}. In vielen Baukästen heißt das die Einstellung „Sprache der Website“.',
  'analyst.do.language-mismatch': 'Geben Sie die Sprache an, in der der Text wirklich steht',
  'analyst.do.language-mismatch.how':
    'Die Seite gibt an, sie sei auf {declaredLanguage}, ihr Text ist aber auf {detectedLanguage}. Ändern Sie das erste Tag im Code der Seite in {snippet}.',
  'analyst.do.viewport': 'Passen Sie die Seite an Handy-Bildschirme an',
  'analyst.do.viewport.how':
    '1. Suchen Sie im `<head>`-Bereich ganz oben im Code der Seite die Zeile, die mit `<meta name="viewport"` beginnt. Fehlt sie, fügen Sie diese ein: {snippet}\n2. Steht in dieser Zeile user-scalable=no oder ein maximum-scale unter 2, entfernen Sie diesen Teil, damit Besucher vergrößern können.',
  'analyst.do.zoom': 'Lassen Sie Besucher vergrößern',
  'analyst.do.canonical': 'Korrigieren Sie das Hauptadressen-Tag (canonical)',
  'analyst.do.canonical.how':
    'Öffnet eine Seite unter mehreren Adressen, sagt dieses Tag Suchmaschinen, welche die richtige ist.\n1. Behalten Sie genau ein solches Tag im `<head>`-Bereich ganz oben im Code der Seite.\n2. Tragen Sie darin die vollständige Adresse ein, die Menschen in Suchergebnissen sehen sollen: {snippet}',
  'analyst.do.h1': 'Geben Sie der Seite eine Hauptüberschrift',
  'analyst.do.h1.how':
    'Die Hauptüberschrift ist der große Titel oben auf der Seite; im Code heißt sie h1.\nFügen Sie oben eine hinzu, die sagt, was die Seite bietet, zum Beispiel {snippet}.',
  'analyst.do.generic-heading': 'Lassen Sie die Hauptüberschrift sagen, was die Seite bietet',
  'analyst.do.generic-heading.how':
    '„{heading}“ könnte die Überschrift jeder Website sein. Schreiben Sie stattdessen, worum es auf dieser Seite geht, zum Beispiel {snippet}.',
  'analyst.do.heading-order': 'Bringen Sie die Überschriften in die richtige Reihenfolge',
  'analyst.do.heading-order.how':
    'Überschriften funktionieren wie ein Inhaltsverzeichnis: zuerst die Hauptüberschrift (h1), dann Abschnittsüberschriften (h2), dann Unterüberschriften innerhalb eines Abschnitts (h3).\nGeben Sie jedem Abschnitt eine h2 und jedem Teil eines Abschnitts eine h3, ohne eine Ebene auszulassen.',
  'analyst.do.heading-empty': 'Füllen oder entfernen Sie leere Überschriften',
  'analyst.do.heading-empty.how':
    'Schreiben Sie in jede leere Überschrift ein paar Wörter, oder löschen Sie sie, wenn sie nur Abstand schafft.',
  'analyst.do.alt': 'Beschreiben Sie die wichtigen Bilder',
  'analyst.do.alt.how':
    '{count, plural, one {# Bild braucht} other {# Bilder brauchen}} eine Beschreibung (Alternativtext).\n1. Schreiben Sie zu jedem Bild ein paar Wörter dazu, was es zeigt, zum Beispiel „rote Laufschuhe, Seitenansicht“.\n2. Ist ein Bild nur Dekoration, lassen Sie seine Beschreibung leer.\nBeginnen Sie mit {examples}.',
  'analyst.do.link-names': 'Geben Sie jedem Link einen Namen',
  'analyst.do.link-names.how':
    '{count, plural, one {# Link braucht} other {# Links brauchen}} einen Namen.\n1. Geben Sie jedem Link ein paar sichtbare Wörter, zum Beispiel „Unsere Preise ansehen“.\n2. Ist ein Link nur ein Symbol, geben Sie ihm einen versteckten Namen für Screenreader, zum Beispiel `aria-label="Instagram"`.\nBeginnen Sie mit {examples}.',
  'analyst.do.crawlable': 'Verwenden Sie echte Adressen in Links',
  'analyst.do.crawlable.how':
    'Diese Links starten ein kleines Programm (javascript:), statt auf eine Adresse zu zeigen.\nMachen Sie aus jedem einen normalen Link mit der Adresse der Seite, die er öffnet, zum Beispiel `href="/kontakt"`.',
  'analyst.do.structured-data': 'Korrigieren Sie die strukturierten Daten',
  'analyst.do.structured-data.how':
    '1. Öffnen Sie den Test für Rich-Suchergebnisse von Google: search.google.com/test/rich-results\n2. Geben Sie die Adresse der Seite ein, und beheben Sie die Fehler, die er auflistet.\n3. Testen Sie erneut, bis keine Fehler mehr übrig sind.',
  'analyst.do.hreflang': 'Verbinden Sie die Sprachversionen Ihrer Seite',
  'analyst.do.hreflang.how':
    'Sprach-Tags (hreflang) sagen Suchmaschinen, welche Version Ihrer Seite sie Menschen mit welcher Sprache zeigen sollen.\n1. Verwenden Sie Standardcodes: de für Deutsch, de-AT für österreichisches Deutsch, en für Englisch.\n2. Führen Sie im `<head>`-Bereich jeder Version alle Versionen auf, die Seite selbst eingeschlossen.\n3. Setzen Sie dieselbe Liste auf jede Seite, die darin steht, damit die Versionen aufeinander verweisen.',
  'analyst.do.charset': 'Sorgen Sie dafür, dass Buchstaben richtig erscheinen (UTF-8)',
  'analyst.do.charset.how':
    'Machen Sie diese Zeile zur ersten im `<head>`-Bereich ganz oben im Code der Seite: {snippet}',
  'analyst.do.social': 'Fügen Sie Tags für Link-Vorschauen hinzu',
  'analyst.do.social.how':
    'Fügen Sie diese Zeilen in den `<head>`-Bereich ganz oben im Code der Seite ein, und tragen Sie dann Ihren eigenen Titel, Text und die Adresse Ihres Bildes ein: {snippet}',
  'analyst.do.thin': 'Erzählen Sie mehr über Ihr Angebot',
  'analyst.do.thin.how':
    'Ergänzen Sie mit eigenen Worten:\n1. Was Sie anbieten.\n2. Für wen es ist.\n3. Wo Sie sind, falls das wichtig ist.\n4. Was Besucher als Nächstes tun sollen, zum Beispiel anrufen, buchen oder kaufen.',
  'analyst.why.language-mismatch':
    'Screenreader lesen den Text in der Sprache vor, die die Seite nennt, und Browser bieten damit eine Übersetzung an.',
  'analyst.why.generic-heading':
    'Die Hauptüberschrift sagt Besuchern und Suchmaschinen, worum es auf der Seite geht. Eine Begrüßung wie „Willkommen“ sagt ihnen nichts.',
  'analyst.why.generic-title':
    '„{title}“ könnte der Titel jeder Seite sein, und der Titel ist das Erste, was Menschen in Suchergebnissen lesen.',
  'analyst.why.thin':
    'Suchmaschinen und Besucher verstehen eine Seite über ihre Wörter. Bei sehr wenig Text erkennen sie nicht, was Sie anbieten.',
  'analyst.evidence.declared': 'Angegebene Sprache',
  'analyst.evidence.detected': 'Sprache des Texts',
  'analyst.evidence.words': 'Anzahl der Wörter',
  'analyst.note.topic-title':
    'Die Seite spricht am meisten über „{topic}“, ihr Titel erwähnt es aber nicht. Überlegen Sie, es aufzunehmen.',
  'analyst.note.topic-h1':
    'Die Hauptüberschrift erwähnt „{topic}“ nicht, das Hauptthema der Seite.',
  'analyst.note.topic-description': 'Die Beschreibung für Suchergebnisse erwähnt „{topic}“ nicht.',
  'analyst.note.brand':
    'Der Titel enthält Ihre Marke „{brand}“ nicht. Steht sie am Ende, erkennen Menschen Sie in Suchergebnissen.',
  'analyst.note.thin':
    'Der Text ist recht kurz ({words} Wörter). Achten Sie darauf, dass er die Fragen Ihrer Kunden beantwortet.',
  'analyst.note.long-sentences':
    'Sätze haben im Schnitt {average} Wörter. Kürzere Sätze lesen sich leichter, besonders auf dem Smartphone.',
  'analyst.note.same-title-description':
    'Titel und Beschreibung sagen dasselbe. Nutzen Sie die Beschreibung für Details, etwa Preise, Orte oder was Sie besonders macht.',
  'analyst.note.description-short':
    'Die Beschreibung ist kurz ({count} Zeichen). Es ist Platz für einen weiteren Satz, der Lust aufs Klicken macht.',
  'analyst.note.headings-few':
    'Die Seite hat keine Abschnittsüberschriften. Überschriften helfen Besuchern beim Überfliegen und zeigen Suchmaschinen, wie die Seite aufgebaut ist.',
  'analyst.note.internal-links':
    'Die Seite verlinkt keine andere Seite Ihrer Website. Links zu verwandten Seiten helfen Besuchern und Suchmaschinen, sie zu finden.',
  'analyst.note.contact':
    'Die Seite zeigt Kontaktdaten. Strukturierte Daten vom Typ LocalBusiness oder Organization können Ihr Unternehmen für Suchmaschinen beschreiben: Name, Adresse, Telefonnummer und Öffnungszeiten.',
  'analyst.note.prices':
    'Die Seite nennt Preise. Strukturierte Daten vom Typ Product oder Offer können sie für Suchmaschinen beschreiben; dann können sie auch in Suchergebnissen erscheinen.',
  'analyst.note.slow':
    'Der Server brauchte {seconds} Sekunden, um die Seite zu senden. Ziel ist deutlich unter einer Sekunde: Fragen Sie Ihren Hosting-Anbieter nach Caching oder schnellerem Hosting.',
  'analyst.note.compression':
    'Der Code der Seite ({kilobytes} KB) wird unkomprimiert gesendet. Komprimierung (gzip oder Brotli) auf dem Server macht ihn kleiner und schneller; Ihr Hosting-Anbieter kann sie einschalten.',
  'analyst.note.heavy':
    'Allein der Code der Seite ist {kilobytes} KB groß, und große Seiten öffnen auf Handys langsam. Suchen Sie nach Daten oder Skripten, die in die Seite geschrieben sind und in eigene Dateien passen würden.',
  'analyst.note.hsts':
    'Die sichere Verbindung (HTTPS) funktioniert, aber der Server sagt Browsern nicht, sie immer zu nutzen. Ihr Hosting-Anbieter kann diese Einstellung (HSTS) einschalten.',
  'analyst.note.sitemap':
    'Ihre robots.txt sagt nicht, wo Ihre Sitemap ist (die Liste all Ihrer Seiten). Fügen Sie eine Zeile wie „Sitemap: https://example.com/sitemap.xml“ mit Ihrer eigenen Adresse hinzu, damit Suchmaschinen jede Seite finden.',
  'analyst.caveat.scope':
    'Diese Analyse liest nur diese Seite. Sie sieht nicht Ihre Platzierungen, Ihre Mitbewerber, Links von anderen Websites oder wie schnell sich die Seite auf einem Handy anfühlt.',
  'analyst.caveat.pasted':
    'Weil Sie den Code der Seite eingefügt haben, konnten wir nicht prüfen, wie Ihr Server antwortet, und auch nicht Ihre robots.txt.',
  'analyst.caveat.little-text':
    'Der Code der Seite enthält sehr wenig Text. Fügt ein Programm (JavaScript) den Text erst später ein, sehen Suchmaschinen womöglich weniger als Ihre Besucher.',
  'analyst.caveat.no-language':
    'Wir konnten die Sprache der Seite nicht an ihrem Text erkennen und haben die Prüfungen übersprungen, die ihre Wörter lesen.',
  'analyst.caveat.ideas':
    'Die Vorschläge für Titel und Beschreibung entstehen aus den Wörtern der Seite selbst. Passen Sie sie an, damit sie nach Ihnen klingen.',
  'analyst.summary.strong':
    'Die Seite ist in gutem Zustand: Nichts, was wir gefunden haben, hält sie aus der Suche fern, und die Grundlagen stimmen.',
  'analyst.summary.fair':
    'Die Seite ist auffindbar, aber {count, plural, one {# Problem bremst} other {# Probleme bremsen}} sie.',
  'analyst.summary.weak':
    '{count, plural, one {# ernstes Problem kann} other {# ernste Probleme können}} verhindern, dass Menschen diese Seite finden oder nutzen.',
  'analyst.summary.blocked':
    'Im Moment wird Suchmaschinen gesagt, diese Seite nicht zu zeigen, oder sie erreichen sie nicht.',
  'analyst.summary.topic': 'Ihr Text handelt vor allem von „{topic}“.',
  'analyst.summary.start': 'Beginnen Sie damit: {action}.',
  'analyst.summary.done':
    'Nichts Dringendes ist mehr offen. Halten Sie den Text aktuell, und prüfen Sie die Seite nach Änderungen noch einmal.',

  'mentions.kind.citation': 'Mit Link zitiert',
  'mentions.kind.mention': 'Ohne Link genannt',
  'mentions.method.own-check': 'Ich habe den Assistenten selbst gefragt',
  'mentions.method.shared-with-me': 'Jemand hat es mit mir geteilt',
  'mentions.method.screenshot': 'Aus einem Screenshot',
  'mentions.method.other': 'Auf anderem Weg',
  'mentions.certainty.confirmed': 'Bestätigt',
  'mentions.certainty.uncertain': 'Unsicher',
  'mentions.error.required': 'Dieses Feld ist erforderlich.',
  'mentions.error.too-long': 'Verwenden Sie höchstens {max} Zeichen.',
  'mentions.error.invalid-url':
    'Geben Sie eine vollständige Webadresse ein, die mit https:// oder http:// beginnt.',
  'mentions.error.invalid-date': 'Geben Sie ein gültiges Datum ein.',
  'mentions.error.future-date': 'Das Datum darf nicht in der Zukunft liegen.',
  'mentions.error.invalid-choice': 'Wählen Sie eine der Optionen.',
  'mentions.limit.scope':
    'Das sind die Erwähnungen, die Sie erfasst haben. Sie zeigen, wo Sie Ihre Website gesehen haben, nicht, wie oft KI-Assistenten sie insgesamt erwähnen.',

  // AI visibility check
  'visibility.approximate': 'Ungefähre Sichtbarkeit',
  'visibility.approximate.why':
    'Wir stellen die Fragen über ein Programm, nicht in den Apps, die Menschen nutzen. Die Antworten können daher von dem abweichen, was Menschen sehen, und sie ändern sich von Tag zu Tag. Lesen Sie diese Ergebnisse als Schätzung, nicht als Messung.',
  'visibility.paid-tools': 'Diese Prüfung nutzt kostenpflichtige Tools auf {provider}.',
  'visibility.cost.calls':
    '{questions, plural, one {# Frage} other {# Fragen}} × {engines, plural, one {# KI} other {# KIs}} × {repeats, plural, one {# Durchgang} other {# Durchgänge}} = {calls, plural, one {# Aufruf} other {# Aufrufe}}',
  'visibility.cost.estimate':
    'Geschätzte Kosten: {calls, plural, one {# Aufruf} other {# Aufrufe}}, etwa {amount}.',
  'visibility.cost.unpriced':
    '{calls, plural, one {Für # Aufruf ist kein Preis angegeben, daher fehlt er in der Schätzung.} other {Für # Aufrufe ist kein Preis angegeben, daher fehlen sie in der Schätzung.}}',
  'visibility.cost.billing':
    '{billing, select, account {Diese Gebühr ist weder in Ihrem SearchUnveil-Abonnement noch in Ihrem {trialDays}-tägigen kostenlosen Testzeitraum enthalten und wird Ihrem eigenen {provider}-Konto belastet.} other {Diese Gebühr ist weder in Ihrem SearchUnveil-Abonnement noch in Ihrem {trialDays}-tägigen kostenlosen Testzeitraum enthalten und wird von Ihrem {provider}-Guthaben abgebucht.}}',
  'visibility.cost.failed-free': 'Fehlgeschlagene Aufrufe werden nicht berechnet.',
  'visibility.cost.confirm': 'Möchten Sie fortfahren?',
  'visibility.cost.reduce':
    'Um weniger zu zahlen, stellen Sie weniger Fragen, wählen Sie weniger KIs aus oder wiederholen Sie jede Frage seltener. Wettbewerber kosten nichts extra.',
  'visibility.cost.actual':
    'Diese Prüfung hat {calls, plural, one {# Aufruf} other {# Aufrufe}} gemacht und etwa {amount} gekostet.',
  'visibility.cost.actual.unpriced':
    '{calls, plural, one {# berechneter Aufruf hatte keinen angegebenen Preis und ist nicht enthalten.} other {# berechnete Aufrufe hatten keinen angegebenen Preis und sind nicht enthalten.}}',
  'visibility.cost.interrupted':
    '{calls, plural, one {# Aufruf wurde abgebrochen, als Sie die Prüfung gestoppt haben; {provider} kann ihn trotzdem berechnen.} other {# Aufrufe wurden abgebrochen, als Sie die Prüfung gestoppt haben; {provider} kann sie trotzdem berechnen.}}',
  'visibility.cell.cited': 'Zitiert',
  'visibility.cell.position': 'Quelle {position}',
  'visibility.cell.named': 'Genannt, ohne Link',
  'visibility.cell.absent': 'Nicht dabei',
  'visibility.cell.no-answer': 'Keine Antwort',
  'visibility.cell.rate': '{count} von {answers}',
  'visibility.summary':
    'Sie erscheinen in {present} von {answers, plural, one {# Antwort} other {# Antworten}}.',
  'visibility.summary.competitor':
    '{name} erscheint in {present} von {answers, plural, one {# Antwort} other {# Antworten}}.',
  'visibility.summary.none':
    'Es kam keine Antwort zurück, daher gibt es noch nichts zu vergleichen.',
  'visibility.stopped':
    'Sie haben die Prüfung gestoppt, daher umfassen diese Ergebnisse nur die bis dahin erhaltenen Antworten.',
  'visibility.other-sources': 'Stattdessen zitierte Websites',
  'visibility.failure':
    '{reason, select, unavailable {Die KI war nicht erreichbar} rate-limited {Zu viele Anfragen auf einmal} refused {Die KI hat die Antwort verweigert} no-balance {Das Guthaben reicht nicht aus} timeout {Keine Antwort in der vorgesehenen Zeit} stopped {Von Ihnen gestoppt} other {Etwas ist schiefgelaufen}}',
  'visibility.cost.failed-charged': 'Auch fehlgeschlagene Aufrufe werden berechnet.',
  'visibility.cost.failed-free-count':
    '{calls, plural, one {# Aufruf ist fehlgeschlagen und wurde nicht berechnet.} other {# Aufrufe sind fehlgeschlagen und wurden nicht berechnet.}}',
  'visibility.engine.unavailable':
    '{count, plural, one {{products} kann auf {provider} nicht geprüft werden: Dafür gibt es dort kein Tool.} other {{products} können auf {provider} nicht geprüft werden: Dafür gibt es dort keine Tools.}}',
  'visibility.engine.price': '{price} pro Aufruf, etwa {cost} für diese Prüfung',
  'visibility.engine.unpriced': 'Kein Preis angegeben',
  'visibility.engine.cheapest': 'Am günstigsten',
  'visibility.engine.chosen': 'Ausgewählt',
  'visibility.column.question': 'Frage',
  'visibility.source.count':
    '{site}: in {count, plural, one {# Antwort} other {# Antworten}} zitiert',
  'visibility.calls.failed':
    '{count, plural, one {# Aufruf brachte keine Antwort} other {# Aufrufe brachten keine Antwort}}: {reasons}.',
  'visibility.heading.engines': 'KIs und Modelle zur Auswahl',
  'visibility.heading.cost': 'Kosten',
  'visibility.trend.title': 'Veränderung im Zeitverlauf',
  'visibility.trend.point': '{date}: {present} von {answers}',
  'visibility.trend.basis':
    'Wir vergleichen nur, was alle Prüfungen gemeinsam haben: {questions, plural, one {# Frage} other {# Fragen}} und {products}.',
  'visibility.trend.skipped':
    '{count, plural, one {# Prüfung für eine andere Website, ein anderes Land oder eine andere Sprache wurde ausgelassen.} other {# Prüfungen für eine andere Website, ein anderes Land oder eine andere Sprache wurden ausgelassen.}}',
  'visibility.trend.not-checked': 'Nicht gesucht',

  // Pricing
  'pricing.trial':
    'Ihr {trialDays}-tägiger kostenloser Testzeitraum gilt nur für das SearchUnveil-Abonnement. Die Prüfung der KI-Sichtbarkeit nutzt kostenpflichtige Tools auf {provider}, und deren Gebühren werden auch während des Testzeitraums von Ihrem {provider}-Guthaben abgebucht.',

  // AI visibility check: plans and quotas
  'plan.name':
    '{plan, select, starter {Starter} pro {Pro} agency {Agentur} unlimited {Unbegrenzt} trial {Kostenloser Test} other {Paket}}',
  'visibility.level.full':
    'Vollständige Prüfung: Die KIs suchen im Web, und ihre Quellen werden geprüft.',
  'visibility.level.basic':
    'Einfache Prüfung ohne Websuche: Sie zeigt, ob die KI Ihre Marke aus ihrem gelernten Wissen kennt. Quellen werden nicht geprüft.',
  'visibility.quota.uses':
    'Diese Prüfung verbraucht {questions, plural, one {# Frage} other {# Fragen}}.',
  'visibility.quota.cached':
    '{cached, plural, one {# ihrer Fragen wurde in den letzten 24 Stunden von allen KIs beantwortet und zählt daher nicht.} other {# ihrer Fragen wurden in den letzten 24 Stunden von allen KIs beantwortet und zählen daher nicht.}}',
  'visibility.quota.remaining':
    'Sie haben diesen Monat noch {remaining, plural, one {# Frage} other {# Fragen}}.',
  'visibility.quota.remaining.trial':
    'Sie haben in Ihrem kostenlosen Test noch {remaining, plural, one {# Frage} other {# Fragen}}.',
  'visibility.quota.not-enough':
    'Das ist mehr, als Ihnen bleibt, daher kann die Prüfung nicht starten. Sie können:',
  'visibility.quota.trial-ended':
    'Ihr kostenloser Test ist abgelaufen. Wählen Sie ein Paket, um weiter zu prüfen:',
  'visibility.quota.option.questions':
    'Höchstens {count, plural, one {# Frage} other {# Fragen}} stellen',
  'visibility.quota.option.repeats':
    '{count, plural, one {Jede Frage nur einmal stellen} other {Jede Frage höchstens # Mal stellen}}',
  'visibility.quota.option.upgrade':
    '{plan, select, starter {Zu Starter wechseln} pro {Zu Pro wechseln} agency {Zu Agentur wechseln} unlimited {Zu Unbegrenzt wechseln} other {Ein Paket wählen}}: {questions, plural, one {# Frage} other {# Fragen}} im Monat, bis zu {perDay} am Tag',
  'visibility.quota.option.extra-pack': 'Ein Zusatzpaket mit Fragen kaufen',
  'visibility.quota.option.wait': 'Bis {date} warten, wenn Ihre Fragen erneuert werden',
  'visibility.trial.once':
    'Der kostenlose Test enthält eine Frage, die allen KIs gestellt wird. Sie wird einmal pro Person und Zahlungsmittel gewährt, nicht erneut für ein weiteres Konto derselben Person.',
  'visibility.quota.unlimited': 'Ihr Paket hat kein monatliches Limit.',
  'visibility.quota.remaining.day':
    '{remaining, plural, =0 {Heute können Sie keine weiteren Fragen stellen} one {Heute können Sie noch # Frage stellen} other {Heute können Sie noch # Fragen stellen}}, von höchstens {limit, plural, one {# Frage} other {# Fragen}} am Tag.',
  'visibility.quota.option.upgrade.unlimited':
    '{plan, select, starter {Zu Starter wechseln} pro {Zu Pro wechseln} agency {Zu Agentur wechseln} unlimited {Zu Unbegrenzt wechseln} other {Ein Paket wählen}}: kein monatliches Limit, bis zu {perDay, plural, one {# Frage} other {# Fragen}} am Tag',
  'visibility.quota.option.wait.day': 'Bis {time} warten, wenn sich Ihr Tageslimit erneuert',
  'visibility.quota.basic-not-in-trial':
    'Einfache Prüfungen sind nicht Teil des kostenlosen Tests. Jedes Paket enthält sie:',
  'visibility.trial.models':
    'Im kostenlosen Test antwortet jede KI mit ihrem Standardmodell, und Modelle können nicht gewählt werden. Wenn Sie ein Paket kaufen, können Sie für jede KI das Modell wählen.',
  'visibility.trial.model-choice':
    'Im kostenlosen Test können keine Modelle gewählt werden, daher kann diese Prüfung mit dem gewählten Modell nicht starten. Lassen Sie die Modellwahl weg, dann antwortet jede KI mit ihrem Standardmodell. Wenn Sie ein Paket kaufen, können Sie für jede KI das Modell wählen.',
  'visibility.engines.one-per-ai':
    'Wählen Sie ein Modell pro KI: Eine Frage zählt einmal, daher beantwortet jede KI sie einmal.',
  'visibility.paused': 'KI-Prüfungen sind gerade pausiert. Bitte versuchen Sie es später erneut.',
  'visibility.daily-limit.subscriber':
    'Sie können diese Prüfung gerade nicht ausführen, weil Ihr Konto das heutige Limit für KI-Prüfungen erreicht hat. Jedes Konto hat ein Tageslimit, damit ein in fremde Hände geratener Lizenzschlüssel oder ein fehlerhaftes Skript Ihre Fragen nicht an einem einzigen Tag aufbrauchen kann. Von Ihren Fragen wurde nichts abgezogen.',
  'visibility.daily-limit.server':
    'Sie können diese Prüfung gerade nicht ausführen, weil die heutige KI-Kapazität für alle SearchUnveil-Nutzer aufgebraucht ist. Diese Grenze hält die Kosten des Dienstes im Rahmen. Mit Ihrem Konto ist alles in Ordnung, und von Ihren Fragen wurde nichts abgezogen.',
  'visibility.daily-limit.renews': 'Sie können ab {time} wieder prüfen.',
  'visibility.trial.daily-limit':
    'Sie können Ihre kostenlose Frage gerade nicht stellen, weil die Testfragen für heute aufgebraucht sind. Damit der kostenlose Test allen offensteht, gibt es jeden Tag eine begrenzte Zahl von Fragen, die sich alle kostenlosen Tests teilen. Mit Ihrem Konto ist alles in Ordnung.',
  'visibility.trial.daily-limit.kept':
    'Ihre kostenlose Frage wurde nicht verbraucht und bleibt für Sie reserviert. Sie können sie ab {time} stellen.',
  'visibility.trial.daily-limit.ends':
    'Ihr kostenloser Test endet am {time}, bevor neue Testfragen hinzukommen. Deshalb können Sie Ihre kostenlose Frage im Test nicht mehr stellen.',
  'visibility.trial.daily-limit.meanwhile':
    'Seitenprüfung und Search-Console-Analyse können Sie weiter nutzen. Pakete sind von dieser Grenze nicht betroffen: Mit einem Paket können Sie sofort prüfen.',
  'visibility.reused':
    '{count, plural, one {# Antwort aus den letzten 24 Stunden wurde wiederverwendet.} other {# Antworten aus den letzten 24 Stunden wurden wiederverwendet.}}',
  'visibility.license.invalid':
    'Dieser Lizenzschlüssel ist ungültig. Prüfen Sie ihn oder fordern Sie einen neuen an.',

  'diagnostic.input.empty': 'Diese Datei ist leer.',
  'diagnostic.input.binary':
    'Das ist keine Textdatei. Wählen Sie eine CSV-Datei oder die ZIP-Datei, die die Search Console herunterlädt.',
  'diagnostic.input.spreadsheet':
    'Das ist eine Tabellenkalkulationsmappe. Speichern Sie sie als CSV oder verwenden Sie die ursprüngliche ZIP-Datei aus der Search Console.',
  'diagnostic.input.unsupported-type': 'Dieser Dateityp wird nicht unterstützt.',
  'diagnostic.encoding.legacy-fallback':
    'Diese Datei ist nicht als UTF-8 gespeichert, daher haben wir sie als {encoding} gelesen. Wenn Buchstaben falsch aussehen, exportieren Sie die Datei erneut aus der Search Console, ohne sie vorher in einer Tabellenkalkulation zu öffnen.',
  'diagnostic.encoding.utf16-without-bom':
    'Diese Datei verwendet die Kodierung {encoding}. Wir haben das automatisch erkannt.',
  'diagnostic.csv.no-header':
    'Diese Datei hat keine Kopfzeile, also keine erste Zeile mit den Spaltennamen (etwa Klicks und Impressionen). Exportieren Sie die Datei erneut aus der Search Console.',
  'diagnostic.csv.unterminated-quote':
    'Ein Wert beginnt mit einem Anführungszeichen, das nie geschlossen wird; die Datei ist womöglich abgeschnitten. Exportieren Sie sie erneut aus der Search Console.',
  'diagnostic.csv.stray-quote':
    'In einem Wert steht ein Anführungszeichen. Wir haben es so belassen.',
  'diagnostic.csv.text-after-quote':
    'Nach einem schließenden Anführungszeichen folgt Text. Wir haben ihn als Teil des Werts behalten.',
  'diagnostic.csv.field-count':
    'Diese Zeile hat {actual} Werte, die erste Zeile nennt aber {expected} Spalten.',
  'diagnostic.csv.too-many-rows':
    'Diese Datei hat mehr als {limit} Zeilen, das Maximum, das wir lesen können.',
  'diagnostic.csv.too-many-columns':
    'Eine Zeile hat mehr als {limit} Spalten, das Maximum, das wir lesen können.',
  'diagnostic.csv.field-too-long':
    'Ein Wert ist länger als {limit} Zeichen, das Maximum, das wir lesen können.',
  'diagnostic.zip.invalid':
    'Diese ZIP-Datei ist beschädigt oder unvollständig. Laden Sie sie erneut herunter.',
  'diagnostic.zip.multi-disk':
    'Diese ZIP-Datei ist in mehrere Teile aufgeteilt. Wählen Sie eine ZIP-Datei aus einem Stück, etwa die, die die Search Console herunterlädt.',
  'diagnostic.zip.encrypted':
    'Diese ZIP-Datei ist passwortgeschützt. Verwenden Sie einen Export ohne Passwort.',
  'diagnostic.zip.unsupported-method':
    '„{entry}“ in dieser ZIP-Datei ist auf eine Weise gepackt, die wir nicht lesen können. Entpacken Sie die Datei auf Ihrem Computer, und wählen Sie stattdessen die CSV-Dateien.',
  'diagnostic.zip.too-many-entries': 'Diese ZIP-Datei enthält mehr als {limit} Dateien.',
  'diagnostic.zip.entry-too-large':
    '„{entry}“ in dieser ZIP-Datei ist entpackt größer als {megabytes}\u00A0MB.',
  'diagnostic.zip.suspicious-ratio':
    '„{entry}“ in dieser ZIP-Datei ist so stark komprimiert, dass das Entpacken unsicher sein könnte. Wir haben deshalb abgebrochen.',
  'diagnostic.zip.overlapping-entries':
    'Die Dateien in diesem ZIP-Archiv überlappen sich, ein Zeichen für ein beschädigtes oder unsicheres Archiv. Wir haben deshalb abgebrochen.',
  'diagnostic.zip.corrupt-entry': '„{entry}“ in dieser ZIP-Datei ist beschädigt.',
  'diagnostic.zip.checksum-mismatch':
    '„{entry}“ in dieser ZIP-Datei ist beschädigt angekommen. Laden Sie die ZIP-Datei noch einmal herunter.',
  'diagnostic.zip.no-csv':
    'Diese ZIP-Datei enthält keine CSV-Dateien. Wählen Sie die ZIP-Datei, die die Search Console aus dem Leistungsbericht herunterlädt.',
  'diagnostic.zip.website':
    'Diese ZIP-Datei enthält eine Website ({pages, plural, one {# Webseite} other {# Webseiten}} unter {files, plural, one {# Datei} other {# Dateien}}), keinen Search-Console-Export. Die Seitenprüfung kann jede Seite darin prüfen.',

  'diagnostic.gsc.no-tables':
    'In den ausgewählten Dateien haben wir keine Search Console-Daten gefunden. Öffnen Sie in der Search Console den Leistungsbericht, und exportieren Sie ihn als CSV.',
  'diagnostic.gsc.unrecognized-table':
    'Diese Datei sieht nicht wie ein Leistungsexport der Search Console aus.',
  'diagnostic.gsc.duplicate-table':
    'Sie haben mehr als eine Tabelle {kind, select, date {mit Tagesdaten} query {„Suchanfragen“} page {„Seiten“} country {„Länder“} device {„Geräte“} searchAppearance {„Darstellung in der Suche“} other {desselben Typs}} ausgewählt. Wir haben die erste verwendet.',
  'diagnostic.gsc.columns-inferred':
    'Wir haben die Spaltennamen nicht erkannt und die Spalten daher nach der Standardreihenfolge der Search Console zugeordnet und ihre Werte geprüft.',
  'diagnostic.gsc.dimension-inferred':
    'Wir haben den Namen der ersten Spalte nicht erkannt. {kind, select, date {Ihre Werte sind Datumsangaben.} page {Ihre Werte sind Seitenadressen.} other {Wir zeigen ihre Werte unverändert.}}',
  'diagnostic.gsc.missing-columns':
    'Dieser Tabelle fehlt die Spalte {metric, select, clicks {„Klicks“} impressions {„Impressionen“} ctr {„CTR“} position {„Position“} other {„{metric}“}}.',
  'diagnostic.gsc.invalid-number': '„{value}“ ist keine gültige Zahl.',
  'diagnostic.gsc.invalid-date': '„{value}“ ist kein gültiges Datum.',
  'diagnostic.gsc.ambiguous-dates':
    'Wir können nicht erkennen, ob diese Datumsangaben mit dem Tag oder dem Monat beginnen. Exportieren Sie die Datei erneut aus der Search Console, ohne sie zu bearbeiten.',
  'diagnostic.gsc.mixed-decimal-separators':
    'Die Spalte „{column}“ mischt Dezimalpunkte und Dezimalkommas, wie in 2.5 und 2,5. Exportieren Sie die Datei erneut aus der Search Console, ohne sie vorher in einer Tabellenkalkulation zu öffnen.',
  'diagnostic.gsc.decimal-comma':
    'Die Spalte „{column}“ verwendet ein Komma für Dezimalstellen, wie in 2,5. Wir haben sie richtig gelesen.',
  'diagnostic.gsc.ctr-as-fraction':
    'Die Spalte „{column}“ gibt die Klickrate als Bruch an: 0,05 bedeutet 5\u00A0%.',
  'diagnostic.gsc.clicks-exceed-impressions':
    'Diese Zeile hat mehr Klicks ({clicks}) als Impressionen ({impressions}), was die Search Console nie meldet.',
  'diagnostic.gsc.columns-swapped':
    'Die meisten Zeilen haben mehr Klicks als Impressionen. Die beiden Spalten sind womöglich vertauscht, daher haben wir diese Tabelle nicht verwendet.',
  'diagnostic.gsc.ctr-mismatch':
    'In {rows, plural, one {# Zeile} other {# Zeilen}} passt die Klickrate nicht zu Klicks geteilt durch Impressionen. Die Datei wurde womöglich bearbeitet.',
  'diagnostic.gsc.position-out-of-range':
    '„{value}“ ist keine gültige durchschnittliche Position. Positionen beginnen bei 1.',
  'diagnostic.gsc.duplicate-key':
    '„{key}“ kommt mehrfach vor. Wir haben die erste Zeile verwendet.',
  'diagnostic.gsc.empty-key':
    'Die erste Spalte dieser Zeile ist leer, daher haben wir sie übersprungen.',
  'diagnostic.gsc.empty-table': 'Diese Tabelle hat keine verwendbaren Zeilen.',

  'diagnostic.mentions.invalid-json':
    'Wir können diese Datei nicht lesen. Wählen Sie ein Erwähnungsprotokoll, das Sie aus SearchUnveil gespeichert haben.',
  'diagnostic.mentions.invalid-format': 'Diese Datei ist kein SearchUnveil-Erwähnungsprotokoll.',
  'diagnostic.mentions.unsupported-version':
    'Dieses Erwähnungsprotokoll wurde mit einer neueren SearchUnveil-Version erstellt (Format {version}).',
  'diagnostic.mentions.too-many':
    'Dieses Protokoll enthält mehr als {limit} Erwähnungen, das Maximum, das wir lesen können.',
  'diagnostic.mentions.invalid-field': 'Eintrag {index}: „{field}“ fehlt oder ist ungültig.',
  'diagnostic.mentions.duplicate-id':
    'Eintrag {index} wiederholt einen früheren Eintrag. Wir haben den ersten behalten.',

  // Diagnostics: saved AI visibility checks
  'diagnostic.visibility.invalid-json':
    'Wir können diese Datei nicht lesen. Wählen Sie eine Prüfung der KI-Sichtbarkeit, die Sie aus SearchUnveil gespeichert haben.',
  'diagnostic.visibility.invalid-format':
    'Diese Datei ist keine gespeicherte SearchUnveil-Prüfung der KI-Sichtbarkeit.',
  'diagnostic.visibility.unsupported-version':
    'Diese Prüfung wurde mit einer neueren SearchUnveil-Version gespeichert (Format {version}).',
  'diagnostic.visibility.invalid-field':
    'Diese gespeicherte Prüfung ist beschädigt: „{field}“ fehlt oder ist ungültig.',
  'diagnostic.visibility.invalid-answer': 'Antwort {index} ist beschädigt und wurde ausgelassen.',
  'diagnostic.visibility.duplicate-answer':
    'Antwort {index} wiederholt eine frühere. Wir haben die erste behalten.',

  'diagnostic.page.empty':
    'Fügen Sie das HTML einer Seite ein oder wählen Sie eine HTML-Datei, um sie zu prüfen.',
  'diagnostic.page.too-large':
    'Dieses HTML ist länger als {limit} Zeichen, das Maximum, das wir prüfen können.',
  'diagnostic.page.not-html':
    'Das sieht nicht nach HTML aus. Fügen Sie den Quellcode der Seite ein, nicht ihre Adresse.',
  'diagnostic.page.invalid-url':
    '„{value}“ ist keine vollständige Webadresse wie https://example.com/seite, daher haben wir die Prüfungen übersprungen, die eine brauchen.',
  'diagnostic.site.no-pages':
    'Keine der ausgewählten Dateien ist eine Webseite (eine .html- oder .htm-Datei).',

  'diagnostic.diagnostic.more':
    '…und {count, plural, one {# weiterer Fall dieser Art} other {# weitere Fälle dieser Art}}.',
};
