<p align="center"><a href="README.md">English</a> · <strong>Türkçe</strong></p>

<img src="assets/searchunveil-overview.jpg" width="100%" alt="SearchUnveil. Tarayıcıda, Claude Code, Cursor ve Codex’te SEO incelemesi, Search Console ve yapay zekâ görünürlüğü.">

<p align="center">
  <strong>Aramada ne değiştiğini görün. Önce hangi sayfayı düzelteceğinizi bilin.</strong><br>
  <a href="#deneyin">Uygulamayı çalıştırın</a> · <a href="#kurulum">Skill’i kurun</a> · <a href="docs/FINDINGS.md">Bulgular nasıl hesaplanıyor?</a>
</p>

**SearchUnveil**, Google Search Console verilerinizi ve sayfalarınızın HTML kodunu inceler. Hangi sorunu önce çözmeniz gerektiğini, önerinin dayandığı sayı veya kodla birlikte gösterir. Yapay zekâ yanıtlarında markanızın nerede geçtiğini ve hangi sayfalarınızın kaynak gösterildiğini de kaydedebilirsiniz.

> **Örnek rapordan**<br>
> Gösterimler **%26 arttı**, tıklamalar **%0,8 azaldı**. Ek gösterimler hangi aramalardan geldi? Bu aramalarda görünen sayfaların başlıklarını kontrol edin. Başlıklar, insanların aradığı şeyi doğru anlatıyor mu?
>
> Bu örnekte example.com için üretilen temsili veriler kullanıldı. Kendi dosyalarınız cihazınızda kalır.

## Deneyin

[Node.js](https://nodejs.org/) 24.15 ve üzerini veya 22.x serisinde en az 22.22.2 sürümünü kullanın. Depo klasöründe şu komutları çalıştırın.

```sh
npm ci
npm run dev
```

Terminaldeki bağlantıyı açıp **Örnek raporu gör** seçeneğine basın. Yerel analiz için hesap veya API anahtarı gerekmez.

| Başlangıç noktası | Neler görebilirsiniz? |
| --- | --- |
| Search Console ZIP veya CSV dosyası | Veri yeterliyse iki ayrı 28 günlük dönemin tıklamalarını, gösterimlerini, tıklama oranlarını ve ortalama konumlarını karşılaştırın. |
| Bir sayfa veya sitenizin ZIP dosyası | Dizine eklenmeyi engelleyen kuralları, belirsiz başlıkları ve eksik görsel açıklamalarını öncelik sırasıyla inceleyin. |
| Gördüğünüz yapay zekâ yanıtları | Marka adınızı ve bağlantılarınızı içeren yanıtları kaydedin. Asistana, aya ve sayfaya göre inceleyin. |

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

**Yapay zekâ görünürlüğü**, OpenAI, Claude, Gemini ve Perplexity yanıtlarını karşılaştıran ayrı bir sunucu özelliğidir. Paket hesaplayıcısı taslak fiyatları kullanır. Abonelikler henüz satışa açılmadı. Sonuçlar yalnızca incelenen yanıtları kapsar. [Teknik ayrıntılar](docs/AI-VISIBILITY.md)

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
