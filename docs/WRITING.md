# Writing guide

SearchUnveil is read by people who own or run a website, not by search specialists. Every text it shows should let them act after one read, or hand the job to the person who builds their site. If a sentence needs a search term explained to make sense, explain it there, in plain words.

The [design principles](DESIGN-PRINCIPLES.md#writing-rules) give the short version. This guide shows how findings, steps and labels are worded, with the words we use for technical terms in every language.

## What each part of a result says

Each part answers one question, and none repeats another.

| Part | Answers | Example |
| :--- | :--- | :--- |
| Finding title | What did we find? | 1 image has no description (alt text) |
| Summary | Why does it matter? | People who can’t see the images, and search engines, don’t know what they show. |
| Next step | What should I do? | Describe each image in a few words in its alt text. Leave it empty for images that are only decoration. |
| Evidence label | What is this value? | Main-address tag (canonical) |
| Analyst’s title | What is the job? | Let visitors zoom in |
| “How to do it” | Which steps, in which order? | 1. Find the line… 2. Remove that part… |

The analyst’s plan shows the finding’s summary under “Why it matters”, so “How to do it” starts with the steps. It never restates the reason printed just above it.

## Rules

1. **Say each thing once.** A summary says why; a next step says what to do. When a fact already shows as evidence, such as a word count, the steps don’t repeat it.
2. **Plain words first, the term in brackets.** Write “the main-address tag (canonical)”, not “the canonical”. Readers meet the technical name once, next to words they know, so they can find it in their site’s settings or pass it on.
3. **Give steps as instructions.** Number them, one action each, starting with a verb: “Add”, “Remove”, “Write”.
4. **Say where to do it.** “The `<head>` section at the top of the page’s code”, or “the ‘description’ field of your site’s settings”: most people use a website builder, not a code editor.
5. **Show an example** when a step asks for words: “red running shoes, side view”, “See our prices”. End with where to start when we know it: “Start with /images/lugs.jpg.”
6. **A problem comes with what to do.** “This file has no header row” is not enough; add “Export the file again from Search Console.”
7. **Keep a step true in every case.** When we have no text to suggest, the snippet holds … and the step asks the reader to replace it (the `suggested` select in the analyst’s messages). An example appears only when there is one.
8. **Name the problem as it is.** A page that blocks zoom gets “Let visitors zoom in”, not “Make the page fit phone screens”.
9. **Don’t overpromise.** Search effects “can” or “may” happen; AI visibility results are always approximate.
10. **Keep the words people will meet elsewhere.** Search Console’s own names stay (Performance report, Impressions, Click-through rate, Average position), with a plain gloss where it helps: “searches (queries)”. The cost notice keeps “calls”, the owner’s wording and the unit providers bill by; its formula line says what a call is.
11. **Write so the plan can be passed on.** Under “What to do, in order”, the interface says that the steps can go to whoever builds or looks after the site. Each step must make sense to that person without our screen.

### Words to avoid

Unless they are explained in the same sentence: indexed, crawl, SERP, ports, static export, hash, rates, status code, “internal” and “external” links. Use instead: shown in search results, read the page, the results page, an ordinary web address, a backup, a scrambled form that can’t be turned back, how often, answer code, “on this site” and “elsewhere”.

## Glossary

The same plain words in every message, in every language. The catalogs are the reference; this table is where to look first.

| Term | English | Turkish | German | Spanish | French | Arabic | Chinese |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `<head>` | the `<head>` section at the top of the page’s code | sayfa kodunun başındaki `<head>` bölümü | der `<head>`-Bereich ganz oben im Code der Seite | la sección `<head>`, al principio del código de la página | la section `<head>`, au début du code de la page | قسم `<head>` في أعلى شيفرة الصفحة | 网页代码开头的 `<head>` 部分 |
| HTML | the page’s code (HTML) | sayfanın kodu (HTML) | Code der Seite (HTML) | código de la página (HTML) | code de la page (HTML) | شيفرة الصفحة (HTML) | 网页代码（HTML） |
| canonical | main-address tag (canonical) | asıl adres etiketi (canonical) | Hauptadressen-Tag (canonical) | etiqueta de dirección principal (canonical) | balise d’adresse principale (canonical) | وسم العنوان الأساسي (canonical) | 主地址标记（canonical） |
| meta description | description for search results (meta description) | arama sonuçları için tanıtım yazısı (meta açıklama) | Beschreibung für Suchergebnisse (Meta-Beschreibung) | descripción para los resultados de búsqueda (meta descripción) | description pour les résultats de recherche (méta-description) | وصف لنتائج البحث (الوصف التعريفي) | 用于搜索结果的说明（meta 描述） |
| viewport | phone setting (the viewport tag) | telefon ayarı (viewport etiketi) | Handy-Einstellung (das viewport-Tag) | ajuste para móviles (la etiqueta viewport) | réglage pour téléphones (la balise viewport) | إعداد الهاتف (وسم viewport) | 手机设置（viewport 标记） |
| alt text | description (alt text) | açıklama (alt metin) | Beschreibung (Alternativtext) | descripción (texto alternativo) | description (texte alternatif) | وصف (نص بديل) | 说明（替代文本） |
| aria-label | hidden name (aria-label) | gizli ad (aria-label) | versteckter Name (aria-label) | nombre oculto (aria-label) | nom caché (aria-label) | اسم مخفي (aria-label) | 隐藏名字（aria-label） |
| robots | instructions for search engines (robots) | arama motorlarına talimatlar (robots) | Anweisungen für Suchmaschinen (robots) | instrucciones para buscadores (robots) | consignes aux moteurs de recherche (robots) | تعليمات لمحركات البحث (robots) | 给搜索引擎的指令（robots） |
| robots.txt | robots.txt file (the site’s rules for search engines) | robots.txt dosyası (sitenin arama motorlarına yönelik kuralları) | robots.txt (die Regeln der Website für Suchmaschinen) | archivo robots.txt (las reglas del sitio para los buscadores) | fichier robots.txt (les règles du site pour les moteurs de recherche) | ملف robots.txt (قواعد الموقع لمحركات البحث) | robots.txt 文件（网站给搜索引擎的规则） |
| hreflang | language tags (hreflang) | dil etiketleri (hreflang) | Sprach-Tags (hreflang) | etiquetas de idioma (hreflang) | balises de langue (hreflang) | وسوم اللغة (hreflang) | 语言标记（hreflang） |
| Open Graph | tags for link previews (Open Graph) | bağlantı önizleme etiketleri (Open Graph) | Tags für Link-Vorschauen (Open Graph) | etiquetas para vistas previas de enlaces (Open Graph) | balises d’aperçu de lien (Open Graph) | وسوم معاينة الرابط (Open Graph) | 链接预览标记（Open Graph） |
| HTTPS | secure connection (HTTPS) | güvenli bağlantı (HTTPS) | sichere Verbindung (HTTPS) | conexión segura (HTTPS) | connexion sécurisée (HTTPS) | اتصال آمن (HTTPS) | 安全连接（HTTPS） |
| HTTP status | answer code | yanıt kodu | Antwortcode | código de respuesta | code de réponse | رمز الاستجابة | 响应代码 |
| queries | searches (queries) | aramalar (sorgular) | Suchbegriffe (Suchanfragen) | búsquedas (consultas) | recherches (requêtes) | عبارات البحث (طلبات البحث) | 搜索词（查询） |

## Before and after

**Repeats the reason shown above it**

> Why it matters: Unless your server says it, browsers may guess wrong and show letters such as é or ü as odd symbols.
>
> How to do it: Without this line, browsers can show letters such as é, ü or ğ as odd symbols. Make it the first line of the `<head>` section…

**Says it once**

> How to do it: Make this the first line of the `<head>` section at the top of the page’s code: `<meta charset="utf-8">`

**Names the problem without the way out**

> This file has no header row.

**Names the problem and the way out**

> This file has no header row, the first row that names the columns (such as Clicks and Impressions). Export the file again from Search Console.

## Before you add a message

- Read it as someone who has never heard of SEO. Could they do what it says, or forward it to someone who can?
- Is anything said twice in the same card?
- Does every technical term appear with plain words beside it, using the glossary’s wording?
- In French, put a no-break space before a colon (`\u00A0`) and a narrow one before ; ! ? and inside « » (`\u202F`), as the catalogs’ headers say.
