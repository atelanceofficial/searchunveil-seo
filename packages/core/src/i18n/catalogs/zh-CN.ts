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
  'metric.ctr.help': '展示中转化为点击的比例。',
  'metric.position.help': '您的网站通常在搜索结果中出现的位置。数值越小越好：1 表示页面最上方。',

  'evidence.recent-period': '近期',
  'evidence.previous-period': '上一时段',
  'evidence.period': '{range}',
  'evidence.change': '变化',
  'evidence.first-day': '第一天',
  'evidence.last-day': '最后一天',
  'evidence.impressions-on': '{day}的展示次数',
  'evidence.typical-impressions': '平常的一天',
  'evidence.head-breaker': '导致 head 提前结束的内容',
  'evidence.title': '标题',
  'evidence.description': '描述',
  'evidence.viewport': '视口',
  'evidence.canonical': '规范链接',
  'evidence.heading': '小标题',
  'evidence.heading-level': 'h{level}',
  'evidence.status': '状态码',
  'evidence.final-address': '最终地址',
  'evidence.redirect': '重定向',
  'evidence.header': '标头',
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
  'gsc.headline.flat-flat': '搜索效果基本持平。',
  'gsc.headline.flat-down': '您的网页出现得更少，但点击次数基本持平。',
  'gsc.headline.down-up': '您的网页出现得更频繁，但点击的人更少了。',
  'gsc.headline.down-flat': '您的网页出现频率大致不变，但点击的人更少了。',
  'gsc.headline.down-down': '您的网页出现得更少，获得的点击也更少。',
  'gsc.headline.impressions-up': '您的网页在搜索中出现得更频繁。点击次数还太少，暂时无法比较。',
  'gsc.headline.impressions-flat': '您的网页出现频率与之前大致相同。点击次数还太少，暂时无法比较。',
  'gsc.headline.impressions-down': '您的网页在搜索中出现得更少。点击次数还太少，暂时无法比较。',
  'gsc.headline.insufficient': '搜索数据尚不足以可靠地比较不同时段。',

  'gsc.check.growth-drivers': '找出带来增长的网页和查询，并保持这些内容准确、及时。',
  'gsc.check.queries-gained':
    '比较两个时段的查询，看看哪些查询的展示次数增加了，以及它们是否与您网页提供的内容相符。',
  'gsc.check.titles': '检查相关网页的标题和描述。用户在决定是否点击之前，读到的正是这些内容。',
  'gsc.check.position-shift': '查看平均排名：新出现的结果通常位置较低，而那里的点击较少。',
  'gsc.check.lost-visibility':
    '找出展示次数减少的网页和查询，并确认这些网页仍能正常访问并可被编入索引。',
  'gsc.check.site-changes': '回想网站最近的变更，例如改版、移动或删除网页，或新的 robots 规则。',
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
    '它们的平均排名在 {from} 到 {to} 之间，而且搜索量较大。改进回答这些查询的网页，可能会让它进入用户的视野。',
  'gsc.opportunity.zero-click-pages': '{count} 个网页有人看到却无人点击',
  'gsc.opportunity.zero-click-pages.summary':
    '每个网页都在搜索结果中出现了至少 {min} 次，却没有获得一次点击。',
  'gsc.movers.gains': '点击次数增加最多的{kind, select, page {网页} other {查询}}',
  'gsc.movers.losses': '点击次数减少最多的{kind, select, page {网页} other {查询}}',

  'gsc.note.no-dates': '此导出文件没有按日数据，因此无法显示趋势。',
  'gsc.note.short-range': '此导出文件涵盖 {days} 天，太短，无法比较两个时段。',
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

  'page.limit.source': '我们检查的是您提供的 HTML。网页加载后由 JavaScript 添加的内容不包括在内。',
  'page.limit.scope':
    'HTTP 标头、robots.txt、加载速度和来自其他网站的链接也会影响搜索，但不在本次检查范围内。',
  'page.limit.width': '搜索结果按像素而非字符衡量宽度，因此这只是估算。',
  'page.head.ok': '所有重要标记都位于 head 内',
  'page.head.broken': '有 {count} 个重要标记落到了 head 之外',
  'page.head.broken.summary':
    '在{count, plural, other {这些标记}}之前出现了不属于 head 的内容，导致浏览器提前结束了 head。搜索引擎会忽略位于 head 之外的这些标记。',
  'page.head.noscript': 'noscript 块之后的 {count} 个标记可能会被忽略',
  'page.head.noscript.summary':
    'head 中 noscript 块内的图片或类似元素，会让不运行 JavaScript 的工具提前结束 head。运行 JavaScript 的浏览器不受影响。',
  'page.check.head': '将这个意外的元素移到 head 下方，或将这些标记移到它的上方。',
  'page.check.noscript': '将 noscript 块移到 head 的末尾，放在重要标记之后。',
  'page.robots.noindex': '此网页要求搜索引擎不要在结果中显示它',
  'page.robots.noindex.summary':
    '标记为 noindex 的网页不会出现在搜索结果中。这对私密或重复的网页是正确的，用在其他网页上则是代价高昂的错误。',
  'page.check.robots': '如果此网页应当出现在搜索中，请从它的 robots meta 标记中删除 noindex。',
  'page.robots.nofollow': '此网页要求搜索引擎不要跟踪其中的链接',
  'page.robots.nofollow.summary': '搜索引擎不会利用此网页上的链接来发现其他网页。',
  'page.robots.limited': '此网页限制了搜索引擎展示它的方式',
  'page.robots.limited.summary': 'nosnippet 或 max-snippet 等规则会改变网页在结果中的显示方式。',
  'page.robots.indexable': 'HTML 中没有任何内容阻止编入索引',
  'page.robots.indexable.summary':
    '我们没有在网页中找到 noindex 规则。规则也可能来自 HTTP 标头或 robots.txt，而 HTML 中看不到这些。',
  'page.title.why': '搜索引擎通常会把标题作为指向您网页的链接，浏览器也会在标签页和书签中显示它。',
  'page.check.title': '写一个简短且独特的标题，说明网页提供什么内容，并把最重要的词放在前面。',
  'page.title.missing': '此网页没有标题',
  'page.title.empty': '此网页的标题为空',
  'page.title.multiple': '此网页有 {count} 个标题',
  'page.title.multiple.summary': '浏览器使用第一个，搜索引擎则可能使用其中任何一个。请只保留一个。',
  'page.title.short': '标题非常短',
  'page.title.short.summary': '像“首页”这样的标题，很少能告诉搜索者网页提供什么内容。',
  'page.title.long': '标题在搜索结果中可能会被截断',
  'page.title.long.summary':
    '它的长度约为 {length} 个字符宽。搜索结果截断之前，通常能显示约 {fit} 个。',
  'page.title.ok': '标题存在且长度适中',
  'page.description.why':
    '元描述是可选的，而且 Google 常常会自行撰写摘要。不过，好的描述仍能帮助用户选择您的结果。',
  'page.check.description': '用一两句话概括网页内容，写给正在考虑是否点击的人。',
  'page.description.missing': '此网页没有元描述',
  'page.description.empty': '元描述为空',
  'page.description.multiple': '此网页有 {count} 个元描述',
  'page.description.multiple.summary': '请只保留一个，以便明确使用哪一个。',
  'page.description.long': '描述在搜索结果中可能会被截断',
  'page.description.long.summary': '它的长度约为 {length} 个字符宽。摘要中通常能显示约 {fit} 个。',
  'page.description.ok': '此网页有元描述',
  'page.lang.missing': '此网页没有声明语言',
  'page.lang.invalid': '语言代码 {value} 无效',
  'page.lang.why': '屏幕阅读器会根据语言正确朗读文本，浏览器也会根据语言提供翻译。',
  'page.check.lang': '为 html 元素添加 lang 属性，例如 lang="zh-CN" 或 lang="en"。',
  'page.lang.ok': '此网页声明了语言：{value}',
  'page.viewport.missing': '此网页没有针对手机进行设置',
  'page.viewport.why':
    '如果没有 viewport meta 标记，手机会像显示桌面网页一样缩小显示整个页面。Google 主要使用网页的移动版本来编入索引。',
  'page.check.viewport':
    '在 head 中添加 <meta name="viewport" content="width=device-width, initial-scale=1">。',
  'page.viewport.zoom-blocked': '此网页禁止访问者缩放',
  'page.viewport.zoom-blocked.summary':
    '禁止缩放会让视力不佳的人难以阅读文字。请删除 user-scalable=no 以及任何小于 2 的 maximum-scale。',
  'page.viewport.ok': '此网页已针对手机进行设置',
  'page.canonical.missing': '此网页没有规范链接',
  'page.canonical.missing.summary':
    '对大多数网页来说这没有问题。如果相同内容可以通过多个网址访问，规范链接会告诉搜索引擎您更倾向于哪一个。',
  'page.canonical.multiple': '此网页有 {count} 个相互矛盾的规范链接',
  'page.canonical.multiple.summary': '当规范链接指向不同的网页时，搜索引擎可能会将它们全部忽略。',
  'page.canonical.invalid': '规范链接 {href} 不是有效的网址',
  'page.canonical.relative': '规范链接使用了相对网址',
  'page.canonical.relative.summary':
    '这样可以生效，但以 https:// 开头的完整网址能避免出错，Google 也推荐这样做。',
  'page.canonical.other-site': '规范链接指向另一个网站：{host}',
  'page.canonical.other-site.summary':
    '搜索引擎可能会显示那个网站的网页，而不是此网页。只有当此网页是副本时，这才符合预期。',
  'page.canonical.other-page': '规范链接指向另一个网页',
  'page.canonical.other-page.summary': '搜索引擎可能会把此网页视为重复网页，转而显示另一个网页。',
  'page.canonical.self': '规范链接指向此网页',
  'page.canonical.present': '此网页有一个规范链接',
  'page.h1.missing': '此网页没有主标题（h1）',
  'page.h1.why': '主标题会告诉访问者（包括使用屏幕阅读器的人）这个网页是关于什么的。',
  'page.h1.multiple': '此网页有 {count} 个主标题（h1）',
  'page.h1.multiple.summary': '这是允许的。不过，只有一个主标题通常能让结构更清晰。',
  'page.headings.skipped': '小标题级别从 h{from} 跳到了 h{to}',
  'page.headings.skipped.summary':
    '许多屏幕阅读器用户会按小标题浏览网页。跳过的级别可能让人以为有内容缺失。',
  'page.headings.empty': '有 {count} 个小标题为空',
  'page.headings.empty.summary': '屏幕阅读器会读出空的小标题，但它们什么也没说。',
  'page.headings.ok': '{count} 个小标题构成了清晰的大纲',
  'page.images.missing-alt': '有 {count} 张图片没有替代文本',
  'page.images.missing-alt.summary':
    '屏幕阅读器无法描述这些图片，搜索引擎对它们的理解也会更差。请在 alt 属性中描述每张图片；纯装饰性的图片请使用空的 alt。',
  'page.images.ok': '{count, plural, other {全部 # 张图片}}都有替代文本',
  'page.links.unnamed': '有 {count} 个链接没有文字',
  'page.links.unnamed.summary':
    '屏幕阅读器在读出这些链接时，无法说明它们通往何处。请添加可见的文字；图标链接可使用 aria-label。',
  'page.links.javascript': '有 {count} 个链接运行 JavaScript，而不是指向某个网址',
  'page.links.javascript.summary':
    '搜索引擎无法跟踪这些链接。请在每个链接的 href 中填写真实的网址。',
  'page.links.summary':
    '此网页链接到 {total} 个网址：{internal} 个在本网站，{external} 个在其他网站',
  'page.links.nofollow': '有 {count} 个链接标记为 nofollow。',
  'page.structured-data.invalid': '有 {count} 个结构化数据块无法读取',
  'page.structured-data.invalid.summary': '搜索引擎会忽略不是有效 JSON 的结构化数据。',
  'page.structured-data.found': '此网页包含结构化数据：{types}',
  'page.structured-data.untyped': '此网页包含未指定类型的结构化数据',
  'page.structured-data.found.summary':
    '我们确认了它可以被读取。它是否符合富媒体搜索结果的条件，请使用 Google 的富媒体搜索结果测试查看。',
  'page.hreflang.invalid': '部分语言注释使用了无效的代码：{values}',
  'page.hreflang.invalid.summary':
    '请使用 en、en-GB 或 zh-Hans 等语言代码，或使用 x-default。英国的代码是 GB，而不是 UK。',
  'page.hreflang.no-self': '语言注释中没有包含此网页',
  'page.hreflang.no-self.summary': '每个语言版本除了列出其他版本外，也应列出自己。',
  'page.hreflang.ok': '此网页列出了 {count} 个语言版本',
  'page.hreflang.limit':
    '我们只能检查此网页。它列出的每个网页都必须链接回来，否则搜索引擎会忽略这些注释。',
  'page.charset.missing': '此网页没有声明字符编码',
  'page.charset.missing.summary':
    '除非服务器已声明，否则浏览器可能会猜错并显示乱码。请在 head 的开头添加 <meta charset="utf-8">。',
  'page.charset.legacy': '此网页使用 {value} 字符编码',
  'page.charset.legacy.summary': '网页推荐使用 UTF-8，它涵盖所有语言。',
  'page.charset.ok': '此网页声明了 UTF-8 编码',
  'page.social.missing': '链接预览可能不完整：缺少 {tags}',
  'page.social.missing.summary':
    '社交网络和聊天应用会使用 Open Graph 标记生成链接预览。它们不会影响搜索排名。',
  'page.social.ok': '此网页有用于链接预览的标记',
  'page.limit.fetched':
    '我们检查的是服务器为此地址发送的 HTML。网页加载后由 JavaScript 添加的内容不包括在内。',
  'page.limit.scope.fetched': '加载速度和来自其他网站的链接也会影响搜索，但不在本次检查范围内。',

  'http.status': '服务器返回了状态码 {status}，而不是网页',
  'http.status.summary':
    '搜索引擎会将以成功状态码（200）响应的网页编入索引。错误和重定向状态码会让此地址无法出现在结果中。',
  'http.check.status': '请在浏览器中打开此地址，并检查返回此状态码的服务器或托管设置。',
  'http.https': '此网页未通过 HTTPS 提供',
  'http.https.summary':
    '浏览器会将未使用 HTTPS 的网页标记为“不安全”，搜索引擎也会优先选择网页的安全版本。',
  'http.check.https': '请安装证书，并将每个 http:// 地址重定向到对应的 https:// 版本。',
  'http.x-robots-tag': '服务器要求搜索引擎不要在结果中显示此网页',
  'http.x-robots-tag.summary':
    'X-Robots-Tag 标头的作用与 robots meta 标记相同，但由服务器设置，因此只看 HTML 很容易遗漏。',
  'http.check.x-robots-tag':
    '如果此网页应当出现在搜索中，请在服务器或托管设置中从 X-Robots-Tag 标头删除 noindex。',
  'http.robots-txt': 'robots.txt 禁止搜索引擎访问此网页',
  'http.robots-txt.summary': 'Googlebot 不会抓取 robots.txt 禁止的地址，因此无法读取此网页的内容。',
  'http.check.robots-txt':
    '如果此网页应当出现在搜索中，请删除 robots.txt 中的这条规则或缩小其范围。',
  'http.robots-txt.unreadable': '我们无法读取该网站的 robots.txt',
  'http.robots-txt.unreadable.summary':
    '如果 robots.txt 返回服务器错误，Google 会暂停抓取整个网站，直到能再次读取该文件。请确认它可以打开。',
  'http.redirects': '该地址在到达网页前重定向了 {count} 次',
  'http.redirects.summary': '每次重定向都会让访问者和抓取工具多一次往返。请直接链接到最终地址。',
  'http.ok': '服务器顺利提供此网页',
  'http.ok.summary': '它通过 HTTPS 成功响应，robots.txt 和服务器标头都没有阻止搜索引擎。',

  'analyst.do.status': '让这个地址返回网页',
  'analyst.do.status.how':
    '服务器返回了状态码 {status}。如果网页已迁移，请用 301 将旧地址重定向到新地址；如果是误删，请恢复它；如果服务器出错，请让托管服务商检查错误日志。',
  'analyst.do.https': '将网站迁移到 HTTPS',
  'analyst.do.https.how':
    '在托管面板中启用证书（许多服务商提供免费的 Let’s Encrypt 证书），用 301 将每个 http:// 地址重定向到对应的 https:// 版本，然后在规范链接和站点地图中使用 {url}。',
  'analyst.do.header-noindex': '从服务器标头中删除 noindex',
  'analyst.do.header-noindex.how':
    '服务器发送了 {header}。请在服务器、托管或 CDN 设置中从该标头删除 noindex，然后重新检查网页以确认。',
  'analyst.do.robots-txt': '允许搜索引擎抓取此网页',
  'analyst.do.robots-txt.how':
    'robots.txt 中有 {rule}，它涵盖了 {path}。请删除这一行，或将其范围缩小到确实要排除的地址。',
  'analyst.do.robots-txt-error': '确保 robots.txt 能稳定加载',
  'analyst.do.robots-txt-error.how':
    '打开 {url}。它应当以状态码 200 快速加载；如果不需要规则，也可以返回 404，但绝不能返回服务器错误。',
  'analyst.do.redirects': '直接链接到最终地址',
  'analyst.do.redirects.how':
    '将链接、站点地图和规范链接都指向 {url}，并让每个旧地址一步重定向到那里。',
  'analyst.do.noindex': '允许搜索引擎将网页编入索引',
  'analyst.do.noindex.how': '删除 robots meta 标记，或将其改为 {snippet}。',
  'analyst.do.nofollow': '检查是否应跟踪此网页上的链接',
  'analyst.do.nofollow.how':
    '如果搜索引擎应当跟踪此网页上的链接，请从 robots meta 标记中删除 nofollow。',
  'analyst.do.head': '把重要标记放回 head 中',
  'analyst.do.head.how':
    '一个本应属于 body 的元素出现在 head 开头，导致 head 提前结束。请把它移到 body 中，放在 title、meta 和 link 标记之后。',
  'analyst.do.title-missing': '为网页添加标题',
  'analyst.do.title-missing.how': '将以下内容加入 head，再按您的语气调整：{snippet}',
  'analyst.do.title': '重写标题',
  'analyst.do.title.how':
    '先写网页提供的内容，最后写品牌名，控制在约 60 个字符以内。例如：{snippet}',
  'analyst.do.description': '撰写元描述',
  'analyst.do.description.how': '将以下内容加入 head，再按您的语气调整：{snippet}',
  'analyst.do.lang': '声明网页的语言',
  'analyst.do.lang.how':
    '以 {snippet} 开始网页，让读屏软件正确朗读文字，也让浏览器提供合适的翻译。',
  'analyst.do.language-mismatch': '声明正文实际使用的语言',
  'analyst.do.language-mismatch.how':
    '网页声明的语言是{declaredLanguage}，但正文是用{detectedLanguage}写的。请将 html 标记改为 {snippet}。',
  'analyst.do.viewport': '让网页适配手机屏幕',
  'analyst.do.viewport.how': '在 head 中加入 {snippet}，并且不要禁止缩放。',
  'analyst.do.canonical': '修正规范链接',
  'analyst.do.canonical.how':
    '在 head 中只保留一个规范链接，写上您希望出现在结果中的网页完整地址：{snippet}',
  'analyst.do.h1': '为网页设置一个主标题',
  'analyst.do.h1.how': '在网页顶部附近添加唯一的 h1，说明网页提供什么，例如 {snippet}。',
  'analyst.do.generic-heading': '让主标题说明网页提供什么',
  'analyst.do.generic-heading.how':
    '“{heading}”放在任何网站上都可以。请改为写出主题，例如 {snippet}。',
  'analyst.do.heading-order': '修正标题层级',
  'analyst.do.heading-order.how': '主要部分使用 h2，其中的小节使用 h3，不要跳级。',
  'analyst.do.heading-empty': '填写或删除空标题',
  'analyst.do.heading-empty.how': '为每个标题提供可见文字；如果它只是用来留白，请删除。',
  'analyst.do.alt': '为有意义的图片添加描述',
  'analyst.do.alt.how':
    '为这 {count} 张图片添加替代文本：用几个词说明每张图片的内容。装饰性图片请将 alt 留空。从 {examples} 开始。',
  'analyst.do.link-names': '为每个链接命名',
  'analyst.do.link-names.how':
    '为这 {count} 个链接添加可见文字，图标链接可使用 aria-label。从 {examples} 开始。',
  'analyst.do.crawlable': '在链接中使用真实地址',
  'analyst.do.crawlable.how':
    '将 javascript: 链接替换为指向目标网页的普通 href，让搜索引擎能够跟踪。',
  'analyst.do.structured-data': '修正结构化数据',
  'analyst.do.structured-data.how':
    '将每个 JSON-LD 块粘贴到 Google 的富媒体搜索结果测试中，修正显示的错误后再测试一次。',
  'analyst.do.hreflang': '修正语言注释',
  'analyst.do.hreflang.how':
    '使用 en、en-GB 或 tr 之类的代码，在备用版本中列出此网页本身，并确保列出的每个网页都链接回来。',
  'analyst.do.charset': '声明 UTF-8',
  'analyst.do.charset.how': '将 {snippet} 放在 head 的最前面。',
  'analyst.do.social': '添加链接预览标记',
  'analyst.do.social.how': '将以下标记加入 head，让分享的链接显示标题、文字和图片：{snippet}',
  'analyst.do.thin': '多介绍一些您提供的内容',
  'analyst.do.thin.how':
    '这个网页只有 {words} 个词。请用自己的话说明您提供什么、面向谁、在哪里，以及下一步该做什么。',
  'analyst.why.language-mismatch': '读屏软件会按声明的语言朗读文字，浏览器也会据此提供翻译。',
  'analyst.why.generic-heading':
    '主标题会告诉访问者和搜索引擎网页讲的是什么；一句问候什么也说明不了。',
  'analyst.why.generic-title': '“{title}”可以是任何网页的标题，而标题是搜索者最先读到的内容。',
  'analyst.why.thin':
    '搜索引擎和访问者都是通过文字来理解网页的。文字太少，他们能依据的信息也就太少。',
  'analyst.evidence.declared': '声明的语言',
  'analyst.evidence.detected': '正文语言',
  'analyst.evidence.words': '词数',
  'analyst.note.topic-title': '网页主要在讲“{topic}”，但标题没有提到它。',
  'analyst.note.topic-h1': '主标题没有提到网页的主要主题“{topic}”。',
  'analyst.note.topic-description': '描述中没有提到“{topic}”。',
  'analyst.note.brand': '标题中没有您的品牌“{brand}”。把它放在末尾，有助于用户在结果中认出您。',
  'analyst.note.thin': '正文较短（{words} 个词）。请确认它回答了用户搜索的问题。',
  'analyst.note.long-sentences':
    '句子平均有 {average} 个词。较短的句子更易阅读，在手机上尤其如此。',
  'analyst.note.same-title-description': '标题和描述内容相同；描述可以改为补充细节。',
  'analyst.note.description-short': '描述较短（{count} 个字符），还可以加一句吸引点击的话。',
  'analyst.note.headings-few':
    '网页没有分节标题。标题能帮助访问者快速浏览，也能帮助搜索引擎理解网页结构。',
  'analyst.note.internal-links':
    '网页没有链接到您网站上的其他网页。指向相关网页的链接能帮助访问者和搜索引擎找到它们。',
  'analyst.note.contact':
    '网页上有联系方式。LocalBusiness 或 Organization 类型的结构化数据可以向搜索引擎描述您的商家。',
  'analyst.note.prices':
    '网页中提到了价格。Product 或 Offer 类型的结构化数据可以向搜索引擎描述它们。',
  'analyst.note.slow':
    '服务器用了 {seconds} 秒才发送完 HTML。目标应远低于一秒；缓存或更快的托管会有帮助。',
  'analyst.note.compression':
    'HTML（{kilobytes} KB）以未压缩的形式发送。在服务器上启用 gzip 或 Brotli 可以让它更小、更快。',
  'analyst.note.heavy':
    '仅 HTML 就有 {kilobytes} KB。大网页在手机上加载缓慢；请找出可以移出去的内嵌数据或脚本。',
  'analyst.note.hsts': 'HTTPS 正常工作，但服务器没有发送 HSTS，它会告诉浏览器始终使用安全版本。',
  'analyst.note.sitemap':
    'robots.txt 中没有列出站点地图。添加一行写有站点地图地址的“Sitemap:”，有助于搜索引擎找到每个网页。',
  'analyst.caveat.scope':
    '本分析只读取这个网页，看不到排名、竞争对手、来自其他网站的链接，也看不到网页在手机上的实际速度。',
  'analyst.caveat.pasted': '由于 HTML 是直接提供的，没有检查服务器的响应和 robots.txt。',
  'analyst.caveat.little-text':
    'HTML 中的文字很少。如果内容是通过 JavaScript 显示的，搜索引擎看到的可能比访问者少。',
  'analyst.caveat.no-language': '无法从正文判断网页的语言，因此跳过了需要读取词语的检查。',
  'analyst.caveat.ideas': '标题和描述建议是用网页自己的文字组成的；请调整成符合您风格的说法。',
  'analyst.summary.strong':
    '网页状况良好：没有发现会让它无法出现在搜索中的问题，基础要素都已具备。',
  'analyst.summary.fair': '网页可以被找到，但有 {count} 个问题拖了后腿。',
  'analyst.summary.weak': '有 {count} 个严重问题，可能让这个网页难以被找到或使用。',
  'analyst.summary.blocked': '按目前的设置，搜索引擎被要求不要显示这个网页，或者无法访问它。',
  'analyst.summary.topic': '正文主要讲的是“{topic}”。',
  'analyst.summary.start': '先从这一步开始：{action}。',
  'analyst.summary.done': '没有紧急事项了：请保持正文更新，并在修改后重新检查网页。',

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
    '程序获取的回答可能与人们在应用中看到的不同，而且每天都在变化。请把这些结果当作估计，而不是测量。',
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
  'visibility.trend.basis': '基于所有检查共有的 {questions} 个问题和 {products} 进行比较。',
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
  'visibility.quota.cached': '另有 {cached} 个问题已在过去 24 小时内由所有 AI 回答，不计入额度。',
  'visibility.quota.remaining': '本月您还剩 {remaining} 个问题。',
  'visibility.quota.remaining.trial': '您的免费试用还剩 {remaining} 个问题。',
  'visibility.quota.remaining.today': '今天您还剩 {remaining} 个基础问题。',
  'visibility.quota.not-enough': '这超过了您的剩余额度，因此检查无法开始。您可以：',
  'visibility.quota.trial-ended': '您的免费试用已结束。请选择套餐以继续检查：',
  'visibility.quota.option.questions': '最多提问 {count} 个问题',
  'visibility.quota.option.repeats':
    '{count, plural, =1 {每个问题只问一次} other {每个问题最多提问 # 次}}',
  'visibility.quota.option.upgrade':
    '{plan, select, starter {改用入门版} pro {改用专业版} agency {改用机构版} unlimited {改用无限版} other {选择一个套餐}}：每月 {questions} 个问题',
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
  'diagnostic.csv.no-header': '此文件没有标题行。',
  'diagnostic.csv.unterminated-quote': '某个以引号开头的值没有结束引号。',
  'diagnostic.csv.stray-quote': '某个值中间出现了引号。我们按原样保留了它。',
  'diagnostic.csv.text-after-quote': '结束引号之后还有文字。我们将其保留为值的一部分。',
  'diagnostic.csv.field-count': '这一行有 {actual} 个值，但标题行有 {expected} 个。',
  'diagnostic.csv.too-many-rows': '此文件超过 {limit} 行，这是我们能读取的上限。',
  'diagnostic.csv.too-many-columns': '某一行超过 {limit} 列，这是我们能读取的上限。',
  'diagnostic.csv.field-too-long': '某个值超过 {limit} 个字符，这是我们能读取的上限。',
  'diagnostic.zip.invalid': '此 ZIP 文件已损坏或不完整。请尝试重新下载。',
  'diagnostic.zip.multi-disk': '此 ZIP 文件被拆分成了多个部分，不受支持。',
  'diagnostic.zip.encrypted': '此 ZIP 文件受密码保护。请使用没有密码的导出文件。',
  'diagnostic.zip.unsupported-method': '此 ZIP 文件中的“{entry}”使用了我们无法读取的压缩方法。',
  'diagnostic.zip.too-many-entries': '此 ZIP 文件包含超过 {limit} 个文件。',
  'diagnostic.zip.entry-too-large': '此 ZIP 文件中的“{entry}”解压后超过 {megabytes} MB。',
  'diagnostic.zip.suspicious-ratio':
    '此 ZIP 文件中的“{entry}”压缩程度过高，解压可能不安全，因此我们停止了处理。',
  'diagnostic.zip.overlapping-entries':
    '此 ZIP 归档中的文件相互重叠，这表明归档已损坏或不安全，因此我们停止了处理。',
  'diagnostic.zip.corrupt-entry': '此 ZIP 文件中的“{entry}”已损坏。',
  'diagnostic.zip.checksum-mismatch': '此 ZIP 文件中的“{entry}”未通过完整性检查。',
  'diagnostic.zip.no-csv': '此 ZIP 文件中没有 CSV 文件。',
  'diagnostic.zip.website':
    '此 ZIP 文件包含的是一个网站，而不是 Search Console 导出文件：{files, plural, other {# 个文件}}中有 {pages, plural, other {# 个网页}}。网页检查可以检查其中的每个网页。',

  'diagnostic.gsc.no-tables': '我们没有在您选择的文件中找到 Search Console 数据。',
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
  'diagnostic.gsc.mixed-decimal-separators': '“{column}”列混用了小数点和小数逗号。',
  'diagnostic.gsc.decimal-comma': '“{column}”列使用逗号作为小数分隔符。',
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

  'diagnostic.mentions.invalid-json': '此文件不是有效的 JSON。',
  'diagnostic.mentions.invalid-format': '此文件不是 SearchUnveil 提及记录。',
  'diagnostic.mentions.unsupported-version':
    '此提及记录由更新版本的 SearchUnveil 创建（格式 {version}）。',
  'diagnostic.mentions.too-many': '此记录包含超过 {limit} 条提及，这是我们能读取的上限。',
  'diagnostic.mentions.invalid-field': '第 {index} 条：“{field}”缺失或无效。',
  'diagnostic.mentions.duplicate-id': '第 {index} 条与之前的某条记录重复。我们保留了第一条。',

  // Diagnostics: saved AI visibility checks
  'diagnostic.visibility.invalid-json': '此文件不是有效的 JSON。',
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
    '“{value}”不是完整的网址，因此我们跳过了将链接与网页进行比较的检查。',
  'diagnostic.site.no-pages': '您选择的文件中没有网页（.html 或 .htm 文件）。',

  'diagnostic.diagnostic.more': '……另有 {count} 处类似问题。',
};
