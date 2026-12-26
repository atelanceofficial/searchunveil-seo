import type { CoreCatalog } from './en.ts';

/** Türkçe. Türkçede sayıdan sonra isim tekil kalır (“3 gün”), bu yüzden çoğul biçimler çoğunlukla aynıdır. */
export const tr: CoreCatalog = {
  'status.attention': 'Dikkat gerekiyor',
  'status.review': 'Göz atmaya değer',
  'status.good': 'İyi görünüyor',
  'status.info': 'Bilmekte fayda var',

  'metric.clicks': 'Tıklamalar',
  'metric.impressions': 'Gösterimler',
  'metric.ctr': 'Tıklama oranı',
  'metric.position': 'Ortalama konum',
  'metric.clicks.help': 'Kullanıcıların Google Arama’dan sitenize kaç kez tıklayarak geldiği.',
  'metric.impressions.help':
    'Sitenize giden bir bağlantının, birinin gördüğü arama sonuçlarında kaç kez göründüğü.',
  'metric.ctr.help': 'Siteniz arama sonuçlarında her 100 kez göründüğünde kaç kez tıklandığı.',
  'metric.position.help':
    'Sitenizin sonuçlarda genellikle göründüğü sıra. Küçük sayı daha iyidir: 1, en üst sıradır.',

  'evidence.recent-period': 'Son dönem',
  'evidence.previous-period': 'Önceki dönem',
  'evidence.period': '{range}',
  'evidence.change': 'Değişim',
  'evidence.first-day': 'İlk gün',
  'evidence.last-day': 'Son gün',
  'evidence.impressions-on': '{day} tarihindeki gösterimler',
  'evidence.typical-impressions': 'Olağan bir gün',
  'evidence.head-breaker': 'Yanlış yerdeki öğe',
  'evidence.title': 'Sayfa başlığı',
  'evidence.description': 'Tanıtım yazısı',
  'evidence.viewport': 'Telefon ayarı (viewport)',
  'evidence.canonical': 'Asıl adres etiketi (canonical)',
  'evidence.heading': 'Başlık',
  'evidence.heading-level': 'h{level}',
  'evidence.status': 'Sunucunun yanıt kodu',
  'evidence.final-address': 'Son adres',
  'evidence.redirect': 'Yönlendirmeler',
  'evidence.header': 'Sunucu talimatı',
  'evidence.robots-rule': 'robots.txt kuralı',
  'evidence.response-time': 'Yanıt süresi (saniye)',
  'table.query': 'Sorgu',
  'table.page': 'Sayfa',
  'table.text': '{text}',
  'table.typical-ctr': 'Siteniz için olağan',
  'table.primary-period': 'Ana dönem',
  'table.comparison-period': 'Karşılaştırılan dönem',
  'table.tag': 'Etiket',
  'table.image': 'Görsel',
  'table.link': 'Bağlantı',

  'ref.gsc-metrics': 'Search Console Yardım: gösterim, konum ve tıklamanın anlamı',
  'ref.gsc-performance': 'Search Console Yardım: Performans raporu',
  'ref.title-links': 'Google Arama Merkezi: başlık bağlantılarını etkileme',
  'ref.snippets': 'Google Arama Merkezi: snippet’ler ve meta açıklamalar',
  'ref.robots-meta': 'Google Arama Merkezi: robots meta etiketi',
  'ref.canonical': 'Google Arama Merkezi: standart URL’ler',
  'ref.hreflang': 'Google Arama Merkezi: sayfaların yerelleştirilmiş sürümleri',
  'ref.structured-data': 'Google Arama Merkezi: yapılandırılmış verilere giriş',
  'ref.rich-results-test': 'Google Zengin Sonuçlar Testi',
  'ref.images': 'Google Arama Merkezi: görsellerle ilgili en iyi uygulamalar',
  'ref.valid-metadata': 'Google Arama Merkezi: geçerli sayfa meta verileri kullanma',
  'ref.crawlable-links': 'Google Arama Merkezi: bağlantıları taranabilir yapma',
  'ref.wcag-language': 'WCAG 2.2: Sayfanın Dili (3.1.1)',
  'ref.wcag-non-text': 'WCAG 2.2: Metin Dışı İçerik (1.1.1)',
  'ref.wcag-resize': 'WCAG 2.2: Metni Yeniden Boyutlandırma (1.4.4)',
  'ref.wcag-link-purpose': 'WCAG 2.2: Bağlantının Amacı (2.4.4)',
  'ref.wcag-structure': 'WCAG 2.2: Bilgi ve İlişkiler (1.3.1)',
  'ref.viewport': 'MDN: viewport meta etiketi',
  'ref.open-graph': 'Open Graph protokolü',
  'ref.robots-txt': 'Google Arama Merkezi: robots.txt’ye giriş',
  'ref.http-status': 'Google Arama Merkezi: HTTP durum kodları ve ağ hataları',
  'ref.https': 'web.dev: HTTPS neden önemlidir',

  'gsc.headline.method':
    '{current} dönemini {previous} dönemiyle, her günü haftanın aynı günüyle eşleştirerek karşılaştırdık.',
  'gsc.headline.up-up': 'Sayfalarınızı daha çok kişi buldu ve ziyaret etti.',
  'gsc.headline.up-flat': 'Sayfalarınız yaklaşık aynı sıklıkta görünürken daha çok kişi tıkladı.',
  'gsc.headline.up-down': 'Sayfalarınız daha az görünmesine rağmen tıklamalar arttı.',
  'gsc.headline.flat-up':
    'Sayfalarınız aramada daha sık göründü, ancak tıklamalar yaklaşık aynı kaldı.',
  'gsc.headline.flat-flat':
    'Sayfalarınız aramada öncekiyle yaklaşık aynı sıklıkta göründü ve yaklaşık aynı sayıda tıklandı.',
  'gsc.headline.flat-down': 'Sayfalarınız daha az göründü, ancak tıklamalar yaklaşık aynı kaldı.',
  'gsc.headline.down-up': 'Sayfalarınız daha sık göründü, ancak daha az kişi tıkladı.',
  'gsc.headline.down-flat': 'Sayfalarınız yaklaşık aynı sıklıkta görünürken daha az kişi tıkladı.',
  'gsc.headline.down-down': 'Sayfalarınız daha az göründü ve daha az tıklama aldı.',
  'gsc.headline.impressions-up':
    'Sayfalarınız aramada daha sık göründü. Tıklamalar henüz karşılaştırma yapmak için çok az.',
  'gsc.headline.impressions-flat':
    'Sayfalarınız öncekiyle yaklaşık aynı sıklıkta göründü. Tıklamalar henüz karşılaştırma yapmak için çok az.',
  'gsc.headline.impressions-down':
    'Sayfalarınız aramada daha az göründü. Tıklamalar henüz karşılaştırma yapmak için çok az.',
  'gsc.headline.insufficient':
    'Dönemleri güvenilir biçimde karşılaştırmak için henüz yeterli arama verisi yok.',

  'gsc.check.growth-drivers':
    'Büyümeyi getiren sayfaları ve aramaları (sorguları) bulun; bu sayfaları doğru ve güncel tutun.',
  'gsc.check.queries-gained':
    'İki dönemin aramalarını (sorgularını) karşılaştırın: Sayfalarınızın daha sık görünmesini hangileri sağladı ve bunlar sayfalarınızın sunduğuyla örtüşüyor mu?',
  'gsc.check.titles':
    'İlgili sayfaların başlıklarını ve açıklamalarını gözden geçirin. İnsanlar tıklamaya karar vermeden önce bunları okur.',
  'gsc.check.position-shift':
    'Ortalama konuma bakın. Sayfalarınız yeni aramalarda görünmeye başladığında genellikle sonuçların alt sıralarında çıkar ve oralarda tıklayan az olur. Bu sayı arttıysa, örneğin 8’den 12’ye çıktıysa, sayfalarınızın daha sık görünüp daha fazla tıklanmamasının nedeni büyük olasılıkla budur.',
  'gsc.check.lost-visibility':
    'Gösterim kaybeden sayfaları ve aramaları (sorguları) bulun. Bu sayfaların hâlâ açıldığını ve hiçbir şeyin arama motorlarına onları dışarıda bırakmasını söylemediğini kontrol edin.',
  'gsc.check.site-changes':
    'Sitedeki son değişiklikleri düşünün: yeniden tasarım, taşınan ya da silinen sayfalar veya robots.txt dosyanıza eklenen yeni kurallar gibi.',
  'gsc.check.seasonality':
    'Bir yıl önceki aynı haftalarla karşılaştırın. Pek çok konuya ilgi mevsimlere göre artıp azalır.',
  'gsc.check.serp-features':
    'Ana sorgularınızı kendiniz arayın. Sonuç sayfasındaki reklamlar, videolar veya yapay zekâ yanıtları tıklamaları başka yöne çekebilir.',
  'gsc.check.opportunities':
    'Daha fazla tıklama kazanabilecek sorgular ve sayfalar için aşağıdaki fırsatlara bakın.',
  'gsc.check.export-longer':
    'Daha net bir tablo için Search Console’dan daha uzun bir tarih aralığını, tercihen son 3 ayı dışa aktarın.',
  'gsc.check.focused-page':
    'Her sorguyu açık ve güncel tek bir sayfanın yanıtladığından emin olun ve ilgili sayfalardan bu sayfaya bağlantı verin.',
  'gsc.check.search-intent':
    'Bu sayfaların göründüğü sorguları arayın ve sayfaların insanların aradığı yanıtı verip vermediğini kontrol edin.',

  'gsc.change.clicks.up': 'Tıklamalar {change} artarak {current} oldu.',
  'gsc.change.clicks.down': 'Tıklamalar {change} azalarak {current} oldu.',
  'gsc.change.clicks.flat': 'Tıklamalar yaklaşık aynı kaldı: {current}.',
  'gsc.change.clicks.started': 'Tıklamalar sıfırdan {current} seviyesine çıktı.',
  'gsc.change.impressions.up': 'Gösterimler {change} artarak {current} oldu.',
  'gsc.change.impressions.down': 'Gösterimler {change} azalarak {current} oldu.',
  'gsc.change.impressions.flat': 'Gösterimler yaklaşık aynı kaldı: {current}.',
  'gsc.change.impressions.started': 'Gösterimler sıfırdan {current} seviyesine çıktı.',
  'gsc.change.ctr.up': 'Tıklama oranı {previous} değerinden {current} değerine yükseldi.',
  'gsc.change.ctr.down': 'Tıklama oranı {previous} değerinden {current} değerine düştü.',
  'gsc.change.ctr.flat': 'Tıklama oranı yaklaşık aynı kaldı: {current}.',
  'gsc.change.position.better': 'Ortalama konum {previous} değerinden {current} değerine iyileşti.',
  'gsc.change.position.worse': 'Ortalama konum {previous} değerinden {current} değerine geriledi.',
  'gsc.change.position.flat': 'Ortalama konum yaklaşık aynı kaldı: {current}.',
  'gsc.daybyday.higher':
    'Değer, {days} günün {count} gününde önceki dönemde haftanın aynı gününe göre daha yüksekti.',
  'gsc.daybyday.lower':
    'Değer, {days} günün {count} gününde önceki dönemde haftanın aynı gününe göre daha düşüktü.',
  'gsc.daybyday.uneven':
    'Gün gün bakıldığında değişim dengesizdi ({higher} gün daha yüksek, {lower} gün daha düşük); değişimin çoğunu birkaç gün açıklıyor olabilir.',

  'gsc.limit.weekday-matching':
    'Her dönem tam haftalardan oluşur; böylece hafta içi ve hafta sonu farkları karşılaştırmayı bozmaz.',
  'gsc.limit.ctr-features':
    'Tıklama oranı, sonuç sayfasında başka nelerin göründüğüne de bağlıdır: reklamlar, videolar veya yapay zekâ yanıtları gibi.',
  'gsc.limit.position-mix':
    'Ortalama konum yalnızca sıralamalar değiştiğinde değil, aramaların karışımı değiştiğinde de değişir.',
  'gsc.limit.position-average':
    'Ortalama konum birçok aramanın özetidir. Tek tek aramalarda bir sayfa daha yukarıda ya da daha aşağıda görünebilir.',

  'gsc.opportunity.low-ctr.query':
    '{count, plural, one {# sorgu} other {# sorgu}} benzer sonuçlardan daha az tıklama alıyor',
  'gsc.opportunity.low-ctr.page':
    '{count, plural, one {# sayfa} other {# sayfa}} benzer sonuçlardan daha az tıklama alıyor',
  'gsc.opportunity.low-ctr.summary':
    'Bunlar ilk on sonuç arasında görünüyor, ancak tıklama oranları benzer konumdaki diğer sonuçlarınızın oranının {share} kadarına bile ulaşmıyor.',
  'gsc.opportunity.near-top.query':
    '{count, plural, one {# sorgu} other {# sorgu}} ilk onun hemen altında sıralanıyor',
  'gsc.opportunity.near-top.page':
    '{count, plural, one {# sayfa} other {# sayfa}} ilk onun hemen altında sıralanıyor',
  'gsc.opportunity.near-top.summary':
    'Ortalama sıraları {from} ile {to} arasında ve sık aranıyorlar. Bunları yanıtlayan sayfayı iyileştirmek, onu tıklamaların çoğunun gerçekleştiği ilk on sonuca taşıyabilir.',
  'gsc.opportunity.zero-click-pages':
    '{count, plural, one {# sayfa görünüyor ama hiç tıklanmıyor} other {# sayfa görünüyor ama hiç tıklanmıyor}}',
  'gsc.opportunity.zero-click-pages.summary':
    'Her biri arama sonuçlarında en az {min} kez göründü, ancak tek bir tıklama almadı.',
  'gsc.movers.gains':
    'Tıklamalarda en çok artış gösteren {kind, select, page {sayfalar} other {sorgular}}',
  'gsc.movers.losses':
    'Tıklamalarda en çok düşüş gösteren {kind, select, page {sayfalar} other {sorgular}}',

  'gsc.note.no-dates': 'Bu dışa aktarımda günlük veri yok, bu yüzden eğilimler gösterilemiyor.',
  'gsc.note.short-range':
    'Bu dışa aktarım {days, plural, one {# günü} other {# günü}} kapsıyor: iki dönemi karşılaştırmak için çok kısa.',
  'gsc.note.unreliable':
    'Dönemleri karşılaştırmak için günlük verileri kontrol edin. Bazı tarihler eksik veya sayılar tutarsız.',
  'gsc.note.missing-days': '{count, plural, one {# günde veri yok} other {# günde veri yok}}',
  'gsc.note.missing-days.summary':
    'Satırı olmayan günlerde genellikle hiç gösterim olmamıştır. Bu günleri sıfır olarak saydık.',
  'gsc.note.incomplete-days':
    '{count, plural, one {Son gün eksik görünüyor} other {Son # gün eksik görünüyor}}',
  'gsc.note.incomplete-days.summary':
    'Search Console son verileri hâlâ işliyor olabilir. {count, plural, one {Bu günü} other {Bu günleri}} karşılaştırmaya katmadık.',
  'gsc.note.anonymized-queries': 'Sorgular tablosu tüm tıklamaların {share} kadarını kapsıyor',
  'gsc.note.anonymized-queries.summary':
    'Search Console, arama yapanların gizliliğini korumak için nadir sorguları listelemez ve en fazla {limit} satır dışa aktarır. Bu yüzden Sorgular tablosunun toplamları grafikteki toplamlardan düşüktür.',
  'gsc.note.row-limit':
    '{kind, select, query {Sorgular tablosu} page {Sayfalar tablosu} country {Ülkeler tablosu} other {Bir tablo}} {limit} satıra ulaştı',
  'gsc.note.row-limit.summary':
    'Bu, Search Console’un dışa aktarma sınırıdır; daha seyrek görülen {kind, select, query {sorgular} page {sayfalar} country {ülkeler} other {satırlar}} eksik olabilir.',
  'gsc.note.partial-totals':
    'Toplamlar {kind, select, query {Sorgular} page {Sayfalar} country {Ülkeler} device {Cihazlar} other {dışa aktarılan}} tablosundan geliyor',
  'gsc.note.partial-totals.summary':
    '{kind, select, query {Nadir sorgular gizlilik nedeniyle gösterilmez; bu yüzden bu toplamlar sitenizin gerçek toplamlarından düşüktür.} page {Sayfalarınızdan birkaçı aynı aramada göründüğünde her biri ayrı sayılır; bu yüzden bu toplamlar sitenizin toplamlarından farklı olabilir.} other {Bu toplamlar sitenizin toplamlarından farklı olabilir. Eksiksiz toplamlar için günlük verileri içeren tabloyu da ekleyin.}}',
  'gsc.note.comparison-export':
    'Bu dışa aktarım “{primary}” dönemini “{comparison}” dönemiyle karşılaştırıyor.',
  'gsc.note.comparison-export.unlabeled': 'Bu dışa aktarım iki tarih aralığını karşılaştırıyor.',
  'gsc.note.filters': 'Dışa aktarma ayarları',

  'page.limit.source':
    'Bize verdiğiniz sayfa kodunu inceledik. Sayfa açıldıktan sonra bir programın (JavaScript) eklediği metinler buna dahil değil.',
  'page.limit.scope':
    'Sunucunuzun ayarları, robots.txt dosyanız, hız ve başka sitelerden gelen bağlantılar da arama için önemlidir. Bunlar bu incelemeye dahil değil.',
  'page.limit.width':
    'Arama sonuçları uzunluğu karakterle değil pikselle ölçer; bu yüzden bu bir tahmindir.',
  'page.head.ok': 'Önemli etiketlerin hepsi yerinde, sayfa kodunun başında',
  'page.head.broken':
    '{count, plural, one {# önemli etiket} other {# önemli etiket}} sayfa kodunun yanlış bölümünde',
  'page.head.broken.summary':
    'Tarayıcı, görünür içerikle karşılaştığı için <head> bölümünü erken kapattı. Arama motorları bundan sonraki bazı etiketleri atlayabilir. Google, <body> içindeki robots etiketlerini de okur.',
  'page.head.noscript':
    '{count, plural, one {# etiket} other {# etiket}} bir noscript bloğu yüzünden yok sayılabilir',
  'page.head.noscript.summary':
    '<head> bölümündeki bir noscript bloğu (program çalıştırmayan tarayıcılar için içerik) bir görsel ya da benzeri bir öğe içeriyor. JavaScript çalıştırmayan araçlar <head> bölümünü orada okumayı bırakır. Normal tarayıcılar etkilenmez.',
  'page.check.head':
    'Yerinde olmayan öğeyi aşağıya, görünen sayfaya (<body>) taşıyın ya da bu etiketleri onun üstüne alın.',
  'page.check.noscript':
    'noscript bloğunu <head> bölümünün sonuna, önemli etiketlerin ardına taşıyın.',
  'page.robots.noindex': 'Sayfa, arama motorlarından kendisini sonuçlarda göstermemelerini istiyor',
  'page.robots.noindex.summary':
    'Etikette adı geçen tarayıcı, bu kuralı okuduğunda sayfayı sonuçlarından çıkarır. robots adıyla yazılan kural, onu destekleyen tüm tarayıcılar için geçerlidir.',
  'page.check.robots':
    'Sayfanın aramada görünmesini istiyorsanız burada gösterilen etiketlerde noindex veya none ifadelerini arayın. Hem <head> hem de <body> bölümünü kontrol edin.',
  'page.robots.nofollow': 'Sayfa, arama motorlarından bağlantılarını izlememelerini istiyor',
  'page.robots.nofollow.summary':
    'Arama motorları bu sayfadaki bağlantıları diğer sayfalarınızı bulmak için kullanmaz.',
  'page.robots.limited': 'Sayfa, arama motorlarının kendisini nasıl gösterebileceğini sınırlıyor',
  'page.robots.limited.summary':
    'nosnippet ya da max-snippet gibi kurallar, sayfanın arama sonuçlarında ne kadarının görüneceğini değiştirir.',
  'page.robots.indexable': 'HTML’de sayfayı aramadan gizleyen bir robots etiketi bulunamadı',
  'page.robots.indexable.summary':
    'Sunucu, X-Robots-Tag başlığında noindex gönderebilir. robots.txt dosyası ise sayfanın taranıp taranamayacağını belirler.',
  'page.title.why':
    'Sayfa başlığı, arama sonuçlarında insanların tıkladığı mavi bağlantı ve tarayıcı sekmesindeki sayfa adıdır.',
  'page.check.title':
    'Sayfanın ne sunduğunu söyleyen, en önemli kelimeleri başta kısa bir başlık yazın. Her sayfaya kendine ait bir başlık verin.',
  'page.title.missing': 'Sayfanın başlığı yok',
  'page.title.empty': 'Sayfa başlığı boş',
  'page.title.multiple': 'Sayfada {count} sayfa başlığı var',
  'page.title.multiple.summary':
    'Tarayıcılar ilkini kullanır, arama motorları ise herhangi birini seçebilir. Yalnızca bir tane bırakın.',
  'page.title.short': 'Sayfa başlığı çok kısa',
  'page.title.short.summary':
    '“Ana Sayfa” gibi bir başlık, insanlara sayfanın ne sunduğunu söylemez.',
  'page.title.long': 'Sayfa başlığı arama sonuçlarında kesilebilir',
  'page.title.long.summary':
    'Yaklaşık {length} karakter uzunluğunda. Arama sonuçları genellikle yaklaşık {fit} karakterini gösterip gerisini keser.',
  'page.title.ok': 'Sayfa başlığı var ve uzunluğu makul',
  'page.description.why':
    'Bu, arama sonuçlarında mavi bağlantının altındaki kısa yazıdır. Zorunlu değildir ve Google çoğu zaman kendisi yazar; ama iyi bir yazı, insanların sizin sayfanızı seçmesine yardım eder.',
  'page.check.description':
    'Arama sonuçlarındaki birine sayfanızın neden tıklanmaya değer olduğunu anlatan bir ya da iki cümle yazın.',
  'page.description.missing': 'Sayfanın arama sonuçları için tanıtım yazısı (meta açıklama) yok',
  'page.description.empty': 'Arama sonuçları için tanıtım yazısı boş',
  'page.description.multiple': 'Sayfada arama sonuçları için {count} tanıtım yazısı var',
  'page.description.multiple.summary':
    'Hangisinin kullanılacağı açık olsun diye yalnızca bir tane bırakın.',
  'page.description.long': 'Tanıtım yazısı arama sonuçlarında kesilebilir',
  'page.description.long.summary':
    'Yaklaşık {length} karakter uzunluğunda. Bağlantının altına genellikle yaklaşık {fit} karakter sığar.',
  'page.description.ok': 'Sayfanın arama sonuçları için tanıtım yazısı var',
  'page.lang.missing': 'Sayfa hangi dilde olduğunu söylemiyor',
  'page.lang.invalid': '{value} dil kodu geçerli değil',
  'page.lang.why':
    'Ekran okuyucular metni doğru telaffuzla sesli okumak için, tarayıcılar da çeviri önermek için bu bilgiyi kullanır.',
  'page.check.lang':
    'Dili sayfa kodunun ilk etiketine ekleyin: örneğin Türkçe için <html lang="tr">, İngilizce için <html lang="en">.',
  'page.lang.ok': 'Sayfa dilini belirtiyor: {value}',
  'page.viewport.missing': 'Sayfa telefonlar için ayarlanmamış',
  'page.viewport.why':
    'Telefon ayarı (viewport etiketi) olmadan telefonlar sayfayı küçültülmüş bir masaüstü sayfası gibi gösterir. Google ağırlıklı olarak sayfaların telefon sürümüne bakar.',
  'page.check.viewport':
    'Sayfa kodunun başındaki <head> bölümüne şu satırı ekleyin: <meta name="viewport" content="width=device-width, initial-scale=1">',
  'page.viewport.zoom-blocked': 'Sayfa ziyaretçilerin yakınlaştırmasını engelliyor',
  'page.viewport.zoom-blocked.summary':
    'Az gören kişiler okumak için yakınlaştırır; bu sayfa buna izin vermiyor.',
  'page.check.zoom':
    'Telefon ayarından (viewport etiketi) user-scalable=no ifadesini ve 2’nin altındaki maximum-scale değerlerini kaldırın.',
  'page.viewport.ok': 'Sayfa telefonlar için ayarlanmış',
  'page.canonical.missing': 'Sayfada asıl adres etiketi (canonical) yok',
  'page.canonical.missing.summary':
    'Çoğu sayfa için sorun değil. Aynı sayfa birkaç adreste açılıyorsa bu etiket, arama motorlarına asıl adresin hangisi olduğunu söyler.',
  'page.canonical.multiple':
    'Sayfada birbiriyle çelişen {count} asıl adres etiketi (canonical) var',
  'page.canonical.multiple.summary':
    'Bu etiketler farklı adresleri gösterince arama motorları hepsini yok sayabilir.',
  'page.canonical.invalid': 'Asıl adres etiketindeki (canonical) {href} geçerli bir adres değil',
  'page.canonical.relative': 'Asıl adres etiketinde (canonical) eksik bir adres var',
  'page.canonical.relative.summary':
    'Eksik bir adres de çalışır, ama https:// ile başlayan tam bir adres hataları önler; Google da bunu önerir.',
  'page.canonical.other-site':
    'Asıl adres etiketi (canonical) başka bir web sitesini gösteriyor: {host}',
  'page.canonical.other-site.summary':
    'Arama motorları sizin sayfanız yerine o sitenin sayfasını gösterebilir. Bu, yalnızca bu sayfa onun bir kopyasıysa doğrudur.',
  'page.canonical.other-page': 'Asıl adres etiketi (canonical) farklı bir sayfayı gösteriyor',
  'page.canonical.other-page.summary':
    'Arama motorları bu sayfayı bir kopya sayıp yerine diğer sayfayı gösterebilir.',
  'page.canonical.self': 'Asıl adres etiketi (canonical) bu sayfayı gösteriyor',
  'page.canonical.present': 'Sayfanın bir asıl adres etiketi (canonical) var',
  'page.h1.missing': 'Sayfanın ana başlığı (h1) yok',
  'page.h1.why':
    'Ana başlık, ekran okuyucu kullananlar dahil her ziyaretçiye sayfanın neyle ilgili olduğunu söyler.',
  'page.h1.multiple': 'Sayfada {count} ana başlık (h1) var',
  'page.h1.multiple.summary':
    'Buna izin var; ama tek bir ana başlık sayfayı genellikle daha anlaşılır kılar.',
  'page.headings.skipped': 'Başlıklar bir düzey atlıyor: h{from} düzeyinden h{to} düzeyine',
  'page.headings.skipped.summary':
    'Ekran okuyucu kullananların çoğu sayfada, bir içindekiler listesindeymiş gibi başlıklar arasında gezinir. Atlanan bir düzey, sanki bir şey eksikmiş gibi görünmesine yol açar.',
  'page.headings.empty': '{count, plural, one {# başlık boş} other {# başlık boş}}',
  'page.headings.empty.summary':
    'Ekran okuyucular bu başlıkları okur, ama başlıklar hiçbir şey söylemez.',
  'page.headings.ok':
    '{count, plural, one {Başlık} other {# başlık}} anlaşılır bir ana hat oluşturuyor',
  'page.images.missing-alt':
    '{count, plural, one {# görselin} other {# görselin}} açıklaması (alt metni) yok',
  'page.images.missing-alt.summary':
    'Görselleri göremeyen kişiler ve arama motorları, görsellerde ne olduğunu bilemez.',
  'page.check.alt':
    'Her görseli alt metninde birkaç kelimeyle tarif edin. Yalnızca süs amaçlı görsellerde boş bırakın.',
  'page.images.ok':
    '{count, plural, one {Görselin} other {# görselin tümünün}} açıklaması (alt metni) var',
  'page.links.unnamed': '{count, plural, one {# bağlantının} other {# bağlantının}} metni yok',
  'page.links.unnamed.summary':
    'Ekran okuyucular bu bağlantıları nereye gittiklerini söylemeden okur.',
  'page.check.link-names':
    'Her bağlantıya görünür birkaç kelime yazın. Bağlantı yalnızca bir simgeyse ona gizli bir ad (aria-label) verin.',
  'page.links.javascript':
    '{count, plural, one {# bağlantı} other {# bağlantı}} bir adres göstermek yerine program çalıştırıyor',
  'page.links.javascript.summary':
    'Arama motorları bu bağlantıları izleyemez; arkalarındaki sayfaları bulamayabilirler.',
  'page.check.links-javascript':
    'Bu bağlantıların her birine gerçek bir adres yazın; örneğin href="/iletisim".',
  'page.links.summary':
    '{total, plural, =0 {Sayfada hiç bağlantı yok} other {Sayfa # adrese bağlantı veriyor: {internal} tanesi bu sitede, {external} tanesi başka yerde}}',
  'page.links.nofollow':
    '{count, plural, one {# bağlantı} other {# bağlantı}} nofollow olarak işaretli: arama motorlarından bu bağlantıları izlememeleri isteniyor.',
  'page.structured-data.invalid':
    '{count, plural, one {# yapılandırılmış veri bloğu} other {# yapılandırılmış veri bloğu}} okunamıyor',
  'page.structured-data.invalid.summary':
    'Yapılandırılmış veri, sayfanızı arama motorlarına tanıtan koddur; içinde hata varsa yok sayılır. Hataları Google’ın Zengin Sonuçlar Testi gösterir.',
  'page.structured-data.found': 'Sayfada yapılandırılmış veri var: {types}',
  'page.structured-data.untyped': 'Sayfada neyi tanımladığını belirtmeyen yapılandırılmış veri var',
  'page.structured-data.found.summary':
    'Okunabildiğini kontrol ettik. Arama sonucunuza yıldız ya da fiyat gibi ekler getirip getiremeyeceğini Google’ın Zengin Sonuçlar Testi gösterir.',
  'page.hreflang.invalid': 'Bazı dil etiketleri (hreflang) geçersiz kodlar kullanıyor: {values}',
  'page.hreflang.invalid.summary':
    'Arama motorları tanımadıkları kodları taşıyan dil etiketlerini yok sayar. Birleşik Krallık’ın kodu UK değil, GB’dir.',
  'page.hreflang.no-self': 'Dil etiketleri (hreflang) bu sayfayı içermiyor',
  'page.hreflang.no-self.summary':
    'Her dil sürümü, diğerlerinin yanında kendisini de listelemelidir.',
  'page.hreflang.ok':
    'Sayfa {count, plural, one {# dil sürümünü} other {# dil sürümünü}} listeliyor',
  'page.hreflang.limit':
    'Yalnızca bu sayfayı kontrol edebiliyoruz. Listelediği her sayfa da bu sayfayı listelemeli; yoksa arama motorları etiketleri yok sayar.',
  'page.charset.missing': 'Sayfa harflerinin nasıl kodlandığını belirtmiyor',
  'page.charset.missing.summary':
    'Sunucunuz bunu belirtmiyorsa tarayıcılar yanlış tahmin edip ğ, ş, ü gibi harfleri tuhaf işaretler olarak gösterebilir.',
  'page.check.charset':
    'Sayfa kodunun başındaki <head> bölümünün ilk satırı olarak <meta charset="utf-8"> ekleyin.',
  'page.charset.legacy': 'Sayfa harfleri için eski {value} kodlamasını kullanıyor',
  'page.charset.legacy.summary': 'Web’in standardı UTF-8’dir: tüm dillerin harflerini kapsar.',
  'page.charset.ok': 'Sayfa UTF-8 kullanıyor; harfleri doğru görünür',
  'page.social.missing': 'Paylaşılan bağlantılar eksik görünebilir: {tags} yok',
  'page.social.missing.summary':
    'WhatsApp, sosyal ağlar ve mesajlaşma uygulamaları bağlantı önizlemesini bu etiketlerden (Open Graph) oluşturur: bir başlık, kısa bir yazı ve bir görsel. Arama sonuçlarındaki sıranızı etkilemezler.',
  'page.social.ok': 'Sayfada bağlantı önizleme etiketleri var',
  'page.limit.fetched':
    'Sunucunuzun bu adres için gönderdiği sayfa kodunu inceledik. Sayfa açıldıktan sonra bir programın (JavaScript) eklediği metinler buna dahil değil.',
  'page.limit.scope.fetched':
    'Yükleme hızı ve diğer sitelerden gelen bağlantılar da arama için önemlidir. Bunlar bu incelemenin kapsamında değil.',

  'http.status': 'Sunucu, sayfa yerine {status} koduyla yanıt verdi',
  'http.status.summary':
    'Arama motorları yalnızca normal açılan sayfaları (200 kodu) gösterir. 404 “bulunamadı” gibi hata kodları ve yönlendirmeler bu adresi arama sonuçlarının dışında tutar.',
  'http.check.status':
    'Adresi tarayıcınızda açın. Sayfa görünmüyorsa web sitenizin bu adresle ilgili ayarlarını kontrol edin ya da barındırma firmanıza sorun.',
  'http.https': 'Sayfa güvenli bağlantıda (HTTPS) değil',
  'http.https.summary':
    'Tarayıcılar HTTPS kullanmayan sayfaların yanında “Güvenli değil” yazar; arama motorları da sayfanın güvenli sürümünü tercih eder.',
  'http.check.https':
    'Barındırma panelinizden bir SSL sertifikası etkinleştirin (çoğu zaman ücretsizdir) ve her http:// adresinin kendiliğinden https:// sürümünü açmasını sağlayın.',
  'http.x-robots-tag': 'Sunucu, arama motorlarına sayfayı sonuçlarda göstermemelerini söylüyor',
  'http.x-robots-tag.summary':
    'Sunucunuz bu talimatı sayfayla birlikte gizli bir üst bilgide (X-Robots-Tag) gönderiyor; bu yüzden sayfa kodunda görünmez ve gözden kaçması kolaydır.',
  'http.check.x-robots-tag':
    'Bu sayfa aramada görünmeliyse sunucu, barındırma ya da CDN ayarlarınızdaki X-Robots-Tag ayarından noindex’i kaldırın ya da bu ayarları yöneten kişiden isteyin.',
  'http.robots-txt': 'robots.txt dosyanız arama motorlarının bu sayfayı okumasını engelliyor',
  'http.robots-txt.summary':
    'robots.txt, arama motorlarına hangi sayfalara girebileceklerini söyleyen dosyadır. Google bu dosyanın engellediği sayfaları okumaz; bu yüzden bu sayfanın içeriğini göremez.',
  'http.check.robots-txt':
    'Bu sayfa aramada görünmeliyse kuralı robots.txt dosyasından silin ya da yalnızca gizlemek istediklerinizi engelleyecek şekilde değiştirin.',
  'http.robots-txt.unreadable': 'Sitenizin robots.txt dosyasını açamadık',
  'http.robots-txt.unreadable.summary':
    'robots.txt sunucu hatası verirse Google, dosyayı yeniden açabilene kadar sitenizin tamamını okumayı durdurur. Dosyanın açıldığını kontrol edin.',
  'http.redirects':
    'Adres, sayfa açılmadan önce ziyaretçiyi {count, plural, one {bir kez} other {# kez}} başka bir adrese gönderiyor',
  'http.redirects.summary':
    'Her yönlendirme, sayfayı ziyaretçiler ve arama motorları için yavaşlatan fazladan bir adımdır. Bağlantılarda doğrudan son adresi kullanın.',
  'http.ok': 'Sunucu sayfayı sorunsuz sunuyor',
  'http.ok.summary':
    'Sayfa güvenli bağlantıda (HTTPS) normal açılıyor; ne robots.txt dosyanız ne de sunucunuzun ayarları arama motorlarını uzak tutuyor.',

  'analyst.do.status': 'Bu adresin sayfayı açmasını sağlayın',
  'analyst.do.status.how':
    'Bu adresi açtığımızda sunucu, sayfa yerine {status} koduyla yanıt verdi.\n1. Sayfa başka bir adrese taşındıysa, eski adresi açanları kalıcı yönlendirmeyle (301) yeni adrese gönderin.\n2. Sayfa yanlışlıkla silindiyse geri yükleyin.\n3. Sunucu hata veriyorsa barındırma (hosting) firmanızdan sorunu incelemesini isteyin.',
  'analyst.do.https': 'Siteyi güvenli bağlantıya (HTTPS) geçirin',
  'analyst.do.https.how':
    '1. Barındırma (hosting) panelinizden bir SSL sertifikası etkinleştirin. Çoğu firma bunu ücretsiz verir (Let’s Encrypt).\n2. Her http:// adresinin kendiliğinden https:// sürümünü açmasını sağlayın (301 yönlendirme).\n3. Site haritanızda ve sayfanın asıl adres etiketinde (canonical) güvenli adresi kullanın: {url}',
  'analyst.do.header-noindex': 'Sunucunun sayfayı aramadan gizlemesini durdurun',
  'analyst.do.header-noindex.how':
    'Sunucunuzun gönderdiği talimat şu: {header}.\n1. Bunu sunucu, barındırma ya da CDN ayarlarınızda bulun (CDN, Cloudflare gibi bir hizmettir) ya da bu ayarları yöneten kişiden isteyin.\n2. Talimattaki noindex kelimesini kaldırın.\n3. Kontrol etmek için sayfayı burada yeniden inceleyin.',
  'analyst.do.robots-txt': 'Arama motorlarının bu sayfayı okumasına izin verin',
  'analyst.do.robots-txt.how':
    'robots.txt dosyanızdaki {rule} kuralı {path} adresini engelliyor.\n1. Sitenizin ana klasöründeki robots.txt dosyasını ya da sitenizin SEO ayarlarındaki karşılığını açın.\n2. Bu satırı silin ya da yalnızca gerçekten gizlemek istediğiniz sayfaları engelleyecek şekilde değiştirin.',
  'analyst.do.robots-txt-error': 'robots.txt dosyanızın hatasız açılmasını sağlayın',
  'analyst.do.robots-txt-error.how':
    '{url} adresini tarayıcınızda açın.\n1. Dosya hızlıca açılmalı ve kısa bir kural listesi göstermeli.\n2. Hiç kurala ihtiyacınız yoksa “bulunamadı” sayfası (404) da olur.\n3. Asla sunucu hatası vermemeli. Hata veriyorsa barındırma firmanızdan düzeltmesini isteyin.',
  'analyst.do.redirects': 'Bağlantılarda doğrudan son adresi kullanın',
  'analyst.do.redirects.how':
    '1. Menülerinizde, bağlantılarınızda, site haritanızda ve sayfanın asıl adres etiketinde (canonical) son adresi kullanın: {url}\n2. Her eski adres tek adımda, doğrudan oraya gitsin.',
  'analyst.do.noindex': 'Arama motorlarının sayfayı göstermesine izin verin',
  'analyst.do.noindex.how':
    '1. Sayfanın arama sonuçlarında görünmesi gerektiğinden emin olun.\n2. İlgili etiketlerden `noindex` ifadesini kaldırın. Etikette `none` yazıyorsa bağlantı kısıtlamasını korumak için yerine `nofollow` yazın. İki kısıtlamayı da kaldırmak için `none` ifadesini silin.',
  'analyst.do.nofollow':
    'Arama motorlarının bu sayfadaki bağlantıları izleyip izlemeyeceğine karar verin',
  'analyst.do.nofollow.how':
    'Bağlantıların izlenmesine izin vermek için ilgili etiketlerden `nofollow` ifadesini kaldırın. Sayfanın aramada gizli kalması gerekiyorsa `none` yerine `noindex` yazın.',
  'analyst.do.head': 'Önemli etiketleri sayfa kodunun başına geri taşıyın',
  'analyst.do.head.how':
    '1. Aşağıdaki dayanakta adı geçen öğeyi bulun.\n2. Onu `<head>` bölümünden çıkarıp görünen sayfaya (`<body>`), title, meta ve link etiketlerinin altına taşıyın.',
  'analyst.do.title-missing': 'Sayfaya bir başlık verin',
  'analyst.do.title-missing.how':
    '1. Bu satırı sayfa kodunun başındaki `<head>` bölümüne ekleyin ya da sitenizin ayarlarındaki “başlık” alanına yazın: {snippet}\n2. {suggested, select, yes {Kelimeleri kendi üslubunuza göre değiştirin.} other {… yerine sayfanın ne sunduğunu yazın; yaklaşık 60 karakteri geçmeyin.}}',
  'analyst.do.title': 'Sayfa başlığını yeniden yazın',
  'analyst.do.title.how':
    '1. Önce sayfanın ne sunduğunu yazın, markanızı en sona koyun.\n2. Yaklaşık 60 karakteri geçmeyin; yoksa arama sonuçlarında kesilir.{suggested, select, yes {\nÖrneğin: {snippet}} other {}}',
  'analyst.do.description': 'Arama sonuçları için kısa bir tanıtım yazısı yazın',
  'analyst.do.description.how':
    '1. Bu satırı sayfa kodunun başındaki `<head>` bölümüne ekleyin ya da sitenizin ayarlarındaki “açıklama” alanına yazın: {snippet}\n2. {suggested, select, yes {Kelimeleri kendi üslubunuza göre değiştirin.} other {… yerine, insanlara sayfanızın neden tıklanmaya değer olduğunu anlatan bir iki cümle yazın.}}',
  'analyst.do.lang': 'Sayfanın dilini tarayıcılara bildirin',
  'analyst.do.lang.how':
    'Sayfa kodunun ilk etiketini {snippet} yapın. Pek çok site oluşturucuda bunun adı “site dili” ayarıdır.',
  'analyst.do.language-mismatch': 'Metnin gerçek dilini tarayıcılara bildirin',
  'analyst.do.language-mismatch.how':
    'Sayfa {declaredLanguage} olduğunu söylüyor, ama metni {detectedLanguage}. Sayfa kodunun ilk etiketini {snippet} olarak değiştirin.',
  'analyst.do.viewport': 'Sayfayı telefon ekranlarına uydurun',
  'analyst.do.viewport.how':
    '1. Sayfa kodunun başındaki `<head>` bölümünde `<meta name="viewport"` ile başlayan satırı bulun. Yoksa şu satırı ekleyin: {snippet}\n2. O satırda user-scalable=no ya da 2’nin altında bir maximum-scale varsa, ziyaretçiler yakınlaştırabilsin diye o kısmı silin.',
  'analyst.do.zoom': 'Ziyaretçilerin yakınlaştırmasına izin verin',
  'analyst.do.canonical': 'Asıl adres etiketini (canonical) düzeltin',
  'analyst.do.canonical.how':
    'Bir sayfa birden fazla adreste açılıyorsa bu etiket, arama motorlarına asıl adresin hangisi olduğunu söyler.\n1. Sayfa kodunun başındaki `<head>` bölümünde bu etiketten yalnızca bir tane bırakın.\n2. İçine, insanların arama sonuçlarında görmesini istediğiniz tam adresi yazın: {snippet}',
  'analyst.do.h1': 'Sayfaya tek bir ana başlık verin',
  'analyst.do.h1.how':
    'Ana başlık, sayfanın en üstündeki büyük başlıktır; koddaki adı h1’dir.\nÜst kısma, sayfanın ne sunduğunu söyleyen bir tane ekleyin; örneğin {snippet}.',
  'analyst.do.generic-heading': 'Ana başlık sayfanın ne sunduğunu söylesin',
  'analyst.do.generic-heading.how':
    '“{heading}” herhangi bir web sitesinin başlığı olabilir. Bunun yerine bu sayfanın konusunu yazın; örneğin {snippet}.',
  'analyst.do.heading-order': 'Başlıkları sıraya koyun',
  'analyst.do.heading-order.how':
    'Başlıklar bir içindekiler listesi gibi çalışır: önce ana başlık (h1), sonra bölüm başlıkları (h2), sonra bir bölümün içindeki alt başlıklar (h3).\nHer bölüme bir h2, bir bölümün her parçasına bir h3 verin; arada düzey atlamayın.',
  'analyst.do.heading-empty': 'Boş başlıkları doldurun ya da kaldırın',
  'analyst.do.heading-empty.how':
    'Her boş başlığa birkaç kelime yazın; yalnızca boşluk bırakmak için konduysa silin.',
  'analyst.do.alt': 'Önemli görselleri tarif edin',
  'analyst.do.alt.how':
    '{count} görselin açıklamaya (alt metne) ihtiyacı var.\n1. Her görsel için ne gösterdiğini birkaç kelimeyle yazın; örneğin “kırmızı koşu ayakkabısı, yandan görünüm”.\n2. Görsel yalnızca süs içinse açıklamasını boş bırakın.\n{examples} ile başlayın.',
  'analyst.do.link-names': 'Her bağlantıya bir ad verin',
  'analyst.do.link-names.how':
    '{count} bağlantının bir ada ihtiyacı var.\n1. Her bağlantıya görünür birkaç kelime yazın; örneğin “Fiyatlarımızı görün”.\n2. Bağlantı yalnızca bir simgeyse ona ekran okuyucular için gizli bir ad verin; örneğin `aria-label="Instagram"`.\n{examples} ile başlayın.',
  'analyst.do.crawlable': 'Bağlantılarda gerçek adresler kullanın',
  'analyst.do.crawlable.how':
    'Bu bağlantılar bir adres göstermek yerine küçük bir program çalıştırıyor (javascript:).\nHer birini, açtığı sayfanın adresini taşıyan normal bir bağlantıya çevirin; örneğin `href="/iletisim"`.',
  'analyst.do.structured-data': 'Yapılandırılmış veriyi düzeltin',
  'analyst.do.structured-data.how':
    '1. Google’ın Zengin Sonuçlar Testi’ni açın: search.google.com/test/rich-results\n2. Sayfanın adresini girin ve listelenen hataları düzeltin.\n3. Hata kalmayana kadar yeniden test edin.',
  'analyst.do.hreflang': 'Sayfanızın dil sürümlerini birbirine bağlayın',
  'analyst.do.hreflang.how':
    'Dil etiketleri (hreflang), arama motorlarına her dili konuşan kişilere sayfanızın hangi sürümünü göstereceklerini söyler.\n1. Standart kodlar kullanın: Türkçe için tr, İngilizce için en, İngiltere İngilizcesi için en-GB.\n2. Her sürümün `<head>` bölümünde, sayfanın kendisi dahil tüm sürümleri listeleyin.\n3. Aynı listeyi listedeki her sayfaya koyun; sürümler birbirini karşılıklı göstersin.',
  'analyst.do.charset': 'Harflerin doğru görünmesini sağlayın (UTF-8)',
  'analyst.do.charset.how':
    'Sayfa kodunun başındaki `<head>` bölümünün ilk satırı bu olsun: {snippet}',
  'analyst.do.social': 'Bağlantı önizleme etiketlerini ekleyin',
  'analyst.do.social.how':
    'Bu satırları sayfa kodunun başındaki `<head>` bölümüne ekleyin, sonra içlerine kendi başlığınızı, yazınızı ve görsel adresinizi yazın: {snippet}',
  'analyst.do.thin': 'Sunduklarınızı daha ayrıntılı anlatın',
  'analyst.do.thin.how':
    'Kendi sözlerinizle şunları ekleyin:\n1. Ne sunduğunuz.\n2. Kimin için olduğu.\n3. Önemliyse nerede olduğunuz.\n4. Ziyaretçinin bir sonraki adımı: örneğin aramak, randevu almak ya da satın almak.',
  'analyst.why.language-mismatch':
    'Ekran okuyucular metni sayfanın bildirdiği dilde sesli okur; tarayıcılar da çeviri önerirken bu dili kullanır.',
  'analyst.why.generic-heading':
    'Ana başlık, ziyaretçilere ve arama motorlarına sayfanın konusunu söyler. “Hoş geldiniz” gibi bir selamlama hiçbir şey söylemez.',
  'analyst.why.generic-title':
    '“{title}” herhangi bir sayfanın başlığı olabilir; oysa başlık, insanların arama sonuçlarında ilk okuduğu şeydir.',
  'analyst.why.thin':
    'Arama motorları ve ziyaretçiler bir sayfayı kelimelerinden anlar. Metin çok azsa ne sunduğunuzu anlayamazlar.',
  'analyst.evidence.declared': 'Belirtilen dil',
  'analyst.evidence.detected': 'Metnin dili',
  'analyst.evidence.words': 'Kelime sayısı',
  'analyst.note.topic-title':
    'Sayfa en çok “{topic}” konusunu anlatıyor, ama başlığında bu geçmiyor. Eklemeyi düşünün.',
  'analyst.note.topic-h1': 'Ana başlıkta, sayfanın asıl konusu olan “{topic}” geçmiyor.',
  'analyst.note.topic-description': 'Arama sonuçlarındaki tanıtım yazısında “{topic}” geçmiyor.',
  'analyst.note.brand':
    'Başlıkta markanız (“{brand}”) yok. Sona eklerseniz insanlar sizi arama sonuçlarında tanır.',
  'analyst.note.thin':
    'Metin oldukça kısa ({words} kelime). Müşterilerinizin sorduğu soruları yanıtladığından emin olun.',
  'analyst.note.long-sentences':
    'Cümleler ortalama {average} kelime. Kısa cümleler, özellikle telefonda daha kolay okunur.',
  'analyst.note.same-title-description':
    'Başlık ve tanıtım yazısı aynı şeyi söylüyor. Tanıtım yazısında ayrıntı verin: fiyat, yer ya da sizi farklı kılan şey gibi.',
  'analyst.note.description-short':
    'Tanıtım yazısı kısa ({count} karakter). İnsanları tıklamaya isteklendiren bir cümleye daha yer var.',
  'analyst.note.headings-few':
    'Sayfada bölüm başlığı yok. Başlıklar ziyaretçilerin sayfaya göz gezdirmesini sağlar, arama motorlarına da sayfanın nasıl düzenlendiğini gösterir.',
  'analyst.note.internal-links':
    'Sayfa, sitenizdeki başka hiçbir sayfaya bağlantı vermiyor. İlgili sayfalara verilen bağlantılar, ziyaretçilerin ve arama motorlarının onları bulmasını sağlar.',
  'analyst.note.contact':
    'Sayfada iletişim bilgileri var. LocalBusiness ya da Organization türünde yapılandırılmış veri, işletmenizi arama motorlarına tanıtabilir: adınızı, adresinizi, telefonunuzu ve çalışma saatlerinizi.',
  'analyst.note.prices':
    'Sayfada fiyatlar geçiyor. Product ya da Offer türünde yapılandırılmış veri bunları arama motorlarına tanıtabilir; fiyatlar böylece arama sonuçlarında da görünebilir.',
  'analyst.note.slow':
    'Sunucunun sayfayı göndermesi {seconds} saniye sürdü. Bir saniyenin epey altını hedefleyin; barındırma firmanıza önbellekleme (cache) ya da daha hızlı barındırma sorun.',
  'analyst.note.compression':
    'Sayfanın kodu ({kilobytes} KB) sıkıştırılmadan gönderiliyor. Sunucuda sıkıştırmayı (gzip ya da Brotli) açmak onu küçültür ve hızlandırır; barındırma firmanız bunu yapabilir.',
  'analyst.note.heavy':
    'Yalnızca sayfanın kodu {kilobytes} KB tutuyor; büyük sayfalar telefonda yavaş açılır. Sayfanın içine yazılmış, ayrı dosyalara taşınabilecek veri ya da betikleri arayın.',
  'analyst.note.hsts':
    'Güvenli bağlantı (HTTPS) çalışıyor, ama sunucu tarayıcılara onu her zaman kullanmalarını söylemiyor. Barındırma firmanız bu ayarı (HSTS) açabilir.',
  'analyst.note.sitemap':
    'robots.txt dosyanız site haritanızın (tüm sayfalarınızın listesi) nerede olduğunu söylemiyor. Arama motorları her sayfayı bulsun diye kendi adresinizle “Sitemap: https://ornek.com/sitemap.xml” gibi bir satır ekleyin.',
  'analyst.caveat.scope':
    'Bu analiz yalnızca bu sayfayı okur. Sıralamanızı, rakiplerinizi, başka sitelerden gelen bağlantıları ya da sayfanın telefonda ne kadar hızlı açıldığını göremez.',
  'analyst.caveat.pasted':
    'Sayfanın kodunu yapıştırdığınız için sunucunuzun nasıl yanıt verdiğini ve robots.txt dosyanızı kontrol edemedik.',
  'analyst.caveat.little-text':
    'Sayfanın kodunda çok az metin var. Metin sonradan bir programla (JavaScript) ekleniyorsa arama motorları ziyaretçilerinizden daha azını görebilir.',
  'analyst.caveat.no-language':
    'Sayfanın dilini metninden anlayamadığımız için kelimelere dayanan kontrolleri atladık.',
  'analyst.caveat.ideas':
    'Başlık ve tanıtım yazısı önerileri sayfanın kendi kelimelerinden oluşturuldu. Size benzesin diye düzenleyin.',
  'analyst.summary.strong':
    'Sayfa iyi durumda: onu aramadan uzak tutan bir şey bulmadık ve temel öğeler yerinde.',
  'analyst.summary.fair':
    'Sayfa bulunabiliyor, ama {count, plural, one {# sorun} other {# sorun}} onu geride tutuyor.',
  'analyst.summary.weak':
    '{count, plural, one {# ciddi sorun} other {# ciddi sorun}} insanların bu sayfayı bulmasını ya da kullanmasını engelleyebilir.',
  'analyst.summary.blocked':
    'Şu anda arama motorlarına bu sayfayı göstermemeleri söyleniyor ya da sayfaya ulaşamıyorlar.',
  'analyst.summary.topic': 'Metni ağırlıklı olarak “{topic}” hakkında.',
  'analyst.summary.start': 'İlk iş: {action}.',
  'analyst.summary.done':
    'Acil bir şey kalmadı. Metni güncel tutun ve değiştirdikten sonra sayfayı yeniden inceleyin.',

  'mentions.kind.citation': 'Siteme bağlantı verdi',
  'mentions.kind.mention': 'Yalnızca markamın adını yazdı',
  'mentions.method.own-check': 'Asistana kendim sordum',
  'mentions.method.shared-with-me': 'Sohbeti biri benimle paylaştı',
  'mentions.method.screenshot': 'Ekran görüntüsünde gördüm',
  'mentions.method.other': 'Diğer',
  'mentions.certainty.confirmed': 'Doğruladım',
  'mentions.certainty.uncertain': 'Henüz doğrulamadım',
  'mentions.error.required': 'Bu alan zorunludur.',
  'mentions.error.too-long': 'En fazla {max} karakter kullanın.',
  'mentions.error.invalid-url': 'https:// veya http:// ile başlayan tam bir web adresi girin.',
  'mentions.error.invalid-date': 'Geçerli bir tarih girin.',
  'mentions.error.future-date': 'Bugünü veya geçmiş bir tarihi seçin.',
  'mentions.error.invalid-choice': 'Seçeneklerden birini seçin.',
  'mentions.limit.scope':
    'Bu özet yalnızca kaydettiğiniz yanıtları kapsar. Diğer yapay zekâ yanıtlarında markanızın ne sıklıkla geçtiğini göstermez.',

  // AI visibility check
  'visibility.approximate': 'Yaklaşık görünürlük',
  'visibility.approximate.why':
    'Soruları insanların kullandığı uygulamalardan değil, bir program aracılığıyla soruyoruz; bu yüzden yanıtlar insanların gördüğünden farklı olabilir. Yanıtlar günden güne de değişir. Bu sonuçları bir ölçüm değil, bir tahmin olarak okuyun.',
  'visibility.paid-tools': 'Bu kontrol, {provider} üzerindeki ücretli araçları kullanır.',
  'visibility.cost.calls':
    '{questions} soru × {engines} yapay zekâ × {repeats} tekrar = {calls} çağrı',
  'visibility.cost.estimate': 'Tahmini maliyet: {calls} çağrı, yaklaşık {amount}.',
  'visibility.cost.unpriced':
    '{calls} çağrının fiyatı belirtilmemiş, bu yüzden tahmine dahil değil.',
  'visibility.cost.billing':
    '{billing, select, account {Bu ücret SearchUnveil aboneliğinize ve {trialDays} günlük ücretsiz deneme sürenize dahil değildir ve kendi {provider} hesabınızdan kesilir.} other {Bu ücret SearchUnveil aboneliğinize ve {trialDays} günlük ücretsiz deneme sürenize dahil değildir ve {provider} bakiyenizden kesilir.}}',
  'visibility.cost.failed-free': 'Başarısız çağrılar ücretlendirilmez.',
  'visibility.cost.confirm': 'Devam etmek istiyor musunuz?',
  'visibility.cost.reduce':
    'Daha az ödemek için daha az soru sorun, daha az yapay zekâ seçin ya da her soruyu daha az tekrarlayın. Rakipler ek ücret getirmez.',
  'visibility.cost.actual': 'Bu kontrol {calls} çağrı yaptı ve yaklaşık {amount} tuttu.',
  'visibility.cost.actual.unpriced':
    'Ücretlendirilen {calls} çağrının fiyatı belirtilmediği için toplama dahil değil.',
  'visibility.cost.interrupted':
    'Kontrolü durdurduğunuzda {calls} çağrı yarıda kesildi; {provider} bunlar için yine de ücret alabilir.',
  'visibility.cell.cited': 'Var',
  'visibility.cell.position': '{position}. kaynak',
  'visibility.cell.named': 'İsim geçiyor, link yok',
  'visibility.cell.absent': 'Yok',
  'visibility.cell.no-answer': 'Yanıt yok',
  'visibility.cell.rate': '{count}/{answers}',
  'visibility.summary': '{answers} yanıtın {present} tanesinde geçiyorsunuz.',
  'visibility.summary.competitor': '{name}, {answers} yanıtın {present} tanesinde geçiyor.',
  'visibility.summary.none': 'Hiç yanıt gelmedi, bu yüzden henüz karşılaştırılacak bir şey yok.',
  'visibility.stopped':
    'Kontrolü durdurdunuz; bu sonuçlar yalnızca o ana kadar gelen yanıtları kapsar.',
  'visibility.other-sources': 'Sizin yerinize kaynak gösterilen siteler',
  'visibility.failure':
    '{reason, select, unavailable {Yapay zekâya ulaşılamadı} rate-limited {Aynı anda çok fazla istek gönderildi} refused {Yapay zekâ yanıt vermeyi reddetti} no-balance {Bakiye yetersiz} timeout {Zamanında yanıt gelmedi} stopped {Siz durdurdunuz} other {Bir hata oluştu}}',
  'visibility.cost.failed-charged': 'Başarısız çağrılar da ücretlendirilir.',
  'visibility.cost.failed-free-count': '{calls} çağrı başarısız oldu ve ücretlendirilmedi.',
  'visibility.engine.unavailable':
    '{count, plural, one {{products} {provider} üzerinde kontrol edilemiyor: bunun için bir araç sunulmuyor.} other {{products} {provider} üzerinde kontrol edilemiyor: bunlar için araç sunulmuyor.}}',
  'visibility.engine.price': 'Çağrı başına {price}, bu kontrol için yaklaşık {cost}',
  'visibility.engine.unpriced': 'Fiyatı belirtilmemiş',
  'visibility.engine.cheapest': 'En ucuz',
  'visibility.engine.chosen': 'Seçili',
  'visibility.column.question': 'Soru',
  'visibility.source.count': '{site}: {count} yanıtta kaynak gösterildi',
  'visibility.calls.failed': '{count} çağrı yanıt getirmedi: {reasons}.',
  'visibility.heading.engines': 'Seçebileceğiniz yapay zekâlar ve modeller',
  'visibility.heading.cost': 'Maliyet',
  'visibility.trend.title': 'Zaman içindeki değişim',
  'visibility.trend.point': '{date}: {answers} yanıtın {present} tanesi',
  'visibility.trend.basis':
    'Yalnızca tüm kontrollerin ortak noktalarını karşılaştırıyoruz: {questions} soru ve {products}.',
  'visibility.trend.skipped':
    'Başka bir site, ülke veya dil için yapılan {count} kontrol dışarıda bırakıldı.',
  'visibility.trend.not-checked': 'Aranmadı',

  // Pricing
  'pricing.trial':
    '{trialDays} günlük ücretsiz deneme yalnızca SearchUnveil aboneliğini kapsar. Yapay zekâ görünürlüğü kontrolü {provider} üzerindeki ücretli araçları kullanır ve bu araçların ücreti deneme süresinde de {provider} bakiyenizden kesilir.',

  // AI visibility check: plans and quotas
  'plan.name':
    '{plan, select, starter {Başlangıç} pro {Pro} agency {Ajans} unlimited {Sınırsız} trial {Ücretsiz deneme} other {Paket}}',
  'visibility.level.full':
    'Tam kontrol: yapay zekâlar web’de arama yapar ve kaynakları kontrol edilir.',
  'visibility.level.basic':
    'Temel kontrol, web araması olmadan: yapay zekânın markanızı öğrendiklerinden tanıyıp tanımadığını gösterir. Kaynaklar kontrol edilmez.',
  'visibility.quota.uses': 'Bu kontrol {questions} soru kullanacak.',
  'visibility.quota.cached':
    'Kontroldeki soruların {cached} tanesi son 24 saatte tüm yapay zekâlarca yanıtlandığı için sayılmıyor.',
  'visibility.quota.remaining': 'Bu ay {remaining} soru hakkınız kaldı.',
  'visibility.quota.remaining.trial': 'Ücretsiz denemenizde {remaining} soru hakkınız kaldı.',
  'visibility.quota.not-enough':
    'Bu, kalan hakkınızdan fazla, bu yüzden kontrol başlayamıyor. Şunları yapabilirsiniz:',
  'visibility.quota.trial-ended':
    'Ücretsiz denemeniz sona erdi. Kontrole devam etmek için bir paket seçin:',
  'visibility.quota.option.questions': 'En fazla {count} soru sorun',
  'visibility.quota.option.repeats':
    '{count, plural, one {Her soruyu bir kez sorun} other {Her soruyu en fazla # kez sorun}}',
  'visibility.quota.option.upgrade':
    '{plan, select, starter {Başlangıç paketine geçin} pro {Pro paketine geçin} agency {Ajans paketine geçin} unlimited {Sınırsız pakete geçin} other {Bir paket seçin}}: ayda {questions} soru, günde en fazla {perDay}',
  'visibility.quota.option.extra-pack': 'Ek soru paketi alın',
  'visibility.quota.option.wait': 'Soru haklarınızın yenileneceği {date} tarihini bekleyin',
  'visibility.trial.once':
    'Ücretsiz deneme, tüm yapay zekâlara sorulan bir soru içerir. Bu soru kişi ve ödeme yöntemi başına bir kez verilir; aynı kişinin başka hesaplarına yeniden verilmez.',
  'visibility.quota.unlimited': 'Paketinizde aylık sınır yok.',
  'visibility.quota.remaining.day':
    '{remaining, plural, =0 {Bugün başka soru soramazsınız} other {Bugün # soru daha sorabilirsiniz}}; günde en fazla {limit} soru sorulabilir.',
  'visibility.quota.option.upgrade.unlimited':
    '{plan, select, starter {Başlangıç paketine geçin} pro {Pro paketine geçin} agency {Ajans paketine geçin} unlimited {Sınırsız pakete geçin} other {Bir paket seçin}}: aylık sınır yok, günde en fazla {perDay} soru',
  'visibility.quota.option.wait.day': 'Günlük sınırınızın yenileneceği {time} saatini bekleyin',
  'visibility.quota.basic-not-in-trial':
    'Temel kontroller ücretsiz denemeye dahil değildir. Tüm paketlerde vardır:',
  'visibility.trial.models':
    'Ücretsiz denemede her yapay zekâ kendi standart modeliyle yanıt verir; model seçilemez. Bir paket satın aldığınızda her yapay zekâ için modeli kendiniz seçebilirsiniz.',
  'visibility.trial.model-choice':
    'Ücretsiz denemede model seçilemez; bu yüzden bu kontrol seçtiğiniz modelle başlayamaz. Model seçimini kaldırırsanız her yapay zekâ kendi standart modeliyle yanıt verir. Bir paket satın aldığınızda her yapay zekâ için modeli kendiniz seçebilirsiniz.',
  'visibility.engines.one-per-ai':
    'Her yapay zekâ için tek bir model seçin: bir soru bir kez sayılır, bu yüzden her yapay zekâ onu bir kez yanıtlar.',
  'visibility.paused': 'Yapay zekâ kontrolleri şu an durduruldu. Lütfen daha sonra tekrar deneyin.',
  'visibility.daily-limit.subscriber':
    'Bu kontrolü şu anda yapamazsınız, çünkü hesabınız bugünkü yapay zekâ kontrol sınırına ulaştı. Her hesabın günlük bir sınırı var; böylece lisans anahtarınız başkasının eline geçse ya da bir program kontrolden çıksa bile soru hakkınız tek günde tükenmez. Soru hakkınızdan hiçbir şey düşülmedi.',
  'visibility.daily-limit.server':
    'Bu kontrolü şu anda yapamazsınız, çünkü tüm SearchUnveil kullanıcıları için ayrılan bugünkü yapay zekâ kapasitesi doldu. Bu sınır, hizmetin maliyetini kontrol altında tutar. Hesabınızda bir sorun yok ve soru hakkınızdan hiçbir şey düşülmedi.',
  'visibility.daily-limit.renews': '{time} itibarıyla yeniden kontrol yapabilirsiniz.',
  'visibility.trial.daily-limit':
    'Ücretsiz sorunuzu şu anda soramazsınız, çünkü ücretsiz denemelerin bugünkü kontenjanı doldu. Ücretsiz denemeyi herkese sunabilmek için her gün tüm denemelere ortak, sınırlı sayıda soru ayırıyoruz. Hesabınızda bir sorun yok.',
  'visibility.trial.daily-limit.kept':
    'Ücretsiz sorunuz kullanılmadı, sizin için saklanıyor. {time} itibarıyla sorabilirsiniz.',
  'visibility.trial.daily-limit.ends':
    'Ücretsiz denemeniz {time} itibarıyla, yani yeni deneme soruları eklenmeden önce sona eriyor. Bu yüzden ücretsiz sorunuzu deneme süresi içinde soramayacaksınız.',
  'visibility.trial.daily-limit.meanwhile':
    'Sayfa incelemesini ve Search Console analizini kullanmaya devam edebilirsiniz. Paketler bu sınırdan etkilenmez; bir paketle hemen kontrol yapabilirsiniz.',
  'visibility.reused': 'Son 24 saatten {count} yanıt yeniden kullanıldı.',
  'visibility.license.invalid':
    'Bu lisans anahtarı geçerli değil. Anahtarı kontrol edin ya da yenisini isteyin.',

  'diagnostic.input.empty': 'Bu dosya boş.',
  'diagnostic.input.binary':
    'Bu bir metin dosyası değil. Bir CSV dosyası ya da Search Console’un indirdiği ZIP dosyasını seçin.',
  'diagnostic.input.spreadsheet':
    'Bu bir elektronik tablo çalışma kitabı. CSV olarak kaydedin ya da Search Console’dan gelen özgün ZIP dosyasını kullanın.',
  'diagnostic.input.unsupported-type': 'Bu dosya türü desteklenmiyor.',
  'diagnostic.encoding.legacy-fallback':
    'Bu dosya UTF-8 olarak kaydedilmemiş, bu yüzden {encoding} olarak okuduk. Harfler bozuk görünüyorsa dosyayı önce bir elektronik tabloda açmadan Search Console’dan yeniden dışa aktarın.',
  'diagnostic.encoding.utf16-without-bom':
    'Bu dosya {encoding} kodlamasında. Bunu otomatik olarak algıladık.',
  'diagnostic.csv.no-header':
    'Bu dosyada başlık satırı, yani sütunların adlarını (Tıklamalar, Gösterimler gibi) veren ilk satır yok. Dosyayı Search Console’dan yeniden dışa aktarın.',
  'diagnostic.csv.unterminated-quote':
    'Bir değer, hiç kapanmayan bir tırnak işaretiyle başlıyor; dosya yarım kalmış olabilir. Dosyayı Search Console’dan yeniden dışa aktarın.',
  'diagnostic.csv.stray-quote': 'Bir değerin içinde tırnak işareti var. Yazıldığı gibi bıraktık.',
  'diagnostic.csv.text-after-quote':
    'Kapanış tırnağından sonra metin var. Bunu değerin parçası olarak tuttuk.',
  'diagnostic.csv.field-count':
    'Bu satırda {actual} değer var, ama ilk satırda {expected} sütun adı var.',
  'diagnostic.csv.too-many-rows':
    'Bu dosyada, okuyabildiğimiz en fazla satır sayısı olan {limit} satırdan fazlası var.',
  'diagnostic.csv.too-many-columns':
    'Bir satırda, okuyabildiğimiz en fazla sütun sayısı olan {limit} sütundan fazlası var.',
  'diagnostic.csv.field-too-long':
    'Bir değer, okuyabildiğimiz en fazla uzunluk olan {limit} karakterden uzun.',
  'diagnostic.zip.invalid': 'Bu ZIP dosyası hasarlı veya eksik. Yeniden indirmeyi deneyin.',
  'diagnostic.zip.multi-disk':
    'Bu ZIP dosyası birkaç parçaya bölünmüş. Search Console’un indirdiği gibi tek parça bir ZIP dosyası seçin.',
  'diagnostic.zip.encrypted':
    'Bu ZIP dosyası parola korumalı. Parolasız bir dışa aktarım kullanın.',
  'diagnostic.zip.unsupported-method':
    'Bu ZIP dosyasındaki “{entry}”, okuyamadığımız bir yöntemle sıkıştırılmış. Dosyayı bilgisayarınızda ZIP’ten çıkarın ve içindeki CSV dosyalarını seçin.',
  'diagnostic.zip.too-many-entries': 'Bu ZIP dosyasında {limit} dosyadan fazlası var.',
  'diagnostic.zip.entry-too-large':
    'Bu ZIP dosyasındaki “{entry}”, açıldığında {megabytes} MB’tan büyük.',
  'diagnostic.zip.suspicious-ratio':
    'Bu ZIP dosyasındaki “{entry}” o kadar çok sıkıştırılmış ki açmak güvenli olmayabilir; bu yüzden durduk.',
  'diagnostic.zip.overlapping-entries':
    'Bu ZIP arşivindeki dosyalar üst üste biniyor. Bu, hasarlı veya güvensiz bir arşivin işareti; bu yüzden durduk.',
  'diagnostic.zip.corrupt-entry': 'Bu ZIP dosyasındaki “{entry}” hasarlı.',
  'diagnostic.zip.checksum-mismatch':
    'Bu ZIP dosyasındaki “{entry}” bozuk gelmiş. ZIP dosyasını yeniden indirmeyi deneyin.',
  'diagnostic.zip.no-csv':
    'Bu ZIP dosyasında CSV dosyası yok. Search Console’un Performans raporundan indirdiği ZIP dosyasını seçin.',
  'diagnostic.zip.website':
    'Bu ZIP dosyası bir Search Console dışa aktarımı değil, bir web sitesi: {files, plural, one {# dosyanın} other {# dosyanın}} {pages, plural, one {# tanesi} other {# tanesi}} web sayfası. Sayfa incelemesi içindeki her sayfayı kontrol edebilir.',

  'diagnostic.gsc.no-tables':
    'Seçtiğiniz dosyalarda Search Console verisi bulamadık. Search Console’da Performans raporunu açın ve CSV olarak dışa aktarın.',
  'diagnostic.gsc.unrecognized-table':
    'Bu dosya bir Search Console performans dışa aktarımına benzemiyor.',
  'diagnostic.gsc.duplicate-table':
    'Birden fazla {kind, select, date {Tarihler} query {Sorgular} page {Sayfalar} country {Ülkeler} device {Cihazlar} searchAppearance {Arama görünümü} other {aynı türde}} tablosu seçtiniz. İlkini kullandık.',
  'diagnostic.gsc.columns-inferred':
    'Sütun adlarını tanımadık; bu yüzden sütunları Search Console’un standart sırasına göre eşleştirip değerlerini kontrol ettik.',
  'diagnostic.gsc.dimension-inferred':
    'İlk sütunun adını tanımadık. {kind, select, date {Değerleri tarih.} page {Değerleri sayfa adresi.} other {Değerlerini olduğu gibi gösteriyoruz.}}',
  'diagnostic.gsc.missing-columns':
    'Bu tabloda {metric, select, clicks {Tıklamalar} impressions {Gösterimler} ctr {TO} position {Konum} other {{metric}}} sütunu yok.',
  'diagnostic.gsc.invalid-number': '“{value}” geçerli bir sayı değil.',
  'diagnostic.gsc.invalid-date': '“{value}” geçerli bir tarih değil.',
  'diagnostic.gsc.ambiguous-dates':
    'Bu tarihlerin günle mi yoksa ayla mı başladığını anlayamıyoruz. Dosyayı düzenlemeden Search Console’dan yeniden dışa aktarın.',
  'diagnostic.gsc.mixed-decimal-separators':
    '“{column}” sütununda ondalık nokta ve ondalık virgül birlikte kullanılmış (2.5 ve 2,5 gibi). Dosyayı önce bir elektronik tabloda açmadan Search Console’dan yeniden dışa aktarın.',
  'diagnostic.gsc.decimal-comma':
    '“{column}” sütununda ondalık için virgül kullanılmış (2,5 gibi). Doğru okuduk.',
  'diagnostic.gsc.ctr-as-fraction':
    '“{column}” sütunu tıklama oranını kesir olarak veriyor: 0,05, %5 anlamına gelir.',
  'diagnostic.gsc.clicks-exceed-impressions':
    'Bu satırda tıklama sayısı ({clicks}) gösterim sayısından ({impressions}) fazla; Search Console böyle bir değer raporlamaz.',
  'diagnostic.gsc.columns-swapped':
    'Satırların çoğunda tıklamalar gösterimlerden fazla. İki sütun yer değiştirmiş olabilir; bu yüzden bu tabloyu kullanmadık.',
  'diagnostic.gsc.ctr-mismatch':
    '{rows, plural, one {# satırda} other {# satırda}} tıklama oranı, tıklamaların gösterimlere bölümüyle uyuşmuyor. Dosya düzenlenmiş olabilir.',
  'diagnostic.gsc.position-out-of-range':
    '“{value}” geçerli bir ortalama konum değil. Konumlar 1’den başlar.',
  'diagnostic.gsc.duplicate-key': '“{key}” birden fazla kez geçiyor. İlk satırı kullandık.',
  'diagnostic.gsc.empty-key': 'Bu satırın ilk sütunu boş, bu yüzden satırı atladık.',
  'diagnostic.gsc.empty-table': 'Bu tabloda kullanabileceğimiz satır yok.',

  'diagnostic.mentions.invalid-json': 'Dosya okunamadı. Marka kayıtlarınızın JSON yedeğini seçin.',
  'diagnostic.mentions.invalid-format':
    'Bu dosya SearchUnveil marka kayıtlarının yedeğiyle eşleşmiyor.',
  'diagnostic.mentions.unsupported-version':
    'Bu yedek SearchUnveil’in daha yeni bir sürümünde oluşturulmuş (dosya biçimi {version}).',
  'diagnostic.mentions.too-many': 'Bir dosyadan en fazla {limit} marka kaydı içe aktarabilirsiniz.',
  'diagnostic.mentions.invalid-field': '{index}. kayıtta “{field}” alanı eksik veya geçersiz.',
  'diagnostic.mentions.duplicate-id':
    '{index}. kayıt tekrarlandığı için yalnızca ilk kopyası eklendi.',

  // Diagnostics: saved AI visibility checks
  'diagnostic.visibility.invalid-json':
    'Bu dosyayı okuyamıyoruz. SearchUnveil’den kaydettiğiniz bir yapay zekâ görünürlüğü kontrolü seçin.',
  'diagnostic.visibility.invalid-format':
    'Bu dosya, kaydedilmiş bir SearchUnveil yapay zekâ görünürlüğü kontrolü değil.',
  'diagnostic.visibility.unsupported-version':
    'Bu kontrol SearchUnveil’in daha yeni bir sürümüyle kaydedilmiş (biçim {version}).',
  'diagnostic.visibility.invalid-field': 'Bu kayıtlı kontrol bozuk: “{field}” eksik veya geçersiz.',
  'diagnostic.visibility.invalid-answer': '{index}. yanıt bozuk olduğu için dışarıda bırakıldı.',
  'diagnostic.visibility.duplicate-answer':
    '{index}. yanıt önceki bir yanıtı tekrarlıyor. İlkini tuttuk.',

  'diagnostic.page.empty':
    'İncelemek için bir sayfanın HTML’ini yapıştırın ya da bir HTML dosyası seçin.',
  'diagnostic.page.too-large':
    'Bu HTML, inceleyebildiğimiz en fazla uzunluk olan {limit} karakterden uzun.',
  'diagnostic.page.not-html':
    'Bu HTML’e benzemiyor. Sayfanın adresini değil, kaynak kodunu yapıştırın.',
  'diagnostic.page.invalid-url':
    '“{value}” tam bir web adresi değil (https://example.com/sayfa gibi); bu yüzden adres gerektiren kontrolleri atladık.',
  'diagnostic.site.no-pages':
    'Seçtiğiniz dosyaların hiçbiri bir web sayfası (.html ya da .htm dosyası) değil.',

  'diagnostic.diagnostic.more':
    '…ve bunun gibi {count, plural, one {# tane daha} other {# tane daha}}.',
};
