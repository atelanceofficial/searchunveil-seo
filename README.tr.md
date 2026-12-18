<p align="center"><a href="README.md">English</a> · <strong>Türkçe</strong></p>

<img src="assets/searchunveil-overview.jpg" width="100%" alt="SearchUnveil. Tarayıcıda, Claude Code, Cursor ve Codex’te SEO incelemesi, Search Console ve yapay zekâ görünürlüğü.">

<p align="center">
  <strong>Aramada ne değiştiğini görün. Önce hangi sayfayı düzelteceğinizi bilin.</strong><br>
  <a href="#deneyin">Uygulamayı çalıştırın</a> · <a href="#kurulum">Skill’i kurun</a> · <a href="docs/FINDINGS.md">Bulgular nasıl hesaplanıyor?</a>
</p>

**SearchUnveil**, Google Search Console verilerinizi, sayfalarınızı ve yapay zekâ yanıtlarını inceler. Önce hangi sayfaya bakmanız gerektiğini görün. Müşterinizin sorusunu yanıtlayan cümleyi bulun. Düzenlediğiniz sayfayı yayımlamadan önce eski sürümüyle karşılaştırın. Tarayıcıda, Claude Code, Cursor ve Codex’te çalışır.

> **Gösterimler %25 arttı. Tıklamalar neden aynı kaldı?**<br>
> Örneğin 10.000 gösterim ve %4 tıklama oranı **400 tıklama** getirir. Gösterim 12.500’e çıkıp oran %3,2’ye düşünce sonuç yine **400** olur. Eski oran korunsaydı **100 tıklama** daha gelirdi. SearchUnveil, iki değişimin birbirini nasıl dengelediğini ve hangi sorguları inceleyebileceğinizi gösterir.

## Deneyin

[Node.js](https://nodejs.org/) 24.15 ve üzerini veya 22.x serisinde en az 22.22.2 sürümünü kullanın. Depo klasöründe şu komutları çalıştırın.

```sh
npm ci
npm run dev
```

Terminaldeki bağlantıyı açıp **Örnek raporu gör** seçeneğine basın. Kendi verilerinize geçmek için **Kendi dosyalarımı aç** düğmesini kullanın. Yerel analiz cihazınızda çalışır. Hesap veya API anahtarı gerekmez.

**Yapay zekâ görünürlüğü → İki örnek raporu karşılaştır** yoluyla hangi yanıtların değiştiğini görebilirsiniz. Örnek veriler kurgusaldır.

| Başlangıç noktası | Neler görebilirsiniz? |
| --- | --- |
| Search Console ZIP veya CSV dosyası | Gösterimlerin ve tıklama oranının etkisini ayrı ayrı görün. Eğilimi değiştiren günleri ve incelemeye değer sayfaları bulun. |
| Bir sayfa veya sitenizin ZIP dosyası | Dizine eklenmeyi engelleyen kuralları ve eksikleri bulun. Tek sayfada bir soru sorun, ilgili bölümü sayfanın kendi ifadeleriyle okuyun. |
| Bir sayfanın iki HTML sürümü | Yeni çıkan, kaybolan ve devam eden uyarıları karşılaştırın. |
| Asistan yanıtları veya kayıtlı raporlar | Dört asistanda marka adınızı ve sitenize verilen bağlantıları inceleyin. İki raporda aynı sorulara aynı modellerin verdiği yanıtları karşılaştırın. |

## Kurulum

Uygulamada **Skill’i kur** seçeneğiyle ZIP dosyasını indirin ve editörünüze özel adımları izleyin. Depoyu indirip bağımlılıkları kurduysanız aşağıdaki komutu da kullanabilirsiniz.

```sh
npm run skill:install -- --project "../my-site" --agent all
```

`../my-site` yerine mevcut projenizin klasör yolunu yazın. Tek bir araç için `all` yerine `claude`, `cursor` veya `codex` kullanın. Kurulumun nereye yapılacağını önceden görmek için komuta `--dry-run` ekleyin.

| Araç | Yeni bir sohbette deneyin |
| --- | --- |
| Claude Code veya Cursor | `/searchunveil index.html dosyasını incele. En önemli SEO sorununu ve koddaki kanıtını göster.` |
| Codex | `$searchunveil export.zip içindeki tıklama ve gösterimleri karşılaştır. Önce hangi sayfaya bakmalıyım?` |

[ZIP kurulumu ve sorun giderme](docs/AGENT-SETUP.md) · [Skill yönergeleri](apps/skill/skill/SKILL.md)

## Gizlilik ve sınırlar

Yerel incelemeler tarayıcınızda veya terminalde çalışır. Kod asistanınız, rapor metni dahil sohbet bağlamını kendi sağlayıcısına iletebilir. Bir web adresini incelemek istediğinizde sunucu veya komut satırı aracı sayfayı ve robots.txt dosyasını indirir. İnceleme, sayfanın JavaScript kodunu çalıştırmadan sunucunun gönderdiği HTML üzerinden yapılır.

**Sayfaya sorulan sorular** cihazınızda, sayfanın metninde aranır. Tarayıcınızda uyumlu bir model zaten yüklüyse ilgili bölümü seçmesini isteyebilirsiniz. Her durumda sayfadaki özgün metni görürsünüz.

**Yapay zekâ görünürlüğü** bölümünde [örnek raporu](docs/AI-VISIBILITY.md#the-screen) inceleyebilir, yanıtları yapıştırabilir veya kayıtlı raporları cihazınızda açabilirsiniz. Bir bağlantının metinde yer alması, asistanın o kaynağı kullandığını tek başına kanıtlamaz. Canlı sorgular için yapılandırılmış bir sunucu gerekir. Fiyatlar taslaktır ve abonelikler henüz satışa açılmadı.

<details>
<summary><strong>Derleme ve belgeler</strong></summary>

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
