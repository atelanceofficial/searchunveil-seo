<p align="center"><a href="README.md">English</a> · <strong>Türkçe</strong></p>

<img src="assets/searchunveil-overview.jpg" width="100%" alt="SearchUnveil. Tarayıcıda, Claude Code, Cursor ve Codex’te SEO incelemesi, Search Console ve yapay zekâ görünürlüğü.">

<p align="center">
  <strong>Aramada ne değiştiğini görün. Önce hangi sayfayı düzelteceğinizi bilin.</strong><br>
  <a href="#deneyin">Kod yazmadan deneyin</a> · <a href="#kurulum">Asistanınıza ekleyin</a> · <a href="docs/FINDINGS.md">Bulgular nasıl hesaplanıyor?</a>
</p>

**SearchUnveil**, Google Search Console verilerinizi, sayfalarınızı ve yapay zekâ yanıtlarını inceler. Önce hangi sayfaya bakmanız gerektiğini görün. Müşterinizin sorusunu yanıtlayan cümleyi bulun. Düzenlediğiniz sayfayı yayımlamadan önce eski sürümüyle karşılaştırın. Tarayıcıda, Claude Code, Cursor ve Codex’te çalışır.

> **Gösterimler %25 arttı. Tıklamalar neden aynı kaldı?**<br>
> Örneğin 10.000 gösterim ve %4 tıklama oranı **400 tıklama** getirir. Gösterim 12.500’e çıkıp oran %3,2’ye düşünce sonuç yine **400** olur. Eski oran korunsaydı **100 tıklama** daha gelirdi. SearchUnveil, iki değişimin birbirini nasıl dengelediğini ve hangi sorguları inceleyebileceğinizi gösterir.

## Deneyin

**Tarayıcıda kurulum, hesap veya anahtar gerekmez.** SearchUnveil’i açın ve **Kolay başlangıç → Tarayıcı** yolunu izleyin.

- **Canlı yapay zekâ araması** ile soru sorun veya örnek soruyu tek dokunuşla arayın. [Exa](docs/AI-VISIBILITY.md#live-web-search) web’de arama yapar. Yanıtın kaynağını açabilir, sonuçlarda sitenizin ve markanızın geçip geçmediğini kontrol edebilirsiniz. API anahtarı gerekmez.
- **Yanıt analizini dene** ile dört temsili yanıtta marka adını ve site bağlantılarını karşılaştırın. Bir bağlantıyı kaldırıp sayıların nasıl değiştiğine bakın.
- **Kendi yanıtlarımı incele** ile sitenizin adresini girip bir veya daha fazla asistanın yanıtını yapıştırın. Yanıtınız yoksa bir müşteri sorusu kopyalayıp seçtiğiniz asistana kendiniz gönderebilirsiniz.
- **Örnek raporu gör** ile dosya seçmeden Search Console raporunu inceleyin.

**Çevrimdışı kullanmak için** size verilen `SearchUnveil.html` dosyasını bilgisayarınızda açın. GitHub’dan indirmek için oturum açın, [CI kontrollerinde](https://github.com/atelanceofficial/searchunveil-seo/actions/workflows/ci.yml) Atelance’ın başarılı bir derlemesini seçin ve **Artifacts → SearchUnveil** paketini indirin. ZIP’i çıkarıp içindeki HTML dosyasına çift tıklayın.

| Başlangıç noktası | Neler görebilirsiniz? |
| --- | --- |
| Search Console ZIP veya CSV dosyası | Gösterimlerin ve tıklama oranının etkisini ayrı ayrı görün. Eğilimi değiştiren günleri ve incelemeye değer sayfaları bulun. |
| Bir sayfa veya sitenizin ZIP dosyası | Dizine eklenmeyi engelleyen kuralları ve eksikleri bulun. Tek sayfada bir soru sorun, ilgili bölümü sayfanın kendi ifadeleriyle okuyun. |
| Bir sayfanın iki HTML sürümü | Yeni çıkan, kaybolan ve devam eden uyarıları karşılaştırın. |
| Asistan yanıtları veya kayıtlı raporlar | Dört asistanda marka adınızı ve sitenize verilen bağlantıları inceleyin. İki raporda aynı sorulara aynı modellerin verdiği yanıtları karşılaştırın. |

## Kurulum

**Claude Code, Cursor veya Codex’e eklemek isterseniz**

1. Bilgisayarınızda **Kolay başlangıç** bölümünden asistanınızı seçin.
2. **Proje klasörünü seç** ile üzerinde çalıştığınız klasörü açın. Adını kontrol edip **Projeye ekle** düğmesine basın. SearchUnveil dosyaları doğrular ve mevcut kurulumunuzun üzerine yazmaz.
3. Asistanınızda aynı projeyi açın. Yeni bir sohbette şunu yazın.

> SearchUnveil ile ana sayfamı incele. Önce neyi düzeltmem gerektiğini ve nedenini göster.

**“Proje klasörünü seç” düğmesi görünmüyorsa** asistanınızın ZIP dosyasını bilgisayarınıza indirin.

1. ZIP dosyasını açın ve içindeki klasörü kopyalayın. Claude Code için `.claude`, Cursor için `.cursor`, Codex için `.agents` klasörünü göreceksiniz.
2. Sitenizin dosyalarını tuttuğunuz klasörü açın. Boş bir yere sağ tıklayıp **Yapıştır**’ı seçin. Örneğin sitenizin klasörü **Sitem** ise Claude Code kurulunca **Sitem → .claude** yolunu görürsünüz.

Bir dosya veya klasörü değiştirmeniz istenirse **İptal**’i seçin. Klasörü göremiyorsanız **Kolay başlangıç** ekranında **Klasörü bulamıyor musunuz?** bölümünü açın.

Asistanın incelemeyi çalıştırabilmesi için bilgisayarda [Node.js 20.19 veya üzeri](https://nodejs.org/en/download) gerekir. Tarayıcıdaki analizler için bu adımı atlayın.

[Kurulum yardımı](docs/AGENT-SETUP.md) · [Skill yönergeleri](apps/skill/skill/SKILL.md)

## Gizlilik ve sınırlar

Yerel incelemeler tarayıcınızda veya terminalde çalışır. Kod asistanınız, rapor metni dahil sohbet bağlamını kendi sağlayıcısına iletebilir. Bir web adresini incelemek istediğinizde sunucu veya komut satırı aracı sayfayı ve robots.txt dosyasını indirir. İnceleme, sayfanın JavaScript kodunu çalıştırmadan sunucunun gönderdiği HTML üzerinden yapılır.

**Sayfaya sorulan sorular** cihazınızda, sayfanın metninde aranır. Tarayıcınızda uyumlu bir model zaten yüklüyse ilgili bölümü seçmesini isteyebilirsiniz. Her durumda sayfadaki özgün metni görürsünüz.

**Canlı aramayı** siz başlatırsınız. ABD merkezli Exa sorunuzu, arama dilini ve IP adresinizi alır. [Exa’nın politikasına](https://exa.ai/privacy-policy) göre sorgular model eğitiminde kullanılabilir. Kişisel veya gizli bilgi girmeyin. Site adresi ve marka adı için ayrı alanlara yazdıklarınız cihazınızda kalır. Exa ücretsiz aramalara sınır uygular. Çevrimdışı HTML dosyası arama göndermez.

**Yapay zekâ görünürlüğü** bölümünde [örnek raporu](docs/AI-VISIBILITY.md#the-screen) inceleyebilir, yanıtları yapıştırabilir veya kayıtlı raporları cihazınızda açabilirsiniz. Bir bağlantının metinde yer alması, asistanın o kaynağı kullandığını tek başına kanıtlamaz. ChatGPT, Claude, Gemini ve Perplexity’ye ayrı ayrı soru göndermek için sunucu bağlantılarının yapılandırılması gerekir. Fiyatlar taslaktır ve abonelikler henüz satışa açılmadı.

**Verileriniz** bölümünden bu tarayıcıdaki kayıtları silebilirsiniz. Sunucu sürümü, lisans anahtarınızı ve raporlarınızı yalnızca siz isterseniz tarayıcıya kaydeder. [Türkiye için yayına hazırlık listesi](docs/TURKIYE-YAYIN-KONTROLU.md)

<details>
<summary><strong>Geliştiriciler için derleme ve belgeler</strong></summary>

Kaynak koddan çalıştırmak için Node.js 24.15 ve üzerini veya 22.x serisinde en az 22.22.2 sürümünü kullanın. Depo klasöründe `npm ci` ve ardından `npm run dev` komutlarını çalıştırın.

| Komut | Çıktı |
| --- | --- |
| `npm run build:standalone` | Skill ZIP’ini de içeren çevrimdışı `apps/web/dist-standalone/searchunveil.html` dosyası |
| `npm run serve` | Adresle sayfa incelemesi için http://127.0.0.1:8787 üzerinde çalışan yerel sunucu |
| `npm run build:skill` | Node.js 20.19 ve üzeri için `apps/skill/dist/searchunveil-skill.zip` |
| `npm run check` | Kaynak kodu, biçimlendirme, tür ve test kapsamı kontrolleri |

Arayüz ve raporlar Türkçe, İngilizce, Almanca, İspanyolca, Fransızca, Arapça ve Basitleştirilmiş Çinceyi destekler.

[Geliştirme](docs/DEVELOPMENT.md) · [Mimari](docs/ARCHITECTURE.md) · [Tasarım](docs/DESIGN-PRINCIPLES.md) · [Arama ve paylaşım](docs/SEO.md)

Dünya görselinde [NASA Dünya Gözlemevi görüntüleri ve three.js bulut haritası](apps/web/src/art/earth/credits.txt) kullanıldı.

</details>

## Erişim ve lisans

SearchUnveil, **Atelance** tarafından geliştirilen bir önizleme sürümüdür. Henüz açık kaynak lisansı verilmemiştir. Özel verilerinizi veya anahtarlarınızı paylaşmadan [sorun bildirebilirsiniz](https://github.com/atelanceofficial/searchunveil-seo/issues/new).
