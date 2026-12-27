<p align="center"><a href="README.md">English</a> · <strong>Türkçe</strong></p>

<img src="assets/searchunveil-overview.jpg" width="100%" alt="SearchUnveil adı ve yanında Dünya’nın uzaydan görünümü.">

**SearchUnveil, web sitenizin Google’da ne durumda olduğunu, yapay zekâ asistanlarının sizden söz edip etmediğini ve önce neyi düzeltmeniz gerektiğini gösterir.**

Açtığınız dosyalar bilgisayarınızda kalır. SearchUnveil için hesap gerekmez, yalnızca GitHub’dan indirirken oturum açmanız gerekir.

## Ne işe yarar?

- **Google’dan gelen ziyaretçim arttı mı, azaldı mı?**<br>
  Google’ın site sahiplerine ücretsiz sunduğu Search Console’dan indirdiğiniz raporu açın. Tıklamalarınızın nasıl değiştiğini ve bunun nedenini görürsünüz: Siteniz daha sık veya seyrek mi göründü, yoksa görenler daha çok veya az mı tıkladı?
- **Hangi aramalarda görünüyorum?**<br>
  **Tüm aramalar** sayfası, rapordaki her aramayı tek grafikte ve tek tabloda gösterir: konumunuz, kaç kez göründüğünüz (gösterim) ve kaç tıklama aldığınız. Konumuna göre az tıklanan aramaları da görürsünüz.
- **Sayfamda bir sorun var mı?**<br>
  Sayfanızın adresini yazın ya da kaydettiğiniz sayfayı veya sitenizin ZIP dosyasını açın. Her sorunu, kanıtını ve ne yapmanız gerektiğini görürsünüz.
- **Yaptığım değişiklik sorunu çözdü mü?**<br>
  Sayfanın eski ve yeni hâlini açın. Hangi sorunların bittiğini, hangilerinin sürdüğünü ve yeni çıkanları görürsünüz.
- **Yapay zekâ asistanları benden söz ediyor mu?**<br>
  ChatGPT, Gemini, Claude veya Perplexity’den aldığınız yanıtları yapıştırın. Hangilerinde adınızın geçtiğini, hangilerinde sitenize bağlantı verildiğini görürsünüz.

## Deneyin

Bilgisayarınızda:

1. GitHub’da oturum açın, [denenmiş sürümler listesine](https://github.com/atelanceofficial/searchunveil-seo/actions/workflows/ci.yml?query=branch%3Amain+is%3Asuccess) gidin ve en üsttekini seçin.
2. **Artifacts** başlığının altından **SearchUnveil** dosyasını indirip ZIP’ten çıkarın.
3. `searchunveil.html` dosyasına çift tıklayın. Tarayıcınızda açılır, internet olmadan da çalışır.
4. **Örnek raporu gör**’ü seçin. Açılan rapordaki sayılar örnektir.

Kendi sayılarınız için [Search Console](https://search.google.com/search-console)’da **Performans** raporunu açın ve tarih aralığını son 3 ay olarak bırakın. **Dışa aktar**’ı seçip CSV’yi indirin. Bilgisayarınıza bir ZIP dosyası iner. Onu çıkarmadan, olduğu gibi SearchUnveil’de açın.

## Asistanınızla kullanın

SearchUnveil, Claude Code, Cursor ve Codex içinde de çalışır. `searchunveil.html` dosyasında **Kolay başlangıç**’ı, ardından asistanınızı seçin ve adımları izleyin.

Sonra sitenizin klasörünü asistanınızda açıp şunu sorun:

> SearchUnveil ile ana sayfamı incele. Önce neyi düzeltmeliyim, neden?

Bunun için bilgisayarınızda [Node.js](https://nodejs.org/en/download) 20.19 veya üzeri kurulu olmalıdır. [Kurulum yardımı](docs/AGENT-SETUP.md) (İngilizce)

## Verileriniz

SearchUnveil dosyalarınızı bilgisayarınızda okur, hiçbir yere yüklemez. Dışarıya şunlar gidebilir:

- **Uygulamaya yazdığınız sayfa adresi.** İnceleme çevrimiçi sürümümüzde açılır ve sayfayı sunucumuz indirir.
- **Canlı yapay zekâ aramasına yazdığınız soru.** Bu, çevrimiçi sürümdeki bir [internet araması](docs/AI-VISIBILITY.md#live-web-search). Soru, arama dili ve IP adresinizle birlikte ABD’deki arama şirketi Exa’ya gider ve yapay zekâ eğitiminde kullanılabilir.
- **Asistanınızın okudukları.** Asistan kullanıyorsanız bunlar, onu sunan şirkete gidebilir.

<details>
<summary><strong>Geliştiriciler için</strong></summary>

Node.js 24.15 ve üzeri ya da 22.22.2’den başlayan bir 22.x sürümü gerekir.

```bash
npm ci                      # kurulum
npm run dev                 # uygulama: http://localhost:5173
npm run check               # metin, biçim, kod, tür ve test denetimleri
npm run build:standalone    # çevrimdışı dosyayı üretir
npm run serve               # web adresi açabilen sürümü çalıştırır
```

Çevrimdışı dosya `apps/web/dist-standalone/searchunveil.html` konumuna yazılır.

SearchUnveil’i asistanınıza komutla eklemek için sitenizin klasörünü ve `claude`, `cursor` ya da `codex` adını yazın:

```bash
npm run skill:install -- --project "../sitem" --agent claude
```

Belgeler İngilizcedir:

- [Geliştirme](docs/DEVELOPMENT.md): çalıştırma, test ve yayımlama
- [Mimari](docs/ARCHITECTURE.md): parçalar birlikte nasıl çalışır
- [Bulgular](docs/FINDINGS.md): her sonucun dayandığı kural
- [Yapay zekâ görünürlüğü](docs/AI-VISIBILITY.md): yanıtlar nasıl okunur
- [Tasarım](docs/DESIGN-PRINCIPLES.md) ve [yazım](docs/WRITING.md): görünüm ve dil
- [Türkiye için yayın listesi](docs/TURKIYE-YAYIN-KONTROLU.md) (Türkçe)

Uygulama Türkçe, İngilizce, Almanca, İspanyolca, Fransızca, Arapça ve Basitleştirilmiş Çince kullanılabilir.

Dünya görseli ve fotoğraflar NASA’dan, Everest ile Ganj Deltası’nın yükseklik verileri Copernicus’tan alındı: [görsellerin kaynakları](apps/web/src/photos/credits.txt).

</details>

## Erişim ve lisans

SearchUnveil’i **Atelance** geliştiriyor. Bu, bir ön sürümdür. Henüz açık kaynak lisansı yok, bu yüzden kodu kullanmadan önce lütfen izin isteyin.

Yanlış veya anlaşılmayan bir şey mi var? Özel verilerinizi ve parolalarınızı eklemeden [sorunu bildirin](https://github.com/atelanceofficial/searchunveil-seo/issues/new).
