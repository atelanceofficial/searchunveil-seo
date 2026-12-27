/**
 * English interface text. The source catalog: its keys define `UiMessageKey`, and every
 * other language must provide exactly the same keys and placeholders (enforced by the
 * compiler and by tests). Keys start with `ui.` so they can never collide with the engine's.
 */
const messages = {
  // Analysis and evidence
  'ui.live.open': 'Live AI search',
  'ui.live.intro':
    'Search the web with Exa. See the sources behind the answer and check whether your site appears among them.',
  'ui.live.compare':
    'The four-assistant comparison is unavailable here. You can search live with Exa or check replies you already have.',
  'ui.live.privacy':
    'When you submit a live or example search, your browser sends the question and search language directly to Exa Labs in the US to retrieve web results. Exa sees your IP address and may use queries to train models. Processing may take place abroad. Leave out personal or confidential information. The separate site and brand fields filter results on this device.',
  'ui.setup.works': 'Works with',
  'ui.setup.open': 'Quick start',
  'ui.setup.close': 'Close',
  'ui.setup.choose': 'Where to use SearchUnveil',
  'ui.setup.web': 'Browser',
  'ui.setup.immediate': 'No installation needed',
  'ui.setup.start':
    'Choose what to try here. To add SearchUnveil to a project, select your assistant above.',
  'ui.setup.pick-note':
    'Choose the folder you open in {app}. You’ll confirm before any files are added.',
  'ui.setup.pick': 'Choose project folder',
  'ui.setup.another': 'Choose another folder',
  'ui.setup.confirm':
    'Add the three SearchUnveil files for {app} to this folder? Existing files stay untouched.',
  'ui.setup.add': 'Add to project',
  'ui.setup.cancel': 'Cancel',
  'ui.setup.writing': 'Adding and verifying files…',
  'ui.setup.installed': 'Added to your project. All three files were verified.',
  'ui.setup.existing': 'This project already has this version.',
  'ui.setup.conflict':
    'This folder has a different copy. We left it unchanged. Choose another project or check the existing copy.',
  'ui.setup.failed': 'We couldn’t verify the installation. Check folder access or use the ZIP.',
  'ui.setup.denied': 'Folder access is unavailable here. You can use the ZIP below.',
  'ui.setup.zip': 'Download ZIP for {app}',
  'ui.setup.unzip': 'Open the downloaded ZIP and copy the {folder} folder inside it.',
  'ui.setup.paste':
    'On your computer, open the folder that holds your website files. Paste the copied folder there.',
  'ui.setup.location': 'Example location',
  'ui.setup.site': 'My site',
  'ui.setup.protect': 'If asked to replace a file or folder, choose Cancel.',
  'ui.setup.find': 'Can’t find the folder?',
  'ui.setup.hidden': 'If the extracted folder looks empty, show hidden files.',
  'ui.setup.windows': 'Windows · In File Explorer, select View → Show → Hidden items.',
  'ui.setup.mac': 'Mac · In Finder, press ⌘ + Shift + period (.).',
  'ui.setup.linux': 'Linux · In your file manager, press Ctrl + H.',
  'ui.setup.alternative': 'Use a ZIP instead',
  'ui.setup.original': 'Download the original skill',
  'ui.setup.original-note':
    'The custom ZIP didn’t load. Save the original ZIP in your project and ask {app} to install SearchUnveil from it.',
  'ui.setup.try': 'After setup, open a new chat in {app} and ask',
  'ui.setup.prompt':
    'Use SearchUnveil to review my homepage. Show me the first thing to fix and why.',
  'ui.setup.copy': 'Copy message',
  'ui.setup.copied': 'Message copied. Paste it in your assistant.',
  'ui.setup.manual': 'Copy the selected message with your device.',
  'ui.setup.node': 'Your assistant runs the analysis on a computer with',
  'ui.inspect.linked': 'Review links behind the pasted text',
  'ui.inspect.add-links': 'Add links to the answer',
  'ui.trial.note':
    'A reply can mention a brand without linking to it. When a link appears, check the original reply to see if the assistant used it as a source.',
  'ui.trial.open': 'Try the AI answer check',
  'ui.trial.title': 'AI answer check',
  'ui.trial.back': 'Back to the example',
  'ui.trial.question': 'Where can I find a tent for my first camping trip?',
  'ui.trial.mentioned': 'Answers featuring the brand',
  'ui.trial.links': 'Answers linking to the site',
  'ui.trial.select': 'Select an assistant to see the sample text.',
  'ui.trial.openai': 'The Atlas Outdoor guide explains how to choose a tent size.',
  'ui.trial.claude': 'Try a tent at an Atlas Outdoor store before you buy.',
  'ui.trial.gemini': 'A local camping shop can show you how to set one up.',
  'ui.trial.perplexity': 'Compare these two-person tents at Atlas Outdoor.',
  'ui.trial.remove': 'Remove the sample link',
  'ui.trial.restore': 'Restore the sample link',
  'ui.trial.need': 'Need an answer to check?',
  'ui.trial.write': 'Ask a customer’s question without naming your brand.',
  'ui.trial.ask':
    'Which shops would you recommend for a first camping tent? Include links to your sources.',
  'ui.trial.copy': 'Copy question',
  'ui.trial.visit': 'Open {app}',
  'ui.trial.copied': 'Question copied.',
  'ui.trial.manual': 'Copy the selected question with your device.',
  'ui.trial.return':
    'Paste and send the question in your assistant. Bring the answer and its links back here. Opening the assistant sends no text.',
  'ui.trial.retry': 'Check connection',
  'ui.trial.unknown': 'Couldn’t reach the search service. You can still check pasted answers.',
  'ui.inspect.title': 'Check your own answers',
  'ui.inspect.intro':
    'Choose an assistant and paste its reply. Switch assistants to compare answers to the same question. Everything stays on this device.',
  'ui.inspect.answer': '{name} reply',
  'ui.inspect.ready': 'Reply added',
  'ui.inspect.run': 'Analyze replies',
  'ui.inspect.clear': 'Clear replies',
  'ui.inspect.invalid': 'Enter a valid site, such as example.com.',
  'ui.inspect.empty': 'Paste at least one reply.',
  'ui.inspect.results': 'What the replies contain',
  'ui.inspect.cited': 'Links to your site',
  'ui.inspect.named': 'Name or address only',
  'ui.inspect.absent': 'No match found',
  'ui.inspect.others': 'Other linked sites',
  'ui.inspect.note':
    'Only explicit HTTP or HTTPS links count. Open the original reply to verify how a link was used. Drafts open for review before saving.',
  'ui.inspect.draft': 'Review in brand log',
  'ui.inspect.limit': 'This reply exceeds the analysis limits. Some text or links were skipped.',
  'ui.inspect.next':
    'Check whether your page answers the same question directly and gives a verifiable example.',
  'ui.inspect.open': 'Open or compare saved reports',
  'ui.inspect.close': 'Close report',
  'ui.gap.title': 'When did assistants cite other sites but skip yours?',
  'ui.gap.detail':
    '{misses} of {answers} replies linked to other sites only. The most frequent was {site} ({count, plural, one {# reply} other {# replies}}).',
  'ui.drivers.title': 'What changed the click total?',
  'ui.drivers.volume': 'Change from impressions',
  'ui.drivers.rate': 'Change from click rate',
  'ui.drivers.net': 'Net clicks gained or lost',
  'ui.drivers.bridge':
    'At the previous click rate ({rate}), {impressions} impressions would have brought about {expected} clicks. You received {actual}.',
  'ui.drivers.method':
    'We change impressions first, then the click rate. This explains the arithmetic. The data alone cannot establish the cause.',
  'ui.drivers.sensitive':
    'If you leave out {before} and {after}, the change in clicks disappears or reverses.',
  'ui.drivers.days': 'Largest changes on matching weekdays',
  'ui.drivers.scenario': 'Try a different click rate',
  'ui.drivers.assumption': 'Assumed click rate',
  'ui.drivers.simulation':
    'At {impressions} impressions that would mean {clicks} clicks ({delta} vs. actual). This is a hypothetical scenario.',
  'ui.drivers.reset': 'Use previous rate',
  'ui.focus.title': 'Where to start',
  'ui.focus.scope':
    'These choices use the full export. The separate tables cannot tell which query led to which page.',
  'ui.focus.benchmark':
    'Click rate is {rate}. The {peers} other rows in this position range average {typical}, weighted by impressions. Check the title and snippet against the search intent.',
  'ui.focus.zero':
    'There were impressions but no clicks. Check the result in Search Console by device and country before editing the page.',
  'ui.focus.near':
    'Average position is {position}. Check whether the page answers the question early and is linked from related pages.',
  'ui.focus.download': 'Download analysis (.txt)',
  'ui.focus.check': 'Look for this on a page',
  'ui.focus.queued': 'Add the page HTML to look for passages about this topic.',
  'ui.ask.title': 'Find evidence on this page',
  'ui.ask.hint':
    'Ask in the page’s language. The closest excerpts appear with their headings so you can verify the answer yourself.',
  'ui.ask.label': 'Question or search phrase',
  'ui.ask.submit': 'Find passages',
  'ui.ask.empty': 'Use a specific topic or product name.',
  'ui.ask.none':
    'No passage matched closely enough. Try words from the page or add a direct answer if the topic belongs here.',
  'ui.ask.found': 'Closest passages',
  'ui.ask.block': 'Text block {number}',
  'ui.ask.match': 'Matched in the passage or heading',
  'ui.ask.missing': 'Not found in the analyzed passages',
  'ui.ask.more': 'More passages',
  'ui.ask.cut':
    'Only the start of this long page was searched. Later passages might also be relevant.',
  'ui.ask.verify': 'Check with on-device AI',
  'ui.ask.verifying': 'Checking the passages on this device…',
  'ui.ask.chosen': 'On-device AI selected this passage',
  'ui.ask.declined': 'On-device AI found no direct answer in these passages.',
  'ui.ask.offline': 'The extra check was unavailable. You can still review the original excerpts.',
  'ui.pair.input':
    'Open one SearchUnveil visibility report or select two JSON files together to compare them. Up to 8 MB per file. Files stay in this tab.',
  'ui.pair.title': 'Same questions, same models',
  'ui.pair.answers': 'Replies · {count}',
  'ui.pair.read': 'Compare the original replies',
  'ui.pair.unchanged': 'The measured rates stayed the same for every matched pair.',
  'ui.pair.basis':
    'Each of the {pairs} shared question and model pairs has equal weight. Only fresh, successful replies count. A few replies can vary widely.',
  'ui.pair.scope': 'Choose reports for the same site, country, language, provider and check level.',
  'ui.pair.same': 'These reports have the same start time. Choose two different checks.',
  'ui.pair.empty': 'No question has a fresh reply from the same model in both reports.',
  'ui.pair.movers': 'Largest changes in replies',
  'ui.pair.select': 'Report to view',
  'ui.pair.change': '{value} percentage points',
  'ui.inspect.start': 'Analyze my own replies',
  'ui.inspect.export': 'Download the comparison',
  'ui.inspect.privacy':
    'Pasted AI replies and imported visibility reports stay in this tab. An optional on-device model can select a page excerpt when you ask. It receives just the question and up to three excerpts with their headings.',
  'ui.gap.proof': 'See a reply and its source',
  'ui.rev.start': 'Compare with my next edit',
  'ui.rev.hint':
    'The first review is held in this tab. Edit the HTML or load the revised file and review it again with the same address.',
  'ui.rev.stop': 'End comparison',
  'ui.rev.title': 'What changed in the HTML?',
  'ui.rev.scope': 'Use the same page address for both versions, or leave it blank for both.',
  'ui.rev.note':
    'Only HTML checks are compared. A warning can disappear when an element is removed. Check the result on the live page.',
  'ui.rev.added': 'New warnings',
  'ui.rev.gone': 'No longer detected',
  'ui.rev.remaining': 'Still present',
  'ui.rev.stable':
    'No new warnings and none disappeared. Check any remaining issues for changes in count.',
  'ui.pair.try': 'Compare two sample reports',
  'ui.pair.heading': 'AI visibility over time',
  'ui.pair.intro': 'Trace changes in mentions and links back to the original replies.',
  'ui.pair.boots': 'Which boots should I buy for winter hiking?',
  'ui.pair.tent': 'What should I look for in my first tent?',
  'ui.pair.bootsOwn':
    'Example Outdoor recommends waterproof, insulated boots with room for thick socks.',
  'ui.pair.bootsElse': 'Choose waterproof, insulated boots and try them on with thick socks.',
  'ui.pair.tentOwn':
    'For a first tent, Example Outdoor recommends a two-person dome. It is light and easy to pitch.',
  'ui.pair.tentElse':
    'Think about how many people will sleep in it and in which season. Dome tents are easy to pitch.',
  'ui.rev.loading': 'Reading {file}…',
  'ui.rev.loaded': 'Ready to review · {file}',
  'ui.rev.failed':
    'Could not load {file}. Choose another HTML file or edit the code before reviewing.',
  'ui.app.local': 'Your files stay on this device.',
  'ui.app.unavailable': 'This tool couldn’t load.',
  'ui.app.reload': 'Reload page',
  'ui.app.loading': 'Loading SearchUnveil…',
  'ui.noscript':
    'SearchUnveil runs in your browser and needs JavaScript. Your files never leave your device.',
  'ui.skip': 'Skip to main content',
  'ui.menu': 'Menu',
  'ui.nav.label': 'Main',
  'ui.nav.home': 'Overview',
  'ui.nav.search-console': 'Search Console',
  'ui.nav.all-searches': 'All searches',
  'ui.nav.page-review': 'Page review',
  'ui.nav.visibility': 'AI visibility',
  'ui.visibility.example.title': 'AI *visibility*',
  'ui.visibility.example.open': 'Explore the example',
  'ui.visibility.example.demo': 'Sample report',
  'ui.visibility.example.select': 'Choose an assistant',
  'ui.visibility.example.answers': '{count} sample answers',
  'ui.visibility.metric.visible': 'Answers featuring the brand',
  'ui.visibility.metric.citations': 'Answers linking to the site',
  'ui.visibility.metric.page': 'Most cited page',
  'ui.visibility.example.compare': 'Compare all four assistants',
  'ui.visibility.example.brand': 'Visibility',
  'ui.visibility.example.links': 'Links',
  'ui.visibility.example.simulated': 'Illustrative data. No questions were sent to AI assistants.',
  'ui.visibility.lead':
    'See whether AI assistants cite or name your site when people ask them your questions.',
  'ui.visibility.note':
    'For online checks, form data goes to the SearchUnveil server. OpenRouter sends your questions to the selected providers. Omit personal details.',
  'ui.visibility.no-server':
    'This copy of SearchUnveil works on your device only. Automatic search is unavailable here. Try the example or paste your own replies without a key.',
  'ui.visibility.key': 'License key',
  'ui.visibility.key.hint':
    'The key you received with your plan or free trial. It starts with su_.',
  'ui.visibility.key.remember': 'Remember it on this device',
  'ui.visibility.key.use': 'Use this key',
  'ui.visibility.key.forget': 'Forget this key',
  'ui.visibility.account.plan': 'Your plan: {plan}',
  'ui.visibility.account.month':
    'You have {remaining, plural, one {# question} other {# questions}} left this month.',
  'ui.visibility.account.trial-ends': 'Your free trial ends on {time}.',
  'ui.visibility.site': 'Your site',
  'ui.visibility.site.hint': 'Its address, such as example.com.',
  'ui.visibility.brand': 'Your brand’s name',
  'ui.visibility.brand.hint': 'Answers sometimes name a brand without linking to it.',
  'ui.visibility.questions': 'Questions',
  'ui.visibility.questions.hint':
    'One per line, as people would ask them, up to 50. A question counts once, however many AIs it is asked of.',
  'ui.visibility.competitors': 'Competitors',
  'ui.visibility.competitors.hint':
    'Up to 5, one per line: the site, then a comma and the name if you like. They cost nothing.',
  'ui.visibility.level': 'Kind of check',
  'ui.visibility.engines': 'AIs to ask',
  'ui.visibility.model': 'Model for {ai}',
  'ui.visibility.country': 'Country to search from',
  'ui.visibility.country.hint': 'Two letters, such as TR or US.',
  'ui.visibility.language': 'Language of the questions',
  'ui.visibility.language.hint': 'A code such as tr, en or de.',
  'ui.visibility.repeats': 'Times to ask each question',
  'ui.visibility.repeats.hint':
    'Answers vary from one try to the next. Asking several times shows how often you appear. Each time counts as another question.',
  'ui.visibility.estimate': 'See how many questions it uses',
  'ui.visibility.run': 'Run the check',
  'ui.visibility.change': 'Change the check',
  'ui.visibility.running': 'Asking the AIs. This can take a minute or two.',
  'ui.visibility.stop': 'Stop',
  'ui.visibility.invalid':
    'Something in the check isn’t right. Look at the site, the questions, the country and the language.',
  'ui.visibility.too-large':
    'This check is too large for one run. Ask fewer questions, fewer AIs or fewer times.',
  'ui.visibility.account.trial-ended': 'Your free trial ended on {time}.',
  'ui.visibility.too-large.questions':
    '{questions, plural, one {This check is too large for one run. With these AIs and repeats, ask # question at most at once.} other {This check is too large for one run. With these AIs and repeats, ask # questions at most at once.}}',
  'ui.visibility.history.save': 'Save in this browser',
  'ui.visibility.history.saved': 'Saved in this browser.',
  'ui.visibility.key.unsaved':
    'The browser could not save the key. It will only be used on this page.',
  'ui.visibility.history.full':
    'The browser could not save this check. Download the result to keep it.',
  'ui.visibility.problem.site': 'Your site: write its address, such as example.com.',
  'ui.visibility.problem.brand': 'Your brand’s name: {max} characters at most.',
  'ui.visibility.problem.questions.required': 'Questions: write at least one.',
  'ui.visibility.problem.questions.too-many': 'Questions: {max} at most in one check.',
  'ui.visibility.problem.questions.too-long':
    'Question {index} is too long: {max} characters at most.',
  'ui.visibility.problem.competitors.too-many': 'Competitors: {max} at most.',
  'ui.visibility.problem.competitor':
    '{code, select, same-as-brand {Competitor {index} is your own site.} duplicate {Competitor {index} is listed twice.} too-long {Competitor {index}: its name is too long.} other {Competitor {index}: write its site’s address, such as example.com.}}',
  'ui.visibility.problem.engines': 'AIs to ask: choose at least one.',
  'ui.visibility.problem.country': 'Country: two letters, such as TR or US.',
  'ui.visibility.problem.language': 'Language of the questions: a code such as tr or en.',
  'ui.visibility.error':
    '{reason, select, offline {The server couldn’t be reached. Check your connection and try again.} busy {Too many requests at once. Please wait a minute and try again.} unavailable {The AI visibility check isn’t available on this server right now.} other {Something went wrong on the server. Please try again.}}',
  'ui.visibility.results': 'Results',
  'ui.visibility.presence': '{brand} appeared in {rate} of the answers.',
  'ui.visibility.approximate':
    'Results are approximate: we ask through a program, not in the apps people use, so answers can differ from what people see, and they change from day to day.',
  'ui.visibility.basic-note':
    'A basic check: the AIs didn’t search the web, so their sources weren’t checked.',
  'ui.visibility.brands': 'Your brand and competitors',
  'ui.visibility.by-engine': 'Your brand, by AI',
  'ui.visibility.by-question': 'Your brand, by question',
  'ui.visibility.col.brand': 'Brand',
  'ui.visibility.col.appears': 'Appears',
  'ui.visibility.col.cited': 'Cited',
  'ui.visibility.col.named': 'Named',
  'ui.visibility.col.place': 'Best place',
  'ui.visibility.col.ai': 'AI',
  'ui.visibility.col.question': 'Question',
  'ui.visibility.col.site': 'Site',
  'ui.visibility.col.answers': 'Answers',
  'ui.visibility.col.date': 'Date',
  'ui.visibility.cell':
    '{status, select, cited {Cited} named {Named} absent {Not there} other {No answer}}',
  'ui.visibility.calls':
    '{answered, plural, one {# answer} other {# answers}}, {reused} reused from the last 24 hours, {failed} without an answer.',
  'ui.visibility.download.json': 'Download the check (JSON)',
  'ui.visibility.download.csv': 'Download the answers (CSV)',
  'ui.visibility.download.pdf': 'Save as PDF or print',
  'ui.visibility.history': 'Earlier checks on this device',
  'ui.visibility.history.show': 'Show',
  'ui.visibility.plans': 'Plans',
  'ui.visibility.plans.lead': 'A question counts once, however many AIs it is asked of.',
  'ui.visibility.plans.price': 'Price a month',
  'ui.visibility.plans.questions': 'Questions a month',
  'ui.visibility.plans.daily': 'Questions a day, at most',
  'ui.visibility.plans.unlimited': 'No limit',
  'ui.visibility.plans.models': 'Choose the model for each AI',
  'ui.visibility.plans.sites': 'Sites followed',
  'ui.visibility.plans.history': 'History kept',
  'ui.visibility.plans.months': '{months, plural, one {# month} other {# months}}',
  'ui.visibility.plans.weekly': 'Weekly tracking',
  'ui.visibility.plans.reports': 'PDF and CSV reports',
  'ui.visibility.yes': 'Yes',
  'ui.visibility.no': 'No',
  'ui.visibility.plans.soon':
    'Plans and prices are a preview. This page takes no payment and starts no subscription or trial.',
  'ui.visibility.loading': 'Checking your license key…',
  'ui.visibility.level.trial':
    'Basic checks aren’t part of the free trial. Every plan includes them.',
  'ui.nav.mentions': 'AI mentions',
  'ui.nav.privacy': 'Your data',
  'ui.language': 'Language',
  'ui.footer.built-by': 'SearchUnveil · Built by Atelance',
  'ui.footer.status': 'In development. Not a public release.',
  'ui.footer.privacy':
    'Files are analyzed in your browser. SearchUnveil uses no advertising or analytics cookies.',
  'ui.footer.privacy.server': 'File reviews run locally. Online checks contact the server.',
  'ui.page-title': '{page} · SearchUnveil',

  'ui.home.now': 'The Earth right now',
  'ui.home.drag': 'Drag to turn it',
  'ui.home.report': 'Open full report',
  'ui.home.explore': 'Explore the tools',
  'ui.home.rotate': 'Rotate Earth',
  'ui.home.choose': 'What would you like to *explore?*',
  'ui.home.visibility.title': 'Do AI assistants cite my site?',
  'ui.home.eyebrow': 'SEO & AI visibility',
  'ui.home.audit': 'Audit a page',
  'ui.home.demo': 'View sample report',
  'ui.home.visibility':
    'Compare mentions and citations across four AI assistants. See what each planned subscription includes.',
  'ui.home.plans': 'Explore plans',
  'ui.home.title': 'See how your website gets *found*',
  'ui.home.lead':
    'See what changed in Google Search, fix page issues and track mentions of your brand in AI answers.',
  'ui.home.gsc.title': 'How is my website doing in Google Search?',
  'ui.home.gsc.text':
    'See how often your site appeared on Google and how many clicks it received. Select a date on the chart to see that day’s numbers.',
  'ui.home.gsc.action': 'Analyze an export',
  'ui.home.page.title': 'Is my page easy to find?',
  'ui.home.page.text':
    'Check the HTML of a page or review your whole site from a ZIP file. See the evidence behind each fix.',
  'ui.home.page.action': 'Review a page',
  'ui.home.mentions.title': 'Which AI assistants mention my brand?',
  'ui.home.mentions.text':
    'Save answers that mention your brand. Compare your entries by assistant and month.',
  'ui.home.mentions.action': 'Open the log',
  'ui.home.principles': 'How *SearchUnveil* works',
  'ui.home.principle.local':
    'Every review runs in your browser, and the files you choose are never uploaded.',
  'ui.home.principle.evidence': 'Every finding shows the evidence it is based on.',
  'ui.home.principle.limits': 'Every result says what the data can’t tell you.',
  'ui.faq.title': 'Questions people ask',
  'ui.faq.q1': 'What is SearchUnveil?',
  'ui.faq.a1':
    'SearchUnveil shows how your website gets found. It explains your Google Search Console data in plain words, reviews any web page for search and accessibility problems, and checks whether AI assistants such as ChatGPT, Gemini, Claude and Perplexity cite your site or name your brand.',
  'ui.faq.q2': 'Are my files uploaded anywhere?',
  'ui.faq.a2':
    'Files and pasted HTML are analyzed in your browser. For an online review by address, the server receives the public URL you enter so it can fetch that page.',
  'ui.faq.q3': 'What does a page review check?',
  'ui.faq.a3':
    'The title and description people see in search results, the main-address tag (canonical), the page’s language, the phone setting, headings, image descriptions, link names, structured data and link previews. For an address, it also checks the server’s answer, HTTPS and robots.txt. Each finding shows its evidence and the steps to fix it.',
  'ui.faq.q4': 'How do I get my data out of Search Console?',
  'ui.faq.a4':
    'In Google Search Console, open the Performance report, choose a date range, ideally the last 3 months, then choose Export and Download CSV. Open the ZIP file you get in SearchUnveil: it is read on your device.',
  'ui.faq.q5': 'What does SearchUnveil tell me about my Search Console data?',
  'ui.faq.a5':
    'How clicks, impressions, click rate and average position changed in the last four weeks against the four before, matched weekday to weekday; what may explain it; and which searches and pages could earn more clicks. Each point shows the numbers it rests on and what to check next.',
  'ui.faq.q6': 'What is AI visibility, and how is it measured?',
  'ui.faq.a6':
    'AI visibility measures whether a response mentions your brand or cites your site. You can compare replies you already have. A live web search is separate from a check that queries four assistants. Results may change over time.',
  'ui.faq.q7': 'How is SearchUnveil different from Google Search Console?',
  'ui.faq.a7':
    'Search Console gives you the numbers. SearchUnveil reads them for you: it says in plain words what changed, what may explain it and what to check next, with the evidence for each point. It also adds what Search Console doesn’t cover: page reviews and AI answers.',
  'ui.faq.q8': 'Which languages does SearchUnveil speak?',
  'ui.faq.a8':
    'English, Turkish, German, Spanish, French, Arabic and Simplified Chinese, in the interface and in every explanation.',
  'ui.faq.q9': 'Who makes SearchUnveil?',
  'ui.faq.a9':
    'Atelance develops SearchUnveil. Files are analyzed on your device. Open Your data to see what online services receive.',
  'ui.home.showcase.title': 'What the sample export *shows*',
  'ui.home.showcase.text':
    'A fictional site, example.com, analyzed in your browser. Its dates move with the calendar: as in a real export, the latest period ends a few days before today.',
  'ui.meta.title': 'SearchUnveil: see how your site is found in search and AI',
  'ui.meta.description':
    'Understand your Search Console data in plain words, review any page for search and accessibility problems, and see whether AI assistants cite your site.',
  'ui.meta.image-alt':
    'SearchUnveil — See how your website gets found. Beside the title is the Earth, seen from space.',
  'ui.home.motion.pause': 'Pause globe animation',
  'ui.home.motion.play': 'Play globe animation',
  // Places in the photographs
  'ui.photo.atoll': 'Tikehau Atoll, French Polynesia',
  'ui.photo.bridge': 'Yavuz Sultan Selim Bridge, Istanbul',
  'ui.photo.city': 'Istanbul at night',
  'ui.photo.coast': 'Sunrise on the coast of Madagascar',
  'ui.photo.crater': 'Crater lake of Mount Nemrut, Türkiye',
  'ui.photo.dunes': 'Dunes of the Ténéré desert, Niger',
  'ui.photo.horizon': 'Sunrise over the Indian Ocean',
  'ui.photo.strait': 'Istanbul and the Bosphorus',
  'ui.relief.delta': 'Ganges Delta',
  'ui.relief.everest': 'Mount Everest and the Himalayas',
  // All searches
  'ui.searches.lead':
    'The searches in your Search Console file: the position of each, how often it was seen and how often it was clicked.',
  'ui.searches.file': 'Open your Search Console file',
  'ui.searches.file.text': 'All you need is the ZIP file of the Performance report.',
  'ui.searches.how': 'Where do I get this file?',
  'ui.searches.another': 'Open another file',
  'ui.searches.count': '{count, plural, one {# search} other {# searches}}',
  'ui.searches.shown':
    '{count, plural, one {Showing {shown} of # search} other {Showing {shown} of # searches}}',
  'ui.searches.unplaced':
    '{count, plural, one {# search has no position for this period, so it is missing here.} other {# searches have no position for this period, so they are missing here.}}',
  'ui.searches.nothing': 'This file has no searches to show',
  'ui.searches.no-searches':
    'It lists no searches (queries), or none with a position. Export the Performance report from Search Console again and open the whole ZIP file.',
  'ui.searches.find': 'Find a search',
  'ui.searches.choice': 'Which searches',
  'ui.searches.all': 'All',
  'ui.searches.page-one': 'First page',
  'ui.searches.page-two': 'Second page',
  'ui.searches.fewer': 'Clicked less than usual',
  'ui.searches.questions': 'Questions',
  'ui.searches.topic': 'Topic',
  'ui.searches.topic.all': 'All topics',
  'ui.searches.topic.own': 'Your site’s name',
  'ui.searches.topic.rest': 'Other searches',
  'ui.searches.clear': 'Clear filters',
  'ui.searches.none': 'No search matches. Try another word or clear the filters.',
  'ui.searches.chart': 'Your place in each search',
  'ui.searches.chart.help':
    'Each circle is a search. Larger ones are seen more often; those further left stand higher on Google.',
  'ui.searches.chart.page-one': 'First page on Google',
  'ui.searches.chart.later': 'Later pages',
  'ui.searches.chart.less': 'Clicked less than usual for its place',
  'ui.searches.chart.more': 'Clicked more than usual for its place',
  'ui.searches.chart.choose': 'Choose a search, in order of position',
  'ui.searches.read':
    '{search}: position {position}, {impressions, plural, one {# impression} other {# impressions}}, {clicks, plural, one {# click} other {# clicks}}',
  'ui.searches.tip':
    '{impressions, plural, one {# impression} other {# impressions}} · {clicks, plural, one {# click} other {# clicks}} · position {position}',
  'ui.searches.less': 'Less than usual',
  'ui.searches.usual': 'No clear difference',
  'ui.searches.more': 'More than usual',
  'ui.searches.compared':
    '{standing, select, less {Clicked less than usual.} more {Clicked more than usual.} other {No clear difference from usual.}} Your searches at this position typically have a click-through rate of {usual}.',
  'ui.searches.gap.few':
    'This export has too few searches or clicks to compare, so it can’t tell what is usual for your site. Export a longer period from Search Console, such as the last 6 months.',
  'ui.searches.gap.alike':
    'The searches to compare are nearly all at about the same position, so this export can’t tell what is usual at each position.',
  'ui.searches.gap.own':
    'This search contains your site’s name. People who look for you by name click differently, so it isn’t compared with the others.',
  'ui.searches.gap.alone':
    'Your other searches near this position are too few, or were seen too rarely, to compare it with them.',
  'ui.searches.gap.wrong':
    'The export lists more clicks than impressions for this search, so it isn’t compared.',
  'ui.searches.next': 'What to look at next',
  'ui.searches.next.title':
    'Read the title and description Google shows for this search. Do they answer what the person typed?',
  'ui.searches.next.answer':
    'Open the page Google shows for this search. Do its first lines answer what the person typed?',
  'ui.searches.next.others':
    'Search for this on Google and read the pages above yours. What do they answer that your page doesn’t?',
  'ui.searches.next.fine': 'Nothing stands out here. Look at another search first.',
  'ui.searches.missing':
    '{count, plural, one {About # click fewer than usual for its position} other {About # clicks fewer than usual for its position}}',
  'ui.searches.rates': 'Click-through rate {rate}, usually {usual}',
  'ui.searches.start.how':
    '“Usual” is worked out from your own searches in this file. A search is listed only when the difference is unlikely to be chance.',
  'ui.searches.start.own':
    'Searches with your site’s name don’t count towards what is usual, because people who look for you by name click differently.',
  'ui.searches.start.none':
    'No search got clearly fewer clicks than your other searches at the same position.',
  'ui.searches.list': 'The full list',
  'ui.searches.search': 'Search (query)',
  'ui.searches.versus': 'Compared with usual',
  'ui.searches.show-more': '{count, plural, one {Show # more search} other {Show # more searches}}',
  'ui.searches.limits': 'Search Console leaves out very rare searches and lists at most {limit}.',
  'ui.searches.countries': 'Countries',
  'ui.searches.devices': 'Devices',
  'ui.searches.country': 'Country',
  'ui.searches.share': 'Share of clicks',
  'ui.searches.desktop': 'Computer',
  'ui.searches.mobile': 'Phone',
  'ui.searches.tablet': 'Tablet',
  'ui.searches.no-table':
    'This file doesn’t include them. Open the whole ZIP file from Search Console, just as it was downloaded.',
  'ui.searches.countries.all':
    '{count, plural, one {# country as a table} other {All # countries as a table}}',
  'ui.searches.link': 'See every search',
  'ui.home.searches.title': 'Which searches show my site?',
  'ui.home.searches.text':
    'See the searches from your Search Console file in one chart. The ones clicked less than usual for their position stand out.',
  'ui.home.searches.action': 'Open all searches',
  // End of all searches

  'ui.file.drop': 'or drag files here',

  'ui.gsc.title': 'Open your Search Console data',
  'ui.gsc.report': 'Your Search Console data',
  'ui.gsc.lead':
    'See how often your site appeared in Google, how many clicks it got, and what changed.',
  'ui.gsc.instructions': 'Export your performance data',
  'ui.gsc.step.report': 'Open the Performance report in Google Search Console.',
  'ui.gsc.step.dates': 'Leave the dates at the last 3 months.',
  'ui.gsc.step.export': 'Select Export, then Download CSV. A ZIP file is downloaded.',
  'ui.gsc.step.open': 'Open that ZIP file here.',
  'ui.gsc.choose': 'Choose the file',
  'ui.gsc.choose.hint': 'The ZIP file from Search Console, or the CSV files in it.',
  'ui.gsc.sample': 'Try sample data',
  'ui.gsc.sample.note': 'No file? See how it works with a made-up site’s data.',
  'ui.gsc.sample.title': 'Sample Search Console report',
  'ui.gsc.sample.own': 'Open my own files',
  'ui.gsc.sample.badge': 'Sample data',
  'ui.gsc.reading': 'Reading your files…',
  'ui.gsc.ready': 'Analysis ready.',
  'ui.gsc.failed': 'We couldn’t read these files',
  'ui.gsc.unexpected':
    'Something went wrong while reading the files. Nothing was sent anywhere. Try again, or try another export.',
  'ui.gsc.again': 'Analyze other files',
  'ui.gsc.website': 'Review this site’s pages',
  'ui.gsc.what-happened': 'What happened',
  'ui.gsc.overview': 'Overview',
  'ui.gsc.covers': 'Covers {range}',
  'ui.gsc.previous-value': 'Before: {value}',
  'ui.gsc.findings': 'Findings',
  'ui.gsc.findings.none': 'No changes or opportunities stood out in this export.',
  'ui.gsc.notes': 'About this data',
  'ui.gsc.top-queries': 'Top searches (queries)',
  'ui.gsc.top-pages': 'Top pages',
  'ui.gsc.files': 'Files read',
  'ui.gsc.diagnostics': 'Notes about your files',

  'ui.chart.title': '{metric} per day',
  'ui.chart.description':
    '{metric} for each day from {start} to {end}. The thicker line shows the 7-day average.',
  'ui.chart.metric': 'Show',
  'ui.chart.daily.impressions': 'Daily impressions',
  'ui.chart.daily.clicks': 'Daily clicks',
  'ui.chart.comparison': '{days}-day total vs. the previous {days} days',
  'ui.chart.average': '7-day average',
  'ui.chart.daily.ctr': 'Daily click-through rate',
  'ui.chart.daily.position': 'Daily average position',
  'ui.chart.lower-better': 'A lower number is better',
  'ui.chart.incomplete': 'Possibly incomplete',
  'ui.chart.table': 'Show the numbers as a table',
  'ui.table.date': 'Date',

  'ui.finding.evidence': 'Evidence',
  'ui.finding.limits': 'Keep in mind',
  'ui.finding.next': 'What to do next',
  'ui.finding.sources': 'Sources',
  'ui.finding.more': 'Limits and sources',
  'ui.finding.new-tab': '(opens in a new tab)',
  'ui.location.line': 'line {line}',
  'ui.location.column': 'column “{column}”',

  'ui.page.title': 'Page review',
  'ui.page.lead':
    'Enter a website’s address, or paste a page’s code (HTML). Every finding comes with its evidence and sources.',
  'ui.page.mode': 'What to review',
  'ui.page.mode.address': 'An address',
  'ui.page.mode.html': 'Pasted code (HTML)',
  'ui.page.address': 'Website address',
  'ui.page.address.hint':
    'Enter a public address only. The server receives the URL to retrieve the page. Omit private links and access keys.',
  'ui.page.address.no-server':
    'Reviewing by address needs SearchUnveil’s server, which this copy runs without. You can still paste the page’s HTML.',
  'ui.page.address.invalid': 'Enter a website address, such as example.com.',
  'ui.page.html': 'The page’s code (HTML)',
  'ui.page.html.hint':
    'In most browsers, open the page, press Ctrl+U (⌥⌘U on a Mac), then select all and copy.',
  'ui.page.url': 'Page address',
  'ui.page.url.hint':
    'Lets us tell which links stay on your site, and check the main-address tag (canonical). Nothing is downloaded.',
  'ui.page.file': 'Or choose an HTML file',
  'ui.page.submit': 'Review page',
  'ui.page.sample': 'Try a sample page',
  'ui.page.fetching': 'Downloading {address}…',
  'ui.page.no-server.title': 'This copy can’t download pages',
  'ui.page.no-server.steps':
    'On a computer, open {address} in your browser and press Ctrl+U (⌥⌘U on a Mac) to see its code. Copy all of it, then paste it under “Pasted code (HTML)”.',
  'ui.page.no-server.switch': 'Paste the HTML instead',
  'ui.page.address.online':
    'Opening online review sends the address to SearchUnveil’s server in a new tab. Avoid private links. Use HTML for a local review.',
  'ui.page.no-server.online':
    'SearchUnveil online can: it opens {address} in a new tab and reviews it there, with nothing to copy.',
  'ui.page.no-server.open': 'Review on SearchUnveil online',
  'ui.page.fetch.invalid-address':
    'That doesn’t look like a website address. Try something like example.com.',
  'ui.page.fetch.blocked-address':
    'For safety, we can only download public websites at ordinary web addresses.',
  'ui.page.fetch.unknown-host': 'No website answers at this address. Check the spelling.',
  'ui.page.fetch.unreachable':
    'The website didn’t answer. It may be down, or it may turn away automated visits.',
  'ui.page.fetch.timeout': 'The website took too long to answer. Try again in a moment.',
  'ui.page.fetch.tls':
    'The website’s security certificate couldn’t be verified, so the page wasn’t downloaded.',
  'ui.page.fetch.too-many-redirects':
    'The address redirects too many times. Open it in a browser to check.',
  'ui.page.fetch.too-large': 'The page is too large to review.',
  'ui.page.fetch.not-html': 'The address leads to a file, not a web page.',
  'ui.page.fetch.http-status': 'The website answered with code {detail} instead of the page.',
  'ui.page.fetch.rate-limited': 'Too many reviews in a short time. Wait a minute, then try again.',
  'ui.page.fetch.offline':
    'SearchUnveil’s server couldn’t be reached. Check your connection and try again.',
  'ui.page.fetch.failed': 'The page couldn’t be downloaded. Try again, or paste its HTML.',
  'ui.page.results': 'Results',
  'ui.page.reviewed': 'Reviewed {url}',
  'ui.page.reviewed-pasted': 'Reviewed the code you provided',
  'ui.page.done': 'Review ready.',
  'ui.overview.title': 'What search engines see',
  'ui.overview.serp': 'How it might appear in Google',
  'ui.overview.serp.note':
    'Google may shorten the title and description, or write its own from the page.',
  'ui.overview.serp.no-description': 'No description. Google will choose text from the page.',
  'ui.overview.page': 'The page',
  'ui.overview.server': 'The server',
  'ui.overview.language': 'Language',
  'ui.overview.canonical': 'Main address (canonical)',
  'ui.overview.robots': 'Instructions for search engines (robots)',
  'ui.overview.words': 'Number of words',
  'ui.overview.headings': 'Headings',
  'ui.overview.images': 'Images',
  'ui.overview.images.value': '{total} · {missing} without a description (alt text)',
  'ui.overview.links': 'Links',
  'ui.overview.links.value': '{internal} on this site · {external} elsewhere',
  'ui.overview.structured-data': 'Structured data',
  'ui.overview.social': 'Link preview',
  'ui.overview.social.complete': 'Title, description and image',
  'ui.overview.social.partial': 'Incomplete',
  'ui.overview.languages': 'Language versions',
  'ui.overview.none': 'None',
  'ui.overview.not-set': 'Not set',
  'ui.overview.status': 'Answer code',
  'ui.overview.final-address': 'Final address',
  'ui.overview.redirects': 'Redirects',
  'ui.overview.time': 'Download time',
  'ui.overview.time.value': '{seconds} s',
  'ui.overview.size': 'HTML size',
  'ui.overview.size.value': '{kilobytes} KB',
  'ui.overview.compression': 'Compression',
  'ui.overview.https': 'Secure connection',
  'ui.overview.https.hsts': 'HTTPS, always required (HSTS)',
  'ui.overview.https.on': 'HTTPS',
  'ui.overview.https.off': 'None',
  'ui.overview.robots-txt': 'robots.txt',
  'ui.overview.robots-txt.allows': 'Lets Google read the page',
  'ui.overview.robots-txt.blocks': 'Stops Google from reading the page',
  'ui.overview.robots-txt.missing': 'None, so everything is allowed',
  'ui.overview.robots-txt.unknown': 'Couldn’t be read',
  'ui.overview.sitemaps': 'Sitemaps listed',
  'ui.overview.outline': 'Heading outline',
  'ui.overview.outline.empty': 'The page has no headings.',
  'ui.overview.outline.more':
    '{count, plural, one {and # more heading} other {and # more headings}}',
  'ui.analyst.title': 'Expert analysis',
  'ui.analyst.lead':
    'SearchUnveil Analyst, our own analysis engine, turns this review into a to-do list, most important first. It runs on your device, instantly and for free, and every point is based on something we found on this page.',
  'ui.analyst.by': 'Written by SearchUnveil Analyst {version}, on your device.',
  'ui.analysis.verdict': 'Overall: {verdict, select, strong {strong} weak {weak} other {fair}}',
  'ui.analysis.priorities': 'What to do, in order',
  'ui.analysis.handoff':
    'You can follow these steps yourself, or share them with the person who builds or looks after your website.',
  'ui.analysis.why': 'Why it matters',
  'ui.analysis.how': 'How to do it',
  'ui.analysis.evidence': 'Based on',
  'ui.analysis.impact': 'Impact: {level, select, high {high} low {low} other {medium}}',
  'ui.analysis.effort': 'Effort: {level, select, high {high} low {low} other {medium}}',
  'ui.analysis.titles': 'Title ideas',
  'ui.analysis.descriptions': 'Description ideas',
  'ui.analysis.characters': '{count, plural, one {# character} other {# characters}}',
  'ui.analysis.content': 'About the content',
  'ui.analysis.technical': 'Technical notes',
  'ui.analysis.caveats': 'What this analysis can’t know',
  'ui.site.title': 'Review a whole site',
  'ui.site.lead':
    'Choose a ZIP file with your site’s files, such as a backup, or several HTML files. Every page is reviewed on this device. Images, styles and other files are counted but not read.',
  'ui.site.url': 'Site address',
  'ui.site.url.hint':
    'Gives each page its address, so we can tell which links stay on your site and check the main-address tags (canonical).',
  'ui.site.choose': 'Choose the site’s files',
  'ui.site.files.hint': 'A ZIP file of any size, or HTML files.',
  'ui.site.preparing': 'Opening the files…',
  'ui.site.progress': 'Reviewing page {done} of {total}…',
  'ui.site.stop': 'Stop',
  'ui.site.stopped': 'The review was stopped.',
  'ui.site.done': 'Site review ready.',
  'ui.site.results': 'Site review',
  'ui.site.summary': '{pages, plural, one {# page reviewed.} other {# pages reviewed.}}',
  'ui.site.other':
    '{count, plural, one {# other file, such as an image or a style sheet, was not reviewed.} other {# other files, such as images and style sheets, were not reviewed.}}',
  'ui.site.issues': 'Most common issues',
  'ui.site.issues.none': 'No page needs attention or a closer look.',
  'ui.site.issue.pages': '{count, plural, one {On # page:} other {On # pages, such as}} {path}',
  'ui.site.issue.list': 'Show the pages',
  'ui.site.and-more': '{count, plural, one {and # more page} other {and # more pages}}',
  'ui.site.pages': 'Pages',
  'ui.site.untitled': 'No title',
  'ui.site.more': '{count, plural, one {Show # more page} other {Show # more pages}}',
  'ui.site.skipped': 'Pages that could not be reviewed',
  'ui.site.again': 'Review another site',

  'ui.mentions.sample': 'Example',
  'ui.mentions.local': 'Entries are saved only in this browser.',
  'ui.mentions.title': 'AI mention log',
  'ui.mentions.lead':
    'Save an AI answer that mentions your brand. If it links to your site, add the address of the page it cites.',
  'ui.mentions.add': 'Add a mention',
  'ui.mentions.edit-title': 'Edit mention',
  'ui.mentions.observedOn': 'Date seen',
  'ui.mentions.assistant': 'AI assistant',
  'ui.mentions.assistant.hint': 'Other assistant',
  'ui.mentions.kind': 'Type',
  'ui.mentions.citedUrl': 'Cited page on your site',
  'ui.mentions.citedUrl.hint': 'Required when the answer linked to your site.',
  'ui.mentions.prompt': 'What was asked',
  'ui.mentions.excerpt': 'What the answer said',
  'ui.mentions.evidenceUrl': 'Link to the answer',
  'ui.mentions.evidenceUrl.hint': 'A shared conversation link, if the assistant offers one.',
  'ui.mentions.method': 'How you saw it',
  'ui.mentions.certainty': 'How sure are you?',
  'ui.mentions.notes': 'Notes',
  'ui.mentions.optional': 'optional',
  'ui.mentions.save': 'Save mention',
  'ui.mentions.update': 'Save changes',
  'ui.mentions.cancel': 'Cancel',
  'ui.mentions.saved': 'Mention saved.',
  'ui.mentions.deleted': 'Mention deleted.',
  'ui.mentions.fix': 'Please correct the fields marked below.',
  'ui.mentions.list': 'Recorded mentions',
  'ui.mentions.empty': 'No mentions recorded yet.',
  'ui.mentions.edit': 'Edit',
  'ui.mentions.delete': 'Delete',
  'ui.mentions.delete.confirm': 'Delete this mention? This can’t be undone.',
  'ui.mentions.summary': 'Summary',
  'ui.mentions.total': 'Mentions recorded',
  'ui.mentions.citations': 'With a link to your site',
  'ui.mentions.uncertain': 'Marked uncertain',
  'ui.mentions.period': 'First and last seen',
  'ui.mentions.by-assistant': 'By assistant',
  'ui.mentions.by-month': 'By month',
  'ui.mentions.cited-pages': 'Most cited pages',
  'ui.mentions.count': 'Mentions',
  'ui.mentions.export': 'Keep a copy',
  'ui.mentions.export.json': 'Download log (JSON)',
  'ui.mentions.export.csv': 'Download for spreadsheets (CSV)',
  'ui.mentions.import': 'Import a log',
  'ui.mentions.imported': '{count, plural, one {# mention imported.} other {# mentions imported.}}',
  'ui.mentions.clear': 'Delete all mentions',
  'ui.mentions.clear.confirm':
    '{count, plural, one {Delete the only mention from this browser? Download a copy first if you want to keep it.} other {Delete all # mentions from this browser? Download a copy first if you want to keep them.}}',
  'ui.mentions.storage-error':
    'This browser didn’t let us save. Private browsing or full storage can cause this. Download a copy so nothing is lost.',

  'ui.privacy.private-input':
    'Nothing was sent. Remove personal details such as email addresses, phone numbers, ID numbers or access keys and try again.',
  'ui.privacy.local': 'On this device',
  'ui.privacy.online': 'Online services',
  'ui.privacy.exa': 'Exa privacy policy',
  'ui.privacy.exa-terms': 'Exa terms of service',
  'ui.privacy.host-title': 'When a page loads',
  'ui.privacy.host':
    'The host may process your IP address, request path, time and browser details to deliver and secure the site. Its policies cover sign-in cookies and technical logs.',
  'ui.privacy.sites': 'OpenAI privacy policy',
  'ui.privacy.router': 'OpenRouter privacy policy',
  'ui.privacy.services':
    'External sites have their own policies. If you send content to another assistant, that service processes it.',
  'ui.privacy.scope':
    'This clears SearchUnveil data in this browser only. Downloads and records held by service providers are unaffected.',
  'ui.privacy.failed':
    'We could not verify that all records were deleted. Check your browser’s site data settings.',
  'ui.privacy.contact': 'Contact and privacy notice',
  'ui.privacy.preview':
    'The controller’s identity and contact address have not yet been published for this private preview. Keep personal information out of online requests.',
  'ui.privacy.rights': 'Your rights and requests',
  'ui.privacy.kvkk':
    'Where Turkish Law No. 6698 applies, you can ask whether and how your data is processed, whether its use matches its purpose and who receives it locally or abroad. You may request correction, erasure or destruction where applicable and notification of these actions to recipients. You can object to adverse outcomes based solely on automated analysis and seek compensation for harm caused by unlawful processing.',
  'ui.privacy.apply':
    'First apply to the relevant data controller through a legally recognized channel. The maximum response period is 30 days. Keep personal information off public support pages.',
  'ui.privacy.rights-link': 'Rights under Turkish law',
  'ui.privacy.complaint': 'Complaints and deadlines',
  'ui.privacy.usage': 'Terms of use',
  'ui.privacy.responsibility':
    'Only review content you are authorized to use. Search and AI results can be wrong. Check the original source before making decisions. Analysis cannot guarantee rankings or visibility.',
  'ui.privacy.title': 'Your data',
  'ui.privacy.lead': 'See what stays on this device and what is shared.',
  'ui.privacy.lead.server': 'File reviews run locally. URL and AI checks use the server.',
  'ui.privacy.address':
    'The server receives the address and requests the page and robots.txt from the website. Use public URLs only.',
  'ui.privacy.visibility':
    'For licensed checks, the server validates the key, counts usage and processes your form for comparison. OpenRouter sends the question and model selection to the provider, including the selected country for web searches. Processing may take place abroad. An answer can be reused within the same account for up to 24 hours. The browser stores the last 10 reports you choose to save and the license key only if you request it.',
  'ui.privacy.network.server':
    'This tool’s security policy lets it connect only to its own server. Live search opens separately.',
  'ui.privacy.files':
    'Search Console exports, HTML and ZIP files are read in the tab’s memory. SearchUnveil does not upload these files.',
  'ui.privacy.stored':
    'Your language choice and saved mentions stay in this site’s browser storage for reuse until you or your browser clear them.',
  'ui.privacy.network':
    'If you open online review, the URL goes to SearchUnveil’s server in a new tab. Browser history and technical logs may include it. Use public links only.',
  'ui.privacy.tracking':
    'SearchUnveil uses no advertising or analytics cookies. Others who share this browser may be able to read your records.',
  'ui.privacy.clear': 'Delete local data',
  'ui.privacy.clear.confirm':
    'Delete this browser’s language preference, mentions, saved checks and any remembered license key?',
  'ui.privacy.cleared': 'SearchUnveil’s local records were deleted from this browser.',

  'ui.not-found.title': 'Page not found',
  'ui.not-found.back': 'Go to the overview',
};

export const uiEn = messages satisfies Readonly<Record<`ui.${string}`, string>>;

export type UiMessageKey = keyof typeof uiEn;

export type UiCatalog = Readonly<Record<UiMessageKey, string>>;
