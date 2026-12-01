[English](README.md) · **Türkçe**

# SearchUnveil

Web sitenizin Google aramalarında ve yapay zekâ asistanlarının yanıtlarında nasıl bulunduğunu sade bir dille gösterir.

<picture>
  <source media="(max-width: 720px) and (prefers-reduced-motion: reduce)" srcset="assets/searchunveil-cover-mobile-still.png">
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/searchunveil-cover-still.png">
  <source media="(max-width: 720px)" srcset="assets/searchunveil-cover-mobile.png">
  <img src="assets/searchunveil-cover.png" width="100%" alt="Koyu zeminde altın renkli SearchUnveil yazısı. Her harfin içinde ince, kıvrımlı çizgiler var.">
</picture>

[Kapağın sabit hâlini görün](assets/searchunveil-cover-still.png)

**[Erken önizlemeyi açın](https://searchunveil-seo.onrender.com)** · [Kendiniz çalıştırın](#deneyin) · [Nasıl yapıldığını okuyun](docs/ARCHITECTURE.md) (İngilizce)

> [!IMPORTANT]
> **Geliştirme aşamasında.** SearchUnveil, üzerinde çalıştığımız bir proje; henüz bitmiş bir ürün değil. İnceleme için yedi dilde bir erken önizleme çevrimiçi olarak yayında. Bu, herkese açık bir sürüm değildir: özellikleri, sonuçları ve planları hâlâ değişebilir.

## SearchUnveil ne yapar?

**SearchUnveil** bir Atelance projesidir. Dört aracı vardır ve verdikleri her sonuç **ne olduğunu, bunun ne anlama geldiğini ve sırada neye bakmanız gerektiğini**, dayandığı kanıtla birlikte söyler.

| Araç | Size ne söyler? |
| :--- | :--- |
| **Search Console** | Google Search Console, bir sitenin Google aramalarındaki durumunu gösteren ücretsiz bir Google aracıdır. Verilerinizi oradan, boyutu ne olursa olsun bir ZIP ya da CSV dosyası olarak indirin ve burada açın: sitenizin son dört haftada Google’da kaç kez göründüğünü ve kaç tıklama aldığını önceki dört haftayla karşılaştırarak görürsünüz; değişimi neyin açıklayabileceğini ve hangi aramaların ve sayfaların daha çok tıklama getirebileceğini de öğrenirsiniz. |
| **Sayfa incelemesi** | Bir sayfanın adresini yazın, kodunu yapıştırın ya da sitenizin tamamını bir ZIP dosyası olarak açın. Sayfanın aramada bulunmasını ya da kullanılmasını zorlaştıran şeyleri görürsünüz: Google’da görünen başlık ve açıklamadan sayfadaki başlıklara, görsel açıklamalarına ve bağlantı adlarına kadar, her biri kanıtıyla ve nasıl düzelteceğinizle birlikte. Ardından kendi motorumuz SearchUnveil Analyst, düzeltmeleri önem sırasına koyar ve daha açık başlıklar ve açıklamalar önerir; hepsi cihazınızda, hesap gerektirmeden. |
| **Yapay zekâ görünürlüğü** | Müşterilerinizin bir yapay zekâ asistanına sorabileceği soruları yazarsınız; örneğin “yeni başlayanlar için en iyi koşu ayakkabısı”. SearchUnveil bu soruları OpenAI, Google Gemini, Anthropic Claude ve Perplexity’ye, bu şirketlerin sunduğu resmî bağlantılar üzerinden sorar ve yanıtların ne kadarında markanızın adının geçtiğini ya da sitenize bağlantı verildiğini rakiplerinizle yan yana gösterir. Sonuçlar yaklaşıktır: yanıtlar günden güne ve kişiden kişiye değişir. Bu araç [planlarla](#planlanan-fiyatlar) birlikte açılacak. |
| **Yapay zekâ bahsetmeleri** | ChatGPT, Gemini ya da Perplexity gibi bir yapay zekâ asistanının bir yanıtta sitenizin adını andığını ya da sitenize bağlantı verdiğini gördüğünüzde bunu buraya not edin: hangi asistan olduğunu, tarihi, ne sorulduğunu ve sitenizin hangi sayfasına bağlantı verdiğini; isterseniz yanıtın bağlantısını ve kendi notunuzu da ekleyin. SearchUnveil kayıtlarınızı asistana, aya ve sayfaya göre özetler. Kayıtlar tarayıcınızda kalır ve onları indirebilirsiniz. |

Her yapay zekâ yanıtını ölçtüğümüzü, sıralamaları öngördüğümüzü ya da arama trafiği garanti ettiğimizi iddia etmiyoruz.

### Basit bir örnek

Örnek Search Console dosyasını açtığınızda ilk bulgu şöyle der:

> **Sayfalarınız aramada daha sık göründü, ancak tıklamalar yaklaşık aynı kaldı.**

Yanında dayandığı sayılar, olası nedenleri ve sırada neye bakmanız gerektiği yer alır. *Örnek, example.com için hazırlanmış hayalî verilerdir ve seçtiğiniz her dosya gibi tarayıcınızda incelenir. Gerçek bir dışa aktarımda olduğu gibi tarihleri de takvimle birlikte ilerler.*

## Nasıl çalışır?

Tek bir bilgi kaynağıyla başlarsınız: bir Search Console dosyası, bir sayfa, yapay zekâ asistanlarının yanıtlamasını istediğiniz sorular ya da gördüğünüz bir yapay zekâ yanıtı. Hepsine ihtiyacınız yoktur.

```mermaid
flowchart TD
    accTitle: SearchUnveil verdiklerinizi nasıl açıklanmış bulgulara dönüştürür
    accDescr: SearchUnveil’e şunlardan birini verirsiniz: bir Search Console dosyası, bir sayfa ya da site, yapay zekâ asistanları için sorular ya da gördüğünüz bir yapay zekâ yanıtı. Dosyalar ve sayfalar cihazınızda okunur; adresi verilen bir sayfayı SearchUnveil’in sunucusu indirir ve sorular yapay zekâlara bu sunucudan sorulur. Her girdi belgelenmiş kurallarla kontrol edilir ve bulgular kanıtları, grafikleri ve sıralı bir eylem planıyla birlikte sizin dilinizde açıklanır.

    A["Bir Search Console dosyası"]
    B["Bir sayfa, bir sitenin ZIP dosyası ya da bir adres"]
    C["Yapay zekâ asistanları için sorular"]
    D["Gördüğünüz bir yapay zekâ yanıtı"]
    E["Cihazınızda okunur"]
    F["SearchUnveil’in sunucusu indirir ya da sorar"]
    G["Belgelenmiş kurallarla kontrol edilir"]
    H["Kanıt, grafikler ve sonraki adımlarla sizin dilinizde açıklanır"]

    A --> E
    B --> E
    B --> F
    C --> F
    D --> E
    E --> G
    F --> G
    G --> H
```

- **Cihazınızda.** Search Console dosyaları, yapıştırdığınız kodlar ve HTML dosyaları tarayıcınızda okunur ve hiçbir yere yüklenmez. Çerez, analiz ya da izleme aracı yoktur.
- **Adresle inceleme.** Bir sayfayı adresiyle incelediğinizde SearchUnveil’in sunucusu o herkese açık sayfayı ve robots.txt dosyasını sizin için indirir ve hiçbir şey saklamaz. İncelemenin kendisi tarayıcınızda yapılır.
- **Kanıt ve sınırlar.** Her bulgu dayandığı sayıları ya da kodu, sırada neye bakmanız gerektiğini ve verinin size neyi söyleyemeyeceğini gösterir.
- **Sade bir dille, yedi dilde.** Türkçe, İngilizce, Almanca, İspanyolca, Fransızca, Arapça (sağdan sola) ve Basitleştirilmiş Çince; hem arayüzde hem de her açıklamada.
- **Erişilebilir.** Her değişiklik tarayıcıda WCAG 2.2 A ve AA kurallarına göre; açık ve koyu temada, masaüstünde ve telefonda kontrol edilir. Elle yapılacak incelemeler henüz bekliyor.

SearchUnveil’in nasıl göründüğünü ve nasıl konuştuğunu [tasarım ilkeleri](docs/DESIGN-PRINCIPLES.md) ile [yazım kılavuzu](docs/WRITING.md); nasıl çalıştığını [mimari](docs/ARCHITECTURE.md), [teknik plan](docs/TECHNICAL-DIRECTION.md) ve [bulgu kuralları](docs/FINDINGS.md) belgeleri; kendi sitesinin arama motorları, yapay zekâ asistanları ve bağlantı önizlemeleri için neler yayımladığını da [SEO](docs/SEO.md) belgesi anlatır. Bu belgeler İngilizcedir.

## Proje ne durumda?

| Bölüm | Durumu |
| :--- | :--- |
| Search Console analizi | **Erken önizleme**; çevrimiçi ve bu depoda |
| SearchUnveil Analyst ile sayfa ve site incelemesi | **Erken önizleme**; çevrimiçi ve bu depoda. Adresle inceleme, sunucu sürümünde çalışır |
| Yapay zekâ bahsetmeleri kaydı | **Erken önizleme**; çevrimiçi ve bu depoda |
| Yapay zekâ görünürlüğü kontrolü: yapay zekâ yanıtlarında kaynak olarak gösteriliyor musunuz? | **Hazır ve test edildi, henüz sunulmuyor**. Dört yapay zekâya kendi sunucumuzdan sorar, bu yüzden onlarda hesabınız olması gerekmez; soruları aşağıdaki planlardan ve ücretsiz denemeden düşer; sonuçları yapay zekâya ve soruya göre, bir kontrolden ötekine olan değişimlerle birlikte raporlar ve CSV ile PDF olarak indirmenizi sağlar. Bir kontrol başlamadan önce kaç soru kullanacağını görürsünüz. Gerçek yapay zekâ çağrıları yapılmadan test edildi ([nasıl çalıştığı](docs/AI-VISIBILITY.md)) |
| Yapay zekâ asistanları için SearchUnveil becerisi (skill) | Bu depoda **taslak**: Claude Code gibi bir yapay zekâ asistanının SearchUnveil’in sayfa incelemesini, Search Console analizini ve yapay zekâ görünürlüğü kontrolünü sizin için çalıştırmasını sağlayan bir eklenti ([SKILL.md](apps/skill/skill/SKILL.md)). Yapay zekâ görünürlüğü kontrolünün sunucumuza taşınması planlanıyor |
| Arama motorlarında ve yapay zekâ asistanlarında bulunma | **Hazır**: her dil için, metni HTML’de hazır gelen bir sayfa; yapılandırılmış veri, site haritası ve `llms.txt` ([SEO](docs/SEO.md)) |
| Erişilebilirlik, dil ve güvenlik kontrolleri | **Her değişiklikte otomatik olarak çalışıyor**; elle ve ana dili konuşanlarca yapılacak incelemeler bekliyor |
| Herkese açık sürüm | 2026 Kasım sonu ile Aralık sonu arasında planlanıyor |

Bu yol haritası değişebilir. İlk sürümü 2026 Kasım sonu ile Aralık sonu arasında yayımlamayı planlıyoruz, ancak tarih kesin değil. Prototipin her yayın koşulunu ne ölçüde karşıladığı [mimari belgesinde](docs/ARCHITECTURE.md#release-gates-where-the-prototype-stands) listelenir.

## Planlanan fiyatlar

SearchUnveil için dört aylık plan ve her kişiye 14 günlük ücretsiz deneme planlanıyor. Planlar yalnızca yapay zekâ görünürlüğü kontrolünü sınırlar: sayfa incelemesi ve Search Console analizi hiçbir yapay zekâ hizmeti kullanmaz, her planda sınırsızdır ve hiçbir kotaya sayılmaz. Henüz hiçbir şey satılmıyor; fiyatlar ve kotalar hâlâ değişebilir.

| | Starter | Pro | Agency | Unlimited |
| :--- | :--- | :--- | :--- | :--- |
| Aylık fiyat | 10 $ | 29 $ | 75 $ | 1.149 $ |
| Ayda yapay zekâ görünürlüğü sorusu | 25 | 75 | 200 | Aylık sınır yok |
| Günde en fazla yapay zekâ görünürlüğü sorusu | 10 | 25 | 100 | 100 |
| Her yapay zekânın modelini seçme | Var | Var | Var | Var |
| Takip edilen site | 1 | 3 | 10 | Sınırsız |
| Saklanan geçmiş | 1 ay | 3 ay | 12 ay | 24 ay |
| Haftalık takip | Yok | Yok | Var | Var |
| PDF ve CSV raporları | Yok | Var | Var | Var |

- **Bir soru**, kaç yapay zekâya sorulursa sorulsun bir kez sayılır. OpenAI, Claude, Gemini ve Perplexity’ye sorulan tek bir soru bir sorudur ve her yapay zekâ onu tek bir modelle yanıtlar. Her tekrar ayrı bir soru sayılır: iki kez sorulan 10 soru, 20 soru eder.
- **Günlük sınır:** bir gün, tipik bir kontrole yetecek kadar soru içerir: Starter planında 10, Pro planında 25 (dört yapay zekânın hepsine sorulan tek bir kontrolün alabileceği en fazla soru), Agency ve Unlimited planlarında 100. Böylece aylık sorular en az birkaç güne yayılır; sızan bir lisans anahtarı ya da kontrolden çıkan bir betik onları bir anda tüketemez. Unlimited planında tek sınır budur.
- **Tam kontroller** web’de arama yapar ve kaynakları kontrol eder. **Temel kontroller** web’de arama yapmadan yanıtlar. İkisi de planınızın sorularını kullanır.
- **Modeller:** her planda, her yapay zekânın hangi modelle yanıt vereceğini siz seçersiniz.
- **Ücretsiz deneme**, başlattığınız günden itibaren 14 gün sürer. Deneme boyunca sayfa incelemesi ve Search Console analizi sınırsızdır. Yapay zekâ görünürlüğü kontrolünde bir ücretsiz soru vardır; bu soru her yapay zekâya standart modeliyle sorulur. Deneme sırasında model seçilemez; temel kontroller planlarla birlikte gelir.
- **Kişi başına bir deneme.** Ücretsiz deneme her kişiye ve ödeme yöntemine bir kez verilir; aynı kişinin başka bir hesabına yeniden verilmez.
- **Ek ücret yok.** Kontroller kendi sunucumuzda, yapay zekâ hizmetleri için kendi anahtarlarımızla çalışır. Bu yüzden bir API anahtarına ihtiyacınız olmaz ve soru başına ödeme yapmazsınız.
- **Her kontrolden önce** kaç soru kullanacağını ve kaç sorunuzun kaldığını görürsünüz. Siz onaylamadan hiçbir şey sorulmaz.
- **Hiçbir yapay zekânın yanıtlayamadığı bir soru** sayılmaz.

## Deneyin

**Çevrimiçi.** Erken önizlemeyi [searchunveil-seo.onrender.com](https://searchunveil-seo.onrender.com) adresinde açın. Ardından Search Console bölümünde **Örnek veriyi dene** düğmesini seçin ya da Sayfa incelemesi bölümüne sayfalarınızdan birinin adresini yazın. Önizleme tarayıcınızın dilinde açılır; yedi dilden herhangi birine geçebilirsiniz.

**Bilgisayarınızda.** Her inceleme tarayıcınızda yapılır ve dosyalarınız hiçbir yere yüklenmez. Her boyuttaki dosya açılabilir: arşivler içindekiler listesinden okunur ve yalnızca analizin ihtiyaç duyduğu kısım okunur. [Node.js](https://nodejs.org/) 22.22 ya da daha yeni bir sürüm gerekir.

```sh
npm ci
npm run dev
```

Komutun yazdığı adresi açın, ardından Search Console bölümünde **Örnek veriyi dene** düğmesini seçin. Örnek, example.com için hazırlanmış hayalî verilerdir. Testler ve yayın derlemesi [geliştirme kılavuzunda](docs/DEVELOPMENT.md) anlatılır.

Prototipi tek bir dosya olarak paylaşmak için `npm run build:standalone` komutunu çalıştırın. Bu komut `apps/web/dist-standalone/searchunveil.html` dosyasını yazar; dosya, güncel her tarayıcıda sunucu ya da ağ bağlantısı olmadan açılır.

Sayfaları yalnızca adreslerini yazarak incelemek için sunucu sürümünü çalıştırın. API anahtarı gerekmez:

```sh
npm run serve   # ardından http://127.0.0.1:8787 adresini açın
```

Sunucu, belirttiğiniz sayfayı ve robots.txt dosyasını indirir ve hiçbir şey saklamaz; inceleme ve SearchUnveil Analyst’in planı tarayıcınızda çalışır. Çevrimiçi yayımlamak için Dockerfile çalıştırabilen herhangi bir barındırma hizmeti ya da kendi bilgisayarınızdaki Docker yeterlidir:

```sh
docker build -t searchunveil .
docker run -p 8080:8080 searchunveil   # ardından http://localhost:8080 adresini açın
```

Gerekli ayarlar [geliştirme kılavuzunda](docs/DEVELOPMENT.md#put-it-online) listelenir.

Yapay zekâ asistanları SearchUnveil’in sade bir özetini [`/llms.txt`](https://searchunveil-seo.onrender.com/llms.txt) adresinde okuyabilir. SearchUnveil’i Claude Code gibi bir yapay zekâ asistanının içinde kullanmak için beceri paketini derleyin:

```sh
npm run build:skill   # apps/skill/dist/searchunveil-skill.zip dosyasını yazar
```

ZIP dosyasında `SKILL.md`, başvuru belgesi ve Node.js 20 ya da daha yeni bir sürümde çalışan, kurulum gerektirmeyen tek bir komut satırı dosyası bulunur. İçeriğini [geliştirme kılavuzu](docs/DEVELOPMENT.md#build-the-skill-package) açıklar.

## Gelişmeleri izleyin

Bu depo, SearchUnveil’in geliştirilmesini herkese açık olarak izleyebileceğiniz yerdir.

İlerlemeyi görmek için **[depoyu takip edin](https://github.com/atelanceofficial/searchunveil-seo)** ya da GitHub Issues üzerinden **[bir fikir paylaşın](https://github.com/atelanceofficial/searchunveil-seo/issues/new)**.

Lütfen herkese açık bir kayda (issue) parola, API anahtarı ya da sitenize ait gizli bilgiler yazmayın.

## Erişim ve lisans

SearchUnveil’in henüz **herkese açık bir sürümü yok**. Çevrimiçi önizleme ve bu depodaki kod, geliştirme ve inceleme için hazırlanmış erken bir prototiptir; güvenilerek kullanılacak bir ürün değildir.

Bu depoda şu anda bir yazılım lisansı yok. Deponun herkese açık olması, kodun açık kaynak lisansıyla sunulduğu anlamına **gelmez**. Kullanım ve katkı koşulları, kod daha geniş bir kitleye sunulmadan önce netleştirilecek.

---

<p align="center"><strong>SearchUnveil</strong> · Atelance tarafından geliştiriliyor</p>
<p align="center"><em>Web sitenizin nasıl bulunduğunu görün.</em></p>
