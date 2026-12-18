import type { CoreCatalog } from './en.ts';

/** 简体中文。中文与拉丁字母、数字之间加半角空格；使用全角标点。中文没有复数变化。 */
export const zhCN: CoreCatalog = {
  'status.attention': '需要关注',
  'status.review': '值得一看',
  'status.good': '状况良好',
  'status.info': '供您参考',

  'metric.clicks': '点击次数',
  'metric.impressions': '展示次数',
  'metric.ctr': '点击率',
  'metric.position': '平均排名',
  'metric.clicks.help': '用户从 Google 搜索点击进入您网站的次数。',
  'metric.impressions.help': '指向您网站的链接出现在用户所见搜索结果中的次数。',
  'metric.ctr.help': '您的网站在搜索结果中每出现 100 次，有多少次被点击。',
  'metric.position.help': '您的网站通常在搜索结果中排在第几位。数字越小越好：1 表示排在最前面。',

  'evidence.recent-period': '近期',
  'evidence.previous-period': '上一时段',
  'evidence.period': '{range}',
  'evidence.change': '变化',
  'evidence.first-day': '第一天',
  'evidence.last-day': '最后一天',
  'evidence.impressions-on': '{day}的展示次数',
  'evidence.typical-impressions': '平常的一天',
  'evidence.head-breaker': '位置不对的元素',
  'evidence.title': '网页标题',
  'evidence.description': '搜索结果说明',
  'evidence.viewport': '手机设置（viewport）',
  'evidence.canonical': '主地址标记（canonical）',
  'evidence.heading': '小标题',
  'evidence.heading-level': 'h{level}',
  'evidence.status': '服务器响应代码',
  'evidence.final-address': '最终地址',
  'evidence.redirect': '重定向',
  'evidence.header': '服务器指令',
  'evidence.robots-rule': 'robots.txt 规则',
  'evidence.response-time': '响应时间（秒）',
  'table.query': '查询',
  'table.page': '网页',
  'table.text': '{text}',
  'table.typical-ctr': '您网站的一般水平',
  'table.primary-period': '主要时段',
  'table.comparison-period': '对比时段',
  'table.tag': '标记',
  'table.image': '图片',
  'table.link': '链接',

  'ref.gsc-metrics': 'Search Console 帮助：展示次数、排名和点击次数的含义',
  'ref.gsc-performance': 'Search Console 帮助：效果报告',
  'ref.title-links': 'Google 搜索中心：影响标题链接',
  'ref.snippets': 'Google 搜索中心：摘要和元描述',
  'ref.robots-meta': 'Google 搜索中心：robots meta 标记',
  'ref.canonical': 'Google 搜索中心：规范网址',
  'ref.hreflang': 'Google 搜索中心：网页的本地化版本',
  'ref.structured-data': 'Google 搜索中心：结构化数据简介',
  'ref.rich-results-test': 'Google 富媒体搜索结果测试',
  'ref.images': 'Google 搜索中心：图片最佳做法',
  'ref.valid-metadata': 'Google 搜索中心：使用有效的网页元数据',
  'ref.crawlable-links': 'Google 搜索中心：使链接可供抓取',
  'ref.wcag-language': 'WCAG 2.2：页面语言（3.1.1）',
  'ref.wcag-non-text': 'WCAG 2.2：非文本内容（1.1.1）',
  'ref.wcag-resize': 'WCAG 2.2：调整文本大小（1.4.4）',
  'ref.wcag-link-purpose': 'WCAG 2.2：链接目的（2.4.4）',
  'ref.wcag-structure': 'WCAG 2.2：信息和关系（1.3.1）',
  'ref.viewport': 'MDN：viewport meta 标记',
  'ref.open-graph': 'Open Graph 协议',
  'ref.robots-txt': 'Google 搜索中心：robots.txt 简介',
  'ref.http-status': 'Google 搜索中心：HTTP 状态代码和网络错误',
  'ref.https': 'web.dev：HTTPS 为何重要',

  'gsc.headline.method':
    '我们将 {current} 与 {previous} 进行了比较，并把每一天与星期几相同的那一天对应。',
  'gsc.headline.up-up': '更多人找到并访问了您的网页。',
  'gsc.headline.up-flat': '您的网页出现频率大致不变，但点击的人更多了。',
  'gsc.headline.up-down': '尽管您的网页出现得更少，点击次数却增加了。',
  'gsc.headline.flat-up': '您的网页在搜索中出现得更频繁，但点击次数基本持平。',
  'gsc.headline.flat-flat': '您的网页出现的次数和获得的点击都与之前基本相同。',
  'gsc.headline.flat-down': '您的网页出现得更少，但点击次数基本持平。',
  'gsc.headline.down-up': '您的网页出现得更频繁，但点击的人更少了。',
  'gsc.headline.down-flat': '您的网页出现频率大致不变，但点击的人更少了。',
  'gsc.headline.down-down': '您的网页出现得更少，获得的点击也更少。',
  'gsc.headline.impressions-up': '您的网页在搜索中出现得更频繁。点击次数还太少，暂时无法比较。',
  'gsc.headline.impressions-flat': '您的网页出现频率与之前大致相同。点击次数还太少，暂时无法比较。',
  'gsc.headline.impressions-down': '您的网页在搜索中出现得更少。点击次数还太少，暂时无法比较。',
  'gsc.headline.insufficient': '搜索数据尚不足以可靠地比较不同时段。',

  'gsc.check.growth-drivers':
    '找出带来增长的网页和搜索词（查询），并让这些网页保持准确、及时更新。',
  'gsc.check.queries-gained':
    '比较两个时段的搜索词（查询）：哪些让您的网页出现得更多？它们与您网页提供的内容相符吗？',
  'gsc.check.titles': '检查相关网页的标题和描述。用户在决定是否点击之前，读到的正是这些内容。',
  'gsc.check.position-shift':
    '看看平均排名。您的网页开始出现在新的搜索中时，通常排在结果的靠后位置，那里很少有人点击。如果这个数字变大了（例如从 8 变成 12），这很可能就是网页出现得更多、点击却没有增加的原因。',
  'gsc.check.lost-visibility':
    '找出展示次数减少的网页和搜索词（查询）。确认这些网页仍能打开，并且没有任何设置让搜索引擎把它们排除在外。',
  'gsc.check.site-changes':
    '回想网站最近的变更，例如改版、移动或删除网页，或 robots.txt 文件中的新规则。',
  'gsc.check.seasonality': '与去年同期的几周进行比较。人们对许多主题的兴趣会随季节起伏。',
  'gsc.check.serp-features':
    '亲自搜索您的主要查询。结果页上的广告、视频或 AI 生成的回答可能会分走点击。',
  'gsc.check.opportunities': '请参阅下方的机会，了解哪些查询和网页有望获得更多点击。',
  'gsc.check.export-longer':
    '从 Search Console 导出更长的日期范围（最好是最近 3 个月），以便看得更清楚。',
  'gsc.check.focused-page': '确保每个查询都由一个清晰、及时的网页来解答，并从相关网页链接到它。',
  'gsc.check.search-intent': '搜索这些网页所出现的查询，并检查这些网页是否提供了用户想要的答案。',

  'gsc.change.clicks.up': '点击次数增加了 {change}，达到 {current}。',
  'gsc.change.clicks.down': '点击次数减少了 {change}，降至 {current}。',
  'gsc.change.clicks.flat': '点击次数基本持平，为 {current}。',
  'gsc.change.clicks.started': '点击次数从无到有，达到 {current}。',
  'gsc.change.impressions.up': '展示次数增加了 {change}，达到 {current}。',
  'gsc.change.impressions.down': '展示次数减少了 {change}，降至 {current}。',
  'gsc.change.impressions.flat': '展示次数基本持平，为 {current}。',
  'gsc.change.impressions.started': '展示次数从无到有，达到 {current}。',
  'gsc.change.ctr.up': '点击率从 {previous} 上升到 {current}。',
  'gsc.change.ctr.down': '点击率从 {previous} 下降到 {current}。',
  'gsc.change.ctr.flat': '点击率基本持平，为 {current}。',
  'gsc.change.position.better': '平均排名从 {previous} 提升到 {current}。',
  'gsc.change.position.worse': '平均排名从 {previous} 下滑到 {current}。',
  'gsc.change.position.flat': '平均排名基本持平，为 {current}。',
  'gsc.daybyday.higher': '在 {days} 天中，有 {count} 天的数值高于上一时段中星期几相同的那一天。',
  'gsc.daybyday.lower': '在 {days} 天中，有 {count} 天的数值低于上一时段中星期几相同的那一天。',
  'gsc.daybyday.uneven':
    '逐日来看，变化并不均衡（{higher} 天较高，{lower} 天较低），因此少数几天可能就占了大部分变化。',

  'gsc.limit.weekday-matching':
    '每个时段都由完整的周组成，因此工作日与周末的差异不会扭曲比较结果。',
  'gsc.limit.ctr-features':
    '点击率还取决于结果页上显示的其他内容，例如广告、视频或 AI 生成的回答。',
  'gsc.limit.position-mix': '不仅排名变动会改变平均排名，搜索构成的变化也会改变它。',
  'gsc.limit.position-average':
    '平均排名概括了许多次搜索。在具体某次搜索中，网页的位置可能更高或更低。',

  'gsc.opportunity.low-ctr.query': '{count} 个查询获得的点击少于类似结果',
  'gsc.opportunity.low-ctr.page': '{count} 个网页获得的点击少于类似结果',
  'gsc.opportunity.low-ctr.summary':
    '它们出现在前十个结果中，但点击率还不到您其他排名相近的结果的 {share}。',
  'gsc.opportunity.near-top.query': '{count} 个查询排在前十名之后不远处',
  'gsc.opportunity.near-top.page': '{count} 个网页排在前十名之后不远处',
  'gsc.opportunity.near-top.summary':
    '它们的平均排名在 {from} 到 {to} 之间，而且搜索量较大。改进回答这些查询的网页，可能让它进入前十名，大多数点击都发生在那里。',
  'gsc.opportunity.zero-click-pages': '{count} 个网页有人看到却无人点击',
  'gsc.opportunity.zero-click-pages.summary':
    '每个网页都在搜索结果中出现了至少 {min} 次，却没有获得一次点击。',
  'gsc.movers.gains': '点击次数增加最多的{kind, select, page {网页} other {查询}}',
  'gsc.movers.losses': '点击次数减少最多的{kind, select, page {网页} other {查询}}',

  'gsc.note.no-dates': '此导出文件没有按日数据，因此无法显示趋势。',
  'gsc.note.short-range': '此导出文件涵盖 {days} 天，太短，无法比较两个时段。',
  'gsc.note.unreliable': '请先检查每日数据再比较时段。部分日期缺失或数值不一致。',
  'gsc.note.missing-days': '有 {count} 天没有数据',
  'gsc.note.missing-days.summary': '没有对应行的日子通常没有任何展示。我们将其计为零。',
  'gsc.note.incomplete-days': '{count, plural, other {最后 # 天的数据似乎不完整}}',
  'gsc.note.incomplete-days.summary':
    'Search Console 可能仍在处理近期数据。我们未将这 {count} 天计入比较。',
  'gsc.note.anonymized-queries': '“查询”表涵盖了全部点击的 {share}',
  'gsc.note.anonymized-queries.summary':
    '为了保护搜索者的隐私，Search Console 不会列出罕见查询，并且最多只导出 {limit} 行。因此，“查询”表的总计低于图表中的总计。',
  'gsc.note.row-limit':
    '{kind, select, query {“查询”表} page {“网页”表} country {“国家/地区”表} other {某个表}}已达到 {limit} 行',
  'gsc.note.row-limit.summary':
    '这是 Search Console 的导出上限，因此可能缺少较少出现的{kind, select, query {查询} page {网页} country {国家/地区} other {行}}。',
  'gsc.note.partial-totals':
    '总计来自{kind, select, query {“查询”表} page {“网页”表} country {“国家/地区”表} device {“设备”表} other {导出的表}}',
  'gsc.note.partial-totals.summary':
    '{kind, select, query {出于隐私原因，罕见查询会被隐藏，因此这些总计低于您网站的实际总计。} page {当您的多个网页出现在同一次搜索中时，每个网页都会被计算一次，因此这些总计可能与您网站的总计不同。} other {它们可能与您网站的总计不同。请加入按日数据表以获得完整总计。}}',
  'gsc.note.comparison-export': '此导出文件将“{primary}”与“{comparison}”进行了比较。',
  'gsc.note.comparison-export.unlabeled': '此导出文件比较了两个日期范围。',
  'gsc.note.filters': '导出设置',

  'page.limit.source':
    '我们检查了您提供的网页代码。网页打开后由程序（JavaScript）添加的文字不包括在内。',
  'page.limit.scope':
    '服务器设置、robots.txt 文件、速度以及来自其他网站的链接，对搜索也很重要。它们不在这次检查范围内。',
  'page.limit.width': '搜索结果按像素而不是字符计算长度，所以这是估计值。',
  'page.head.ok': '重要标记都在正确的位置：网页代码的开头',
  'page.head.broken': '有 {count} 个重要标记位于网页代码的错误部分',
  'page.head.broken.summary':
    '浏览器在 <head> 中遇到了可见内容，因此提前关闭了该部分。搜索引擎可能会跳过后面的某些标记。Google 也会读取 <body> 中的 robots 标记。',
  'page.head.noscript': '有 {count} 个标记可能因为一个 noscript 区块而被忽略',
  'page.head.noscript.summary':
    '<head> 部分的一个 noscript 区块（给不运行程序的浏览器看的内容）里有图片或类似元素。不运行 JavaScript 的工具读到那里就不再读取 <head>。普通浏览器不受影响。',
  'page.check.head': '把位置不对的元素移到下面的可见网页（<body>）中，或把这些标记移到它的上方。',
  'page.check.noscript': '把 noscript 区块移到 <head> 部分的末尾，放在重要标记之后。',
  'page.robots.noindex': '此网页要求搜索引擎不要在结果中显示它',
  'page.robots.noindex.summary':
    '标记中指定的抓取工具读到此规则后，应将该网页从搜索结果中移除。robots 标记适用于所有支持该标记的抓取工具。',
  'page.check.robots':
    '如果希望网页出现在搜索结果中，请检查此处列出的标记是否包含 noindex 或 none。请同时检查 <head> 和 <body>。',
  'page.robots.nofollow': '此网页要求搜索引擎不要跟踪其中的链接',
  'page.robots.nofollow.summary': '搜索引擎不会通过这个网页上的链接去寻找您的其他网页。',
  'page.robots.limited': '此网页限制了搜索引擎展示它的方式',
  'page.robots.limited.summary':
    'nosnippet 或 max-snippet 这样的规则，会改变网页在搜索结果中显示多少内容。',
  'page.robots.indexable': 'HTML 中没有要求从搜索结果中排除此网页的 robots 标记',
  'page.robots.indexable.summary':
    '服务器仍可能通过 X-Robots-Tag 响应头发送 noindex。robots.txt 文件单独控制抓取权限。',
  'page.title.why': '标题是人们在搜索结果中点击的蓝色链接，也是网页在浏览器标签上的名字。',
  'page.check.title':
    '写一个简短的标题，说明网页提供什么，最重要的词放在前面。给每个网页一个自己的标题。',
  'page.title.missing': '此网页没有标题',
  'page.title.empty': '此网页的标题为空',
  'page.title.multiple': '此网页有 {count} 个标题',
  'page.title.multiple.summary': '浏览器使用第一个，搜索引擎可能选用任何一个。请只保留一个。',
  'page.title.short': '标题非常短',
  'page.title.short.summary': '“首页”这样的标题没有告诉人们网页提供什么。',
  'page.title.long': '标题在搜索结果中可能被截断',
  'page.title.long.summary':
    '它大约有 {length} 个字符。搜索结果通常显示约 {fit} 个字符后就会截断。',
  'page.title.ok': '标题存在且长度适中',
  'page.description.why':
    '这是搜索结果中蓝色链接下方的一小段文字。它不是必需的，Google 也常常自己写，但好的说明能帮人们选择您的网页。',
  'page.check.description': '写一两句话，告诉在搜索结果中看到它的人，为什么值得点开您的网页。',
  'page.description.missing': '网页没有用于搜索结果的说明（meta 描述）',
  'page.description.empty': '用于搜索结果的说明是空的',
  'page.description.multiple': '网页有 {count} 段用于搜索结果的说明',
  'page.description.multiple.summary': '请只保留一段，这样就清楚该用哪一段。',
  'page.description.long': '说明在搜索结果中可能被截断',
  'page.description.long.summary': '它大约有 {length} 个字符。链接下方通常能放下约 {fit} 个字符。',
  'page.description.ok': '网页有用于搜索结果的说明',
  'page.lang.missing': '网页没有说明自己使用哪种语言',
  'page.lang.invalid': '语言代码 {value} 无效',
  'page.lang.why': '读屏软件用它以正确的发音朗读文字，浏览器用它提供翻译。',
  'page.check.lang':
    '在网页代码的第一个标记中写上语言，例如简体中文写 <html lang="zh-Hans">，英语写 <html lang="en">。',
  'page.lang.ok': '此网页声明了语言：{value}',
  'page.viewport.missing': '此网页没有针对手机进行设置',
  'page.viewport.why':
    '没有手机设置（viewport 标记）时，手机会把网页缩小显示，像一个很小的电脑网页。Google 主要看网页的手机版本。',
  'page.check.viewport':
    '把这一行加到网页代码开头的 <head> 部分：<meta name="viewport" content="width=device-width, initial-scale=1">',
  'page.viewport.zoom-blocked': '网页禁止访客放大',
  'page.viewport.zoom-blocked.summary': '视力不好的人需要放大才能阅读，而这个网页不允许放大。',
  'page.check.zoom':
    '在手机设置（viewport 标记）中删除 user-scalable=no，以及小于 2 的 maximum-scale。',
  'page.viewport.ok': '此网页已针对手机进行设置',
  'page.canonical.missing': '网页没有主地址标记（canonical）',
  'page.canonical.missing.summary':
    '对大多数网页来说这没问题。如果同一个网页能通过多个地址打开，这个标记会告诉搜索引擎哪个是正式地址。',
  'page.canonical.multiple': '网页有 {count} 个互相矛盾的主地址标记（canonical）',
  'page.canonical.multiple.summary': '当这些标记指向不同的地址时，搜索引擎可能全部忽略。',
  'page.canonical.invalid': '主地址标记（canonical）中的 {href} 不是有效地址',
  'page.canonical.relative': '主地址标记（canonical）中的地址不完整',
  'page.canonical.relative.summary':
    '不完整的地址也能用，但以 https:// 开头的完整地址能避免出错，Google 也建议这样写。',
  'page.canonical.other-site': '主地址标记（canonical）指向另一个网站：{host}',
  'page.canonical.other-site.summary':
    '搜索引擎可能显示那个网站的网页，而不是您的网页。只有当这个网页是它的副本时，这样才对。',
  'page.canonical.other-page': '主地址标记（canonical）指向另一个网页',
  'page.canonical.other-page.summary': '搜索引擎可能把这个网页当作副本，改为显示另一个网页。',
  'page.canonical.self': '主地址标记（canonical）指向这个网页',
  'page.canonical.present': '网页有一个主地址标记（canonical）',
  'page.h1.missing': '此网页没有主标题（h1）',
  'page.h1.why': '主标题告诉每位访客（包括使用读屏软件的人）网页讲的是什么。',
  'page.h1.multiple': '此网页有 {count} 个主标题（h1）',
  'page.h1.multiple.summary': '这是允许的，但只有一个主标题通常会让网页更清楚。',
  'page.headings.skipped': '标题跳过了一级：从 h{from} 跳到 h{to}',
  'page.headings.skipped.summary':
    '很多使用读屏软件的人会像看目录一样，按标题浏览网页。跳过一级会让人以为少了什么。',
  'page.headings.empty': '有 {count} 个小标题为空',
  'page.headings.empty.summary': '读屏软件会读出这些标题，但它们什么也没说。',
  'page.headings.ok': '{count} 个小标题构成了清晰的大纲',
  'page.images.missing-alt': '有 {count} 张图片没有说明（替代文本）',
  'page.images.missing-alt.summary': '看不到图片的人和搜索引擎，都不知道图片里是什么。',
  'page.check.alt': '在每张图片的替代文本中用几个字描述它；纯装饰的图片可以留空。',
  'page.images.ok': '{count} 张图片都有说明（替代文本）',
  'page.links.unnamed': '有 {count} 个链接没有文字',
  'page.links.unnamed.summary': '读屏软件会读出这些链接，却说不出它们通向哪里。',
  'page.check.link-names':
    '给每个链接几个看得见的字；如果链接只是一个图标，就给它一个隐藏名字（aria-label）。',
  'page.links.javascript': '有 {count} 个链接运行程序，而不是指向一个地址',
  'page.links.javascript.summary': '搜索引擎无法跟踪这些链接，可能找不到链接后面的网页。',
  'page.check.links-javascript': '在这些链接中都写上真实地址，例如 href="/contact"。',
  'page.links.summary':
    '{total, plural, =0 {此网页没有链接} other {此网页链接到 {total} 个网址：{internal} 个在本网站，{external} 个在其他网站}}',
  'page.links.nofollow': '有 {count} 个链接被标为 nofollow，即要求搜索引擎不要跟踪。',
  'page.structured-data.invalid': '有 {count} 段结构化数据无法读取',
  'page.structured-data.invalid.summary':
    '结构化数据是向搜索引擎介绍网页的代码，代码有错误时会被忽略。Google 的富媒体搜索结果测试会显示这些错误。',
  'page.structured-data.found': '此网页包含结构化数据：{types}',
  'page.structured-data.untyped': '此网页包含结构化数据，但没有说明它描述的是什么',
  'page.structured-data.found.summary':
    '我们确认了它可以读取。它能否给您的搜索结果加上星级或价格等额外信息，可以用 Google 的富媒体搜索结果测试查看。',
  'page.hreflang.invalid': '部分语言标记（hreflang）使用了无效代码：{values}',
  'page.hreflang.invalid.summary':
    '搜索引擎会忽略代码无法识别的语言标记。英国的代码是 GB，不是 UK。',
  'page.hreflang.no-self': '语言标记（hreflang）没有包含这个网页',
  'page.hreflang.no-self.summary': '每个语言版本除了列出其他版本，也应该列出自己。',
  'page.hreflang.ok': '此网页列出了 {count} 个语言版本',
  'page.hreflang.limit':
    '我们只能检查这个网页。它列出的每个网页也必须反过来列出这个网页，否则搜索引擎会忽略这些标记。',
  'page.charset.missing': '网页没有说明文字的编码方式',
  'page.charset.missing.summary': '如果服务器也没有说明，浏览器可能猜错，把文字显示成乱码。',
  'page.check.charset': '把 <meta charset="utf-8"> 作为网页代码开头 <head> 部分的第一行。',
  'page.charset.legacy': '网页的文字使用旧的 {value} 编码',
  'page.charset.legacy.summary': 'UTF-8 是网页的标准编码：它涵盖所有语言的文字。',
  'page.charset.ok': '网页使用 UTF-8，文字能正确显示',
  'page.social.missing': '分享出去的链接可能显示不完整：缺少 {tags}',
  'page.social.missing.summary':
    '微信、WhatsApp、社交网络和聊天应用会用这些标记（Open Graph）生成链接预览：一个标题、一段简短文字和一张图片。它们不影响您在搜索结果中的排名。',
  'page.social.ok': '网页有链接预览标记',
  'page.limit.fetched':
    '我们检查了服务器为这个地址发送的网页代码。网页打开后由程序（JavaScript）添加的文字不包括在内。',
  'page.limit.scope.fetched': '加载速度和来自其他网站的链接也会影响搜索，但不在本次检查范围内。',

  'http.status': '服务器没有返回网页，而是返回了代码 {status}',
  'http.status.summary':
    '搜索引擎只显示能正常打开的网页（代码 200）。404“找不到”这样的错误代码和重定向，会让这个地址无法出现在搜索结果中。',
  'http.check.status':
    '在浏览器中打开这个地址。如果没有出现网页，请检查网站中这个地址的设置，或询问主机服务商。',
  'http.https': '网页没有使用安全连接（HTTPS）',
  'http.https.summary':
    '浏览器会在没有 HTTPS 的网页旁显示“不安全”，搜索引擎也更喜欢网页的安全版本。',
  'http.check.https':
    '在主机控制面板中启用 SSL 证书（通常免费），并让每个 http:// 地址自动打开对应的 https:// 版本。',
  'http.x-robots-tag': '服务器要求搜索引擎不要在结果中显示此网页',
  'http.x-robots-tag.summary':
    '您的服务器把这条指令放在一个隐藏的标头（X-Robots-Tag）中随网页发送，所以它不会出现在网页代码里，很容易被忽略。',
  'http.check.x-robots-tag':
    '如果这个网页应该出现在搜索中，请在服务器、主机或 CDN 设置中删除 X-Robots-Tag 里的 noindex，或请负责管理的人处理。',
  'http.robots-txt': '您的 robots.txt 文件阻止搜索引擎读取这个网页',
  'http.robots-txt.summary':
    'robots.txt 是告诉搜索引擎可以访问哪些网页的文件。Google 不会读取被它屏蔽的网页，所以看不到这个网页的内容。',
  'http.check.robots-txt':
    '如果这个网页应该出现在搜索中，请从 robots.txt 中删除这条规则，或把它改成只屏蔽您想隐藏的内容。',
  'http.robots-txt.unreadable': '我们无法打开您网站的 robots.txt 文件',
  'http.robots-txt.unreadable.summary':
    '当 robots.txt 显示服务器错误时，Google 会停止读取您的整个网站，直到能再次打开这个文件。请确认它能打开。',
  'http.redirects': '这个地址在打开网页前把访客转到其他地址 {count} 次',
  'http.redirects.summary':
    '每一次重定向都多一步，会让网页对访客和搜索引擎都变慢。请让链接直接指向最终地址。',
  'http.ok': '服务器正常提供网页',
  'http.ok.summary':
    '网页通过安全连接（HTTPS）正常打开，robots.txt 文件和服务器设置都没有挡住搜索引擎。',

  'analyst.do.status': '让这个地址能打开网页',
  'analyst.do.status.how':
    '我们打开这个地址时，服务器没有返回网页，而是返回了代码 {status}。\n1. 如果网页换了地址，请用永久重定向（301）把访问旧地址的人带到新地址。\n2. 如果网页是被误删的，请把它恢复。\n3. 如果服务器报错，请让您的主机服务商检查。',
  'analyst.do.https': '让网站使用安全连接（HTTPS）',
  'analyst.do.https.how':
    '1. 在主机控制面板中启用 SSL 证书。很多主机服务商免费提供（Let’s Encrypt）。\n2. 让每个 http:// 地址自动打开对应的 https:// 版本（301 重定向）。\n3. 在网站地图和网页的主地址标记（canonical）中使用安全地址：{url}',
  'analyst.do.header-noindex': '阻止服务器把网页从搜索中隐藏',
  'analyst.do.header-noindex.how':
    '服务器发送的指令是：{header}。\n1. 在服务器、主机或 CDN（例如 Cloudflare 这类服务）的设置中找到它，或请负责管理的人处理。\n2. 删除其中的 noindex 一词。\n3. 在这里重新检查网页，确认已经生效。',
  'analyst.do.robots-txt': '允许搜索引擎读取这个网页',
  'analyst.do.robots-txt.how':
    'robots.txt 文件中的规则 {rule} 屏蔽了 {path}。\n1. 打开网站根目录下的 robots.txt 文件，或网站 SEO 设置中的对应选项。\n2. 删除这一行，或把它改成只屏蔽您真正想隐藏的网页。',
  'analyst.do.robots-txt-error': '让 robots.txt 文件能正常打开',
  'analyst.do.robots-txt-error.how':
    '在浏览器中打开 {url}。\n1. 它应该很快打开，并显示一小段规则。\n2. 如果您不需要任何规则，显示“找不到”（404）也可以。\n3. 它绝不能显示服务器错误。如果出现错误，请让主机服务商修复。',
  'analyst.do.redirects': '链接直接指向最终地址',
  'analyst.do.redirects.how':
    '1. 在菜单、链接、网站地图和网页的主地址标记（canonical）中使用最终地址：{url}\n2. 让每个旧地址一步直接跳到这里。',
  'analyst.do.noindex': '允许搜索引擎显示这个网页',
  'analyst.do.noindex.how':
    '1. 确认该网页应出现在搜索结果中。\n2. 从相关标记中移除 `noindex`。如有 `none`，请将其改为 `nofollow` 以保留对链接的限制，或移除 `none` 以解除这两项限制。',
  'analyst.do.nofollow': '决定搜索引擎是否应跟踪这个网页上的链接',
  'analyst.do.nofollow.how':
    '如需允许抓取工具跟踪链接，请从相关标记中移除 `nofollow`。如果网页仍应排除在搜索结果之外，请将 `none` 改为 `noindex`。',
  'analyst.do.head': '把重要标记移回网页代码的开头',
  'analyst.do.head.how':
    '1. 找到下方依据中提到的元素。\n2. 把它移出 `<head>`，放到可见网页（`<body>`）中，位于 title、meta 和 link 标记之后。',
  'analyst.do.title-missing': '给网页加一个标题',
  'analyst.do.title-missing.how':
    '1. 把这一行加到网页代码开头的 `<head>` 部分，或填进网站设置中的“标题”栏：{snippet}\n2. {suggested, select, yes {按您自己的说话方式修改文字。} other {把 … 换成网页提供的内容，不超过约 60 个字符。}}',
  'analyst.do.title': '重写网页标题',
  'analyst.do.title.how':
    '1. 先写网页提供什么，品牌放在最后。\n2. 控制在约 60 个字符以内，否则会在搜索结果中被截断。{suggested, select, yes {\n例如：{snippet}} other {}}',
  'analyst.do.description': '为搜索结果写一段简短说明',
  'analyst.do.description.how':
    '1. 把这一行加到网页代码开头的 `<head>` 部分，或填进网站设置中的“描述”栏：{snippet}\n2. {suggested, select, yes {按您自己的说话方式修改文字。} other {把 … 换成一两句话，说明这个网页为什么值得点开。}}',
  'analyst.do.lang': '告诉浏览器网页使用的语言',
  'analyst.do.lang.how':
    '把网页代码的第一个标记写成 {snippet}。在很多建站工具中，这就是“网站语言”设置。',
  'analyst.do.language-mismatch': '标明文字实际使用的语言',
  'analyst.do.language-mismatch.how':
    '网页声明自己是{declaredLanguage}，但文字其实是{detectedLanguage}。请把网页代码的第一个标记改成 {snippet}。',
  'analyst.do.viewport': '让网页适配手机屏幕',
  'analyst.do.viewport.how':
    '1. 在网页代码开头的 `<head>` 部分，找到以 `<meta name="viewport"` 开头的那一行。如果没有，就加上这一行：{snippet}\n2. 如果那一行里有 user-scalable=no，或 maximum-scale 小于 2，请删除这一部分，让访客可以放大。',
  'analyst.do.zoom': '允许访客放大网页',
  'analyst.do.canonical': '修正主地址标记（canonical）',
  'analyst.do.canonical.how':
    '当一个网页可以通过多个地址打开时，这个标记告诉搜索引擎哪个才是正式地址。\n1. 在网页代码开头的 `<head>` 部分只保留一个这样的标记。\n2. 在里面写上您希望在搜索结果中显示的完整地址：{snippet}',
  'analyst.do.h1': '给网页一个主标题',
  'analyst.do.h1.how':
    '主标题是网页顶部的大标题，在代码中叫作 h1。\n在顶部加一个说明网页提供什么的主标题，例如 {snippet}。',
  'analyst.do.generic-heading': '让主标题说明网页提供什么',
  'analyst.do.generic-heading.how':
    '“{heading}”可以是任何网站的标题。请改写成这个网页的主题，例如 {snippet}。',
  'analyst.do.heading-order': '按顺序排列标题',
  'analyst.do.heading-order.how':
    '标题就像目录：先是主标题（h1），然后是各部分的标题（h2），再是部分内部的小标题（h3）。\n给每个部分一个 h2，给部分中的每一小块一个 h3，不要跳级。',
  'analyst.do.heading-empty': '填写或删除空标题',
  'analyst.do.heading-empty.how': '在每个空标题里写几个字；如果它只是用来留空白，就删掉。',
  'analyst.do.alt': '为重要的图片写说明',
  'analyst.do.alt.how':
    '有 {count} 张图片需要说明（替代文本）。\n1. 为每张图片写几个字，说明它展示的内容，例如“红色跑鞋，侧面图”。\n2. 如果图片只是装饰，就让说明留空。\n从 {examples} 开始。',
  'analyst.do.link-names': '给每个链接一个名字',
  'analyst.do.link-names.how':
    '有 {count} 个链接需要名字。\n1. 给每个链接几个看得见的字，例如“查看价格”。\n2. 如果链接只是一个图标，就给它一个供读屏软件读的隐藏名字，例如 `aria-label="Instagram"`。\n从 {examples} 开始。',
  'analyst.do.crawlable': '在链接中使用真实地址',
  'analyst.do.crawlable.how':
    '这些链接运行一个小程序（javascript:），而不是指向一个地址。\n把它们都改成普通链接，写上所打开网页的地址，例如 `href="/contact"`。',
  'analyst.do.structured-data': '修正结构化数据',
  'analyst.do.structured-data.how':
    '1. 打开 Google 的富媒体搜索结果测试：search.google.com/test/rich-results\n2. 输入网页地址，修正它列出的错误。\n3. 再次测试，直到没有错误。',
  'analyst.do.hreflang': '把网页的各语言版本连接起来',
  'analyst.do.hreflang.how':
    '语言标记（hreflang）告诉搜索引擎，应向说哪种语言的人显示网页的哪个版本。\n1. 使用标准代码：简体中文用 zh-Hans，繁体中文用 zh-Hant，英语用 en。\n2. 在每个版本的 `<head>` 部分列出所有版本，包括网页本身。\n3. 在列表中的每个网页上放同样的列表，让各版本互相指向。',
  'analyst.do.charset': '让文字正确显示（UTF-8）',
  'analyst.do.charset.how': '把这一行作为网页代码开头 `<head>` 部分的第一行：{snippet}',
  'analyst.do.social': '添加链接预览标记',
  'analyst.do.social.how':
    '把这几行加到网页代码开头的 `<head>` 部分，然后填上您自己的标题、文字和图片地址：{snippet}',
  'analyst.do.thin': '多介绍一些您提供的内容',
  'analyst.do.thin.how':
    '请用您自己的话补充：\n1. 您提供什么。\n2. 适合什么人。\n3. 您在哪里（如果重要）。\n4. 访客下一步该做什么：例如打电话、预约或购买。',
  'analyst.why.language-mismatch': '读屏软件会按网页声明的语言朗读文字，浏览器也会据此提供翻译。',
  'analyst.why.generic-heading':
    '主标题告诉访客和搜索引擎网页讲的是什么。“欢迎光临”这样的问候什么也没说。',
  'analyst.why.generic-title':
    '“{title}”可以是任何网页的标题，而标题是人们在搜索结果中最先读到的内容。',
  'analyst.why.thin': '搜索引擎和访客通过文字理解网页。文字太少，他们就看不出您提供什么。',
  'analyst.evidence.declared': '声明的语言',
  'analyst.evidence.detected': '正文语言',
  'analyst.evidence.words': '词数',
  'analyst.note.topic-title': '网页谈得最多的是“{topic}”，但标题里没有提到。可以考虑加上。',
  'analyst.note.topic-h1': '主标题没有提到网页的主题“{topic}”。',
  'analyst.note.topic-description': '搜索结果中的说明没有提到“{topic}”。',
  'analyst.note.brand': '标题中没有您的品牌“{brand}”。放在最后，可以帮助人们在搜索结果中认出您。',
  'analyst.note.thin': '文字比较短（{words} 个词）。请确认它回答了客户常问的问题。',
  'analyst.note.long-sentences':
    '句子平均有 {average} 个词。较短的句子更易阅读，在手机上尤其如此。',
  'analyst.note.same-title-description':
    '标题和说明说的是同一件事。请用说明补充细节，比如价格、地点或您的特色。',
  'analyst.note.description-short': '说明较短（{count} 个字符），还可以再加一句吸引人点击的话。',
  'analyst.note.headings-few':
    '网页没有分部分的标题。标题能帮访客快速浏览，也能让搜索引擎看出网页的结构。',
  'analyst.note.internal-links':
    '网页没有链接到您网站上的其他网页。指向相关网页的链接能帮助访问者和搜索引擎找到它们。',
  'analyst.note.contact':
    '网页显示了联系方式。LocalBusiness 或 Organization 类型的结构化数据可以向搜索引擎介绍您的商家：名称、地址、电话和营业时间。',
  'analyst.note.prices':
    '网页提到了价格。Product 或 Offer 类型的结构化数据可以向搜索引擎介绍这些价格，价格也可能因此显示在搜索结果中。',
  'analyst.note.slow':
    '服务器用了 {seconds} 秒才发送网页。目标是远低于 1 秒：可以向主机服务商询问缓存或更快的主机方案。',
  'analyst.note.compression':
    '网页代码（{kilobytes} KB）没有压缩就发送了。在服务器上开启压缩（gzip 或 Brotli）可以让它更小、更快；主机服务商可以帮您开启。',
  'analyst.note.heavy':
    '仅网页代码就有 {kilobytes} KB，大网页在手机上打开很慢。请找出写在网页里、可以移到单独文件中的数据或脚本。',
  'analyst.note.hsts':
    '安全连接（HTTPS）可以使用，但服务器没有要求浏览器始终使用它。主机服务商可以开启这项设置（HSTS）。',
  'analyst.note.sitemap':
    '您的 robots.txt 没有写明网站地图（所有网页的列表）在哪里。请加一行“Sitemap: https://example.com/sitemap.xml”，换成您自己的地址，让搜索引擎找到每个网页。',
  'analyst.caveat.scope':
    '这项分析只读取这个网页。它看不到您的排名、竞争对手、来自其他网站的链接，也看不到网页在手机上打开有多快。',
  'analyst.caveat.pasted':
    '因为您粘贴的是网页代码，我们无法检查服务器如何响应，也无法检查 robots.txt 文件。',
  'analyst.caveat.little-text':
    '网页代码里的文字很少。如果文字是之后由程序（JavaScript）添加的，搜索引擎看到的可能比访客少。',
  'analyst.caveat.no-language': '我们无法从文字判断网页的语言，所以跳过了需要读取文字的检查。',
  'analyst.caveat.ideas': '标题和说明的建议来自网页自己的文字。请修改得更像您的说话方式。',
  'analyst.summary.strong': '网页状况良好：我们没有发现让它无法被搜索到的问题，基础内容也都齐全。',
  'analyst.summary.fair': '网页可以被找到，但有 {count} 个问题拖了后腿。',
  'analyst.summary.weak': '有 {count} 个严重问题，可能让人们找不到或无法使用这个网页。',
  'analyst.summary.blocked': '目前，搜索引擎被告知不要显示这个网页，或者无法访问它。',
  'analyst.summary.topic': '正文主要讲的是“{topic}”。',
  'analyst.summary.start': '先从这一步开始：{action}。',
  'analyst.summary.done': '已经没有紧急的事项。请保持文字更新，修改后再检查一次网页。',

  'mentions.kind.citation': '附带链接引用',
  'mentions.kind.mention': '提及但未附链接',
  'mentions.method.own-check': '我亲自询问了助手',
  'mentions.method.shared-with-me': '别人分享给我的',
  'mentions.method.screenshot': '来自截图',
  'mentions.method.other': '其他方式',
  'mentions.certainty.confirmed': '已确认',
  'mentions.certainty.uncertain': '不确定',
  'mentions.error.required': '此项为必填项。',
  'mentions.error.too-long': '最多使用 {max} 个字符。',
  'mentions.error.invalid-url': '请输入以 https:// 或 http:// 开头的完整网址。',
  'mentions.error.invalid-date': '请输入有效的日期。',
  'mentions.error.future-date': '日期不能晚于今天。',
  'mentions.error.invalid-choice': '请选择其中一个选项。',
  'mentions.limit.scope':
    '这些是您记录的提及。它们表明您在哪里看到过自己的网站，而不是 AI 助手总体上提及它的频率。',

  // AI visibility check
  'visibility.approximate': '近似可见度',
  'visibility.approximate.why':
    '我们通过程序提问，而不是在人们使用的应用里提问，所以回答可能与人们看到的不同。回答也会每天变化。请把这些结果当作估计，而不是测量。',
  'visibility.paid-tools': '此检查使用 {provider} 上的付费工具。',
  'visibility.cost.calls': '{questions} 个问题 × {engines} 个 AI × {repeats} 次 = {calls} 次调用',
  'visibility.cost.estimate': '预计费用：{calls} 次调用，约 {amount}。',
  'visibility.cost.unpriced': '有 {calls} 次调用未标明价格，因此未计入估算。',
  'visibility.cost.billing':
    '{billing, select, account {此费用不包含在您的 SearchUnveil 订阅和 {trialDays} 天免费试用中，将从您自己的 {provider} 账户扣除。} other {此费用不包含在您的 SearchUnveil 订阅和 {trialDays} 天免费试用中，将从您的 {provider} 余额中扣除。}}',
  'visibility.cost.failed-free': '失败的调用不收费。',
  'visibility.cost.confirm': '要继续吗？',
  'visibility.cost.reduce':
    '想少花钱，可以少问几个问题、少选几个 AI，或减少每个问题的重复次数。竞争对手不额外收费。',
  'visibility.cost.actual': '此检查共进行了 {calls} 次调用，费用约 {amount}。',
  'visibility.cost.actual.unpriced': '有 {calls} 次已计费的调用未标明价格，未计入总额。',
  'visibility.cost.interrupted':
    '您停止检查时，有 {calls} 次调用被中断；{provider} 仍可能对其收费。',
  'visibility.cell.cited': '已引用',
  'visibility.cell.position': '第 {position} 个来源',
  'visibility.cell.named': '提到名称，无链接',
  'visibility.cell.absent': '未出现',
  'visibility.cell.no-answer': '无回答',
  'visibility.cell.rate': '{count}/{answers}',
  'visibility.summary': '在 {answers} 个回答中，有 {present} 个出现了您。',
  'visibility.summary.competitor': '在 {answers} 个回答中，有 {present} 个出现了 {name}。',
  'visibility.summary.none': '没有收到任何回答，因此暂时没有可比较的内容。',
  'visibility.stopped': '您停止了检查，因此这些结果只包括停止前收到的回答。',
  'visibility.other-sources': '代替您被引用的网站',
  'visibility.failure':
    '{reason, select, unavailable {AI 不可用} rate-limited {同时发出的请求过多} refused {AI 拒绝回答} no-balance {余额不足} timeout {未能及时回答} stopped {已由您停止} other {出现错误}}',
  'visibility.cost.failed-charged': '失败的调用也会收费。',
  'visibility.cost.failed-free-count': '有 {calls} 次调用失败，未收费。',
  'visibility.engine.unavailable':
    '{count, plural, other {无法在 {provider} 上检查 {products}：该平台未提供相应工具。}}',
  'visibility.engine.price': '每次调用 {price}，此次检查约 {cost}',
  'visibility.engine.unpriced': '未标明价格',
  'visibility.engine.cheapest': '最便宜',
  'visibility.engine.chosen': '已选',
  'visibility.column.question': '问题',
  'visibility.source.count': '{site}：在 {count} 个回答中被引用',
  'visibility.calls.failed': '有 {count} 次调用没有得到回答：{reasons}。',
  'visibility.heading.engines': '可选择的 AI 和模型',
  'visibility.heading.cost': '费用',
  'visibility.trend.title': '随时间的变化',
  'visibility.trend.point': '{date}：{answers} 个回答中有 {present} 个',
  'visibility.trend.basis': '我们只比较所有检查共有的部分：{questions} 个问题和 {products}。',
  'visibility.trend.skipped': '已排除 {count} 次针对其他网站、国家或语言的检查。',
  'visibility.trend.not-checked': '未检查',

  // Pricing
  'pricing.trial':
    '{trialDays} 天免费试用仅涵盖 SearchUnveil 订阅。AI 可见度检查使用 {provider} 上的付费工具，试用期间其费用同样从您的 {provider} 余额中扣除。',

  // AI visibility check: plans and quotas
  'plan.name':
    '{plan, select, starter {入门版} pro {专业版} agency {机构版} unlimited {无限版} trial {免费试用} other {套餐}}',
  'visibility.level.full': '完整检查：AI 会搜索网络，并检查其来源。',
  'visibility.level.basic':
    '基础检查，不进行网络搜索：显示 AI 是否凭已学到的知识认识您的品牌。不检查来源。',
  'visibility.quota.uses': '此检查将使用 {questions} 个问题。',
  'visibility.quota.cached':
    '其中 {cached} 个问题已在过去 24 小时内由所有 AI 回答，因此不计入额度。',
  'visibility.quota.remaining': '本月您还剩 {remaining} 个问题。',
  'visibility.quota.remaining.trial': '您的免费试用还剩 {remaining} 个问题。',
  'visibility.quota.not-enough': '这超过了您的剩余额度，因此检查无法开始。您可以：',
  'visibility.quota.trial-ended': '您的免费试用已结束。请选择套餐以继续检查：',
  'visibility.quota.option.questions': '最多提问 {count} 个问题',
  'visibility.quota.option.repeats':
    '{count, plural, =1 {每个问题只问一次} other {每个问题最多提问 # 次}}',
  'visibility.quota.option.upgrade':
    '{plan, select, starter {改用入门版} pro {改用专业版} agency {改用机构版} unlimited {改用无限版} other {选择一个套餐}}：每月 {questions} 个问题，每天最多 {perDay} 个',
  'visibility.quota.option.extra-pack': '购买额外的问题包',
  'visibility.quota.option.wait': '等到 {date}，届时您的问题额度会更新',
  'visibility.trial.once':
    '免费试用包含一个问题，会向所有 AI 提问。每人每种付款方式仅限一次，同一人的其他账户不会再次获得。',
  'visibility.quota.unlimited': '您的套餐没有每月上限。',
  'visibility.quota.remaining.day':
    '{remaining, plural, =0 {今天您不能再提问了} other {今天您还可以提问 # 个问题}}，每天最多 {limit} 个问题。',
  'visibility.quota.option.upgrade.unlimited':
    '{plan, select, starter {改用入门版} pro {改用专业版} agency {改用机构版} unlimited {改用无限版} other {选择一个套餐}}：无每月上限，每天最多 {perDay} 个问题',
  'visibility.quota.option.wait.day': '等到 {time}，届时您的每日上限会重置',
  'visibility.quota.basic-not-in-trial': '免费试用不包含基础检查。所有套餐都包含：',
  'visibility.trial.models':
    '在免费试用中，每个 AI 都使用其标准模型回答，无法选择模型。购买套餐后，您可以为每个 AI 选择模型。',
  'visibility.trial.model-choice':
    '免费试用中无法选择模型，因此此检查无法使用您选择的模型开始。去掉模型选择后，每个 AI 都会使用其标准模型回答。购买套餐后，您可以为每个 AI 选择模型。',
  'visibility.engines.one-per-ai':
    '请为每个 AI 选择一个模型：一个问题只计一次，因此每个 AI 只回答一次。',
  'visibility.paused': 'AI 检查目前已暂停。请稍后再试。',
  'visibility.daily-limit.subscriber':
    '您现在无法运行此检查，因为您的账户已达到今天的 AI 检查上限。每个账户都有每日上限，这样即使许可证密钥泄露或程序失控，您的问题额度也不会在一天内耗尽。您的问题额度没有被扣除。',
  'visibility.daily-limit.server':
    '您现在无法运行此检查，因为今天为所有 SearchUnveil 用户提供的 AI 容量已用完。此上限用于控制服务成本。您的账户没有任何问题，您的问题额度也没有被扣除。',
  'visibility.daily-limit.renews': '您可以从 {time} 起再次检查。',
  'visibility.trial.daily-limit':
    '您现在无法提出免费问题，因为今天的免费试用问题额度已用完。为了让每个人都能免费试用，我们每天为所有免费试用共同预留有限数量的问题。您的账户没有任何问题。',
  'visibility.trial.daily-limit.kept': '您的免费问题尚未使用，会为您保留。您可以从 {time} 起提问。',
  'visibility.trial.daily-limit.ends':
    '您的免费试用将于 {time} 结束，早于新的试用问题额度发放时间。因此，您在试用期内将无法再提出免费问题。',
  'visibility.trial.daily-limit.meanwhile':
    '您仍可继续使用网页检查和 Search Console 分析。套餐不受此限制影响，选择套餐即可立即检查。',
  'visibility.reused': '已重用过去 24 小时内的 {count} 个回答。',
  'visibility.license.invalid': '此许可证密钥无效。请检查，或申请新的密钥。',

  'diagnostic.input.empty': '此文件为空。',
  'diagnostic.input.binary': '这不是文本文件。请选择 CSV 文件，或 Search Console 下载的 ZIP 文件。',
  'diagnostic.input.spreadsheet':
    '这是电子表格工作簿。请将其另存为 CSV，或使用 Search Console 提供的原始 ZIP 文件。',
  'diagnostic.input.unsupported-type': '不支持此类型的文件。',
  'diagnostic.encoding.legacy-fallback':
    '此文件不是以 UTF-8 保存的，因此我们按 {encoding} 读取了它。如果文字显示有误，请从 Search Console 重新导出文件，且不要先用电子表格打开。',
  'diagnostic.encoding.utf16-without-bom': '此文件使用 {encoding} 编码。我们已自动识别。',
  'diagnostic.csv.no-header':
    '此文件没有标题行，也就是写有列名（例如“点击次数”和“展示”）的第一行。请从 Search Console 重新导出文件。',
  'diagnostic.csv.unterminated-quote':
    '某个值以引号开头，但引号一直没有闭合，文件可能不完整。请从 Search Console 重新导出。',
  'diagnostic.csv.stray-quote': '某个值中间出现了引号。我们按原样保留了它。',
  'diagnostic.csv.text-after-quote': '结束引号之后还有文字。我们将其保留为值的一部分。',
  'diagnostic.csv.field-count': '这一行有 {actual} 个值，但第一行列出了 {expected} 个列名。',
  'diagnostic.csv.too-many-rows': '此文件超过 {limit} 行，这是我们能读取的上限。',
  'diagnostic.csv.too-many-columns': '某一行超过 {limit} 列，这是我们能读取的上限。',
  'diagnostic.csv.field-too-long': '某个值超过 {limit} 个字符，这是我们能读取的上限。',
  'diagnostic.zip.invalid': '此 ZIP 文件已损坏或不完整。请尝试重新下载。',
  'diagnostic.zip.multi-disk':
    '此 ZIP 文件被拆分成了多个部分。请选择一个完整的 ZIP 文件，例如 Search Console 下载的那个。',
  'diagnostic.zip.encrypted': '此 ZIP 文件受密码保护。请使用没有密码的导出文件。',
  'diagnostic.zip.unsupported-method':
    '此 ZIP 文件中的“{entry}”使用了我们无法读取的压缩方式。请先在电脑上解压，再选择其中的 CSV 文件。',
  'diagnostic.zip.too-many-entries': '此 ZIP 文件包含超过 {limit} 个文件。',
  'diagnostic.zip.entry-too-large': '此 ZIP 文件中的“{entry}”解压后超过 {megabytes} MB。',
  'diagnostic.zip.suspicious-ratio':
    '此 ZIP 文件中的“{entry}”压缩程度过高，解压可能不安全，因此我们停止了处理。',
  'diagnostic.zip.overlapping-entries':
    '此 ZIP 归档中的文件相互重叠，这表明归档已损坏或不安全，因此我们停止了处理。',
  'diagnostic.zip.corrupt-entry': '此 ZIP 文件中的“{entry}”已损坏。',
  'diagnostic.zip.checksum-mismatch': '此 ZIP 文件中的“{entry}”已损坏。请重新下载 ZIP 文件。',
  'diagnostic.zip.no-csv':
    '此 ZIP 文件中没有 CSV 文件。请选择从 Search Console“效果”报告下载的 ZIP 文件。',
  'diagnostic.zip.website':
    '此 ZIP 文件包含的是一个网站，而不是 Search Console 导出文件：{files, plural, other {# 个文件}}中有 {pages, plural, other {# 个网页}}。网页检查可以检查其中的每个网页。',

  'diagnostic.gsc.no-tables':
    '我们没有在您选择的文件中找到 Search Console 数据。请在 Search Console 中打开“效果”报告，并导出为 CSV。',
  'diagnostic.gsc.unrecognized-table': '此文件看起来不像 Search Console 的效果导出文件。',
  'diagnostic.gsc.duplicate-table':
    '您选择了多个{kind, select, date {按日数据} query {“查询”} page {“网页”} country {“国家/地区”} device {“设备”} searchAppearance {“搜索结果呈现”} other {同类}}表。我们使用了第一个。',
  'diagnostic.gsc.columns-inferred':
    '我们没有识别出列名，因此按照 Search Console 的标准列顺序匹配了各列，并检查了它们的值。',
  'diagnostic.gsc.dimension-inferred':
    '我们没有识别出第一列的名称。{kind, select, date {它的值是日期。} page {它的值是网页地址。} other {我们将按原样显示它的值。}}',
  'diagnostic.gsc.missing-columns':
    '此表缺少{metric, select, clicks {“点击次数”} impressions {“展示次数”} ctr {“点击率”} position {“排名”} other {“{metric}”}}列。',
  'diagnostic.gsc.invalid-number': '“{value}”不是有效的数字。',
  'diagnostic.gsc.invalid-date': '“{value}”不是有效的日期。',
  'diagnostic.gsc.ambiguous-dates':
    '我们无法判断这些日期是以日还是以月开头。请从 Search Console 重新导出文件，不要进行编辑。',
  'diagnostic.gsc.mixed-decimal-separators':
    '“{column}”列混用了小数点和小数逗号，例如 2.5 和 2,5。请从 Search Console 重新导出文件，且不要先用电子表格打开。',
  'diagnostic.gsc.decimal-comma': '“{column}”列用逗号表示小数，例如 2,5。我们已正确读取。',
  'diagnostic.gsc.ctr-as-fraction': '“{column}”列以小数形式给出点击率：0.05 表示 5%。',
  'diagnostic.gsc.clicks-exceed-impressions':
    '这一行的点击次数（{clicks}）多于展示次数（{impressions}），而 Search Console 从不会报告这种情况。',
  'diagnostic.gsc.columns-swapped':
    '大多数行的点击次数都多于展示次数。这两列可能被调换了，因此我们没有使用此表。',
  'diagnostic.gsc.ctr-mismatch':
    '有 {rows} 行的点击率与点击次数除以展示次数的结果不符。文件可能被编辑过。',
  'diagnostic.gsc.position-out-of-range': '“{value}”不是有效的平均排名。排名从 1 开始。',
  'diagnostic.gsc.duplicate-key': '“{key}”出现了不止一次。我们使用了第一行。',
  'diagnostic.gsc.empty-key': '这一行的第一列为空，因此我们跳过了它。',
  'diagnostic.gsc.empty-table': '此表中没有可用的行。',

  'diagnostic.mentions.invalid-json':
    '我们无法读取此文件。请选择您从 SearchUnveil 保存的提及记录。',
  'diagnostic.mentions.invalid-format': '此文件不是 SearchUnveil 提及记录。',
  'diagnostic.mentions.unsupported-version':
    '此提及记录由更新版本的 SearchUnveil 创建（格式 {version}）。',
  'diagnostic.mentions.too-many': '此记录包含超过 {limit} 条提及，这是我们能读取的上限。',
  'diagnostic.mentions.invalid-field': '第 {index} 条：“{field}”缺失或无效。',
  'diagnostic.mentions.duplicate-id': '第 {index} 条与之前的某条记录重复。我们保留了第一条。',

  // Diagnostics: saved AI visibility checks
  'diagnostic.visibility.invalid-json':
    '我们无法读取此文件。请选择您从 SearchUnveil 保存的 AI 可见度检查。',
  'diagnostic.visibility.invalid-format': '此文件不是 SearchUnveil 保存的 AI 可见度检查。',
  'diagnostic.visibility.unsupported-version':
    '此检查由更新版本的 SearchUnveil 保存（格式 {version}）。',
  'diagnostic.visibility.invalid-field': '此已保存的检查已损坏：“{field}”缺失或无效。',
  'diagnostic.visibility.invalid-answer': '第 {index} 个回答已损坏，已略过。',
  'diagnostic.visibility.duplicate-answer': '第 {index} 个回答与之前的回答重复。我们保留了第一个。',

  'diagnostic.page.empty': '请粘贴网页的 HTML，或选择一个 HTML 文件，以便进行检查。',
  'diagnostic.page.too-large': '此 HTML 超过 {limit} 个字符，这是我们能检查的上限。',
  'diagnostic.page.not-html': '这看起来不像 HTML。请粘贴网页的源代码，而不是它的网址。',
  'diagnostic.page.invalid-url':
    '“{value}”不是完整的网址（例如 https://example.com/page），因此我们跳过了需要网址的检查。',
  'diagnostic.site.no-pages': '您选择的文件中没有网页（.html 或 .htm 文件）。',

  'diagnostic.diagnostic.more': '……另有 {count} 处类似问题。',
};
