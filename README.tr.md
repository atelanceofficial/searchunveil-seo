[English](README.md) · **Türkçe**

# SearchUnveil

Web sitenizin Google aramalarında ve yapay zekâ asistanlarının yanıtlarında nasıl bulunduğunu sade bir dille gösterir.

*Geliştirme aşamasında, bir Atelance projesi. Erken önizlemeyi [searchunveil-seo.onrender.com](https://searchunveil-seo.onrender.com) adresinde deneyebilirsiniz.*

<picture>
  <source media="(max-width: 720px) and (prefers-reduced-motion: reduce)" srcset="assets/searchunveil-cover-mobile-still.png">
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/searchunveil-cover-still.png">
  <source media="(max-width: 720px)" srcset="assets/searchunveil-cover-mobile.png">
  <img src="assets/searchunveil-cover.png" width="100%" alt="Koyu zeminde altın renkli SearchUnveil yazısı. Her harfin içinde ince, kıvrımlı çizgiler var.">
</picture>

[Kapağın sabit hâlini görün](assets/searchunveil-cover-still.png)

## SearchUnveil ne yapar?

- **Google arama verilerinizi anlayın.** Google Search Console, sitenizin Google aramalarında nasıl göründüğünü gösteren ücretsiz bir Google aracıdır. Oradan indirdiğiniz ZIP ya da CSV dosyasını SearchUnveil’de açın. Sitenizin son dört haftada Google’da kaç kez göründüğünü ve kaç tıklama aldığını önceki dört haftayla karşılaştırarak görün; değişimin olası nedenlerini ve hangi aramaların ve sayfaların daha çok tıklama getirebileceğini öğrenin.
- **Bir sayfayı inceleyin.** Sayfanın adresini yazın, kodunu yapıştırın ya da sitenizin tamamını ZIP dosyası olarak açın. Sayfayı aramada bulmayı ya da kullanmayı zorlaştıran şeyleri görün: Google sonuçlarında görünen başlık ve açıklamadan sayfadaki başlıklara, görsel açıklamalarına ve bağlantı adlarına kadar, her biri kanıtıyla ve nasıl düzelteceğinizle birlikte. Ardından neyi önce düzeltmeniz gerektiği sıralanır ve daha açık başlık ve açıklama önerileri sunulur.
- **Yapay zekâ asistanları sizi anıyor mu, görün** *(planlarla birlikte açılacak)*. Müşterilerinizin bir yapay zekâ asistanına sorabileceği soruları yazın; örneğin “yeni başlayanlar için en iyi koşu ayakkabısı”. SearchUnveil bu soruları OpenAI, Google Gemini, Anthropic Claude ve Perplexity’ye sorar ve yanıtların ne kadarında markanızın adının geçtiğini ya da sitenize bağlantı verildiğini rakiplerinizle yan yana gösterir. Sonuçlar yaklaşıktır: yanıtlar günden güne ve kişiden kişiye değişir.
- **Yapay zekâ yanıtlarında sitenizin anıldığı yerleri kaydedin.** ChatGPT, Gemini ya da Perplexity gibi bir asistanın bir yanıtta sitenizden bahsettiğini ya da sitenize bağlantı verdiğini gördüğünüzde bunu buraya not edin: hangi asistan olduğu, tarih, ne sorulduğu ve sitenizin hangi sayfasına bağlantı verdiği. İsterseniz yanıtın bağlantısını ve kendi notunuzu da ekleyin. SearchUnveil kayıtlarınızı asistana, aya ve sayfaya göre özetler; kayıtlar yalnızca tarayıcınızda saklanır ve indirilebilir.

Dosyalarınız cihazınızdan çıkmaz: Search Console dosyaları, yapıştırdığınız kodlar ve HTML dosyaları tarayıcınızda okunur. Bir sayfayı adresiyle incelediğinizde SearchUnveil’in sunucusu o herkese açık sayfayı sizin için indirir ve hiçbir şey saklamaz. Çerez, analiz ya da izleme aracı yoktur.

### Örnek

Örnek Search Console verisini açtığınızda ilk bulgu şöyle der:

> **Sayfalarınız aramada daha sık göründü, ancak tıklamalar yaklaşık aynı kaldı.**

Yanında dayandığı sayılar, olası nedenleri ve sırada neye bakmanız gerektiği yer alır. Örnek veriler, example.com adlı hayalî bir siteye aittir.

## Planlanan fiyatlar

SearchUnveil’i herkes 14 gün ücretsiz deneyebilecek; deneme her kişiye bir kez verilecek. Ardından dört aylık plan planlanıyor: Starter ayda 10, Pro 29, Agency 75 ve Unlimited 1.149 ABD doları. Planlar, yapay zekâ görünürlüğü kontrolünde ayda kaç soru sorabileceğinizi ve kaç siteyi takip edebileceğinizi belirler. Sayfa incelemesi ve Search Console analizi hiçbir kotaya sayılmaz. Yapay zekâ hizmetlerinin anahtarlarını SearchUnveil sağlar, bu yüzden soru başına ek ücret yoktur. Henüz hiçbir şey satılmıyor ve fiyatlar değişebilir.

## Proje hakkında

Herkese açık ilk sürüm 2026 Kasım sonu ile Aralık sonu arasında planlanıyor; tarih kesin değil. Arayüz ve bütün açıklamalar yedi dilde: Türkçe, İngilizce, Almanca, İspanyolca, Fransızca, Arapça ve Basitleştirilmiş Çince. Ayrıntılar için İngilizce hazırlanan [teknik planı](docs/TECHNICAL-DIRECTION.md) ve [tasarım ilkelerini](docs/DESIGN-PRINCIPLES.md) okuyabilirsiniz.

Bir sorunuz ya da öneriniz mi var? [GitHub’da paylaşın](https://github.com/atelanceofficial/searchunveil-seo/issues).

Bu deponun henüz bir yazılım lisansı yok. Atelance, kodu daha geniş bir kitleye sunmadan önce kullanım ve katkı koşullarını paylaşmayı planlıyor.
