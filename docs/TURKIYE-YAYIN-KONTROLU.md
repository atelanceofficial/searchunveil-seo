# SearchUnveil için Türkiye’de yayına hazırlık

**22 Aralık 2026 · Özel önizleme · İşletmeci için kontrol listesi**

Türkiye’de hizmet verileceğini varsaydık. İncelenen sürüm yalnızca sahibine açık. Sitede ödeme, sipariş veya ücretli abonelik başlatma adımı yok. Plan karşılaştırması bir taslak. Bu değerlendirme uygulamanın koduna ve arayüzüne dayanır. Mevzuatın işletmeye uygulanmasını, tarafların rollerini ve sözleşmeleri yayından önce Türkiye’de yetkin bir hukukçuyla doğrulayın.

**Öncelik** — Erişimi genişletmeden önce veri sorumlusunu belirleyin, gerçek başvuru kanalını yayımlayın ve yurt dışındaki hizmetlere dayanan her işlem için dayanağı belgeleyin. Özel erişim kendi başına bir KVKK istisnası sağlamaz.

## 1. Veri akışı ve uygulanan önlemler

| İşlem | Veri nereye gider? | Kontrol |
| --- | --- | --- |
| Sayfa açılışı | Barındırma hizmeti bağlantı için IP adresi, istenen yol, zaman ve tarayıcı bilgilerini işleyebilir. | Uygulama reklam veya ziyaretçi analizi çerezi eklemiyor. Barındırma ve oturum kayıtları ayrıca incelenmeli. |
| Search Console, HTML, ZIP ve yapıştırılan yanıtlar | Analiz sekme belleğinde yapılır. Dosya içeriği uygulama sunucusuna yüklenmez. | Kişi bir çıktıyı kopyalayıp başka bir asistana verirse o hizmetin koşulları geçerlidir. |
| Dil ve marka günlüğü | Seçilen dil ve kaydedilen girdiler bu sitede, bu tarayıcıda kalır. | Ortak cihazda başkaları okuyabilir. **Verileriniz → Yerel verilerimi sil** işlemi kaldırmayı doğrular. Başarısızsa uyarır. |
| Canlı arama | Kişi kendi sorusunu veya örnek soruyu gönderince tarayıcı ABD merkezli Exa’ya bağlanır. Exa soruyu, arama dili talimatını ve IP adresini alır. | Sorgular model eğitiminde kullanılabilir. Bu bilgi aramadan önce gösterilir. Ayrı site ve marka filtreleri cihazda çalışır. |
| Web adresiyle inceleme | Çevrimiçi işlemde adres SearchUnveil sunucusuna, sayfa ve robots.txt istekleri hedef siteye gider. | Bağlantılar geçmişte veya teknik kayıtlarda görünebilir. Yalnızca herkese açık adres kullanın. Alternatif olarak HTML’yi yerel inceleyin. |
| Lisanslı asistan kontrolü | Özellik açıksa sunucu anahtarı doğrular, formu ve kullanımı işler. OpenRouter soruyu ve model seçimini, web aramasında ülkeyi de ilgili sağlayıcıya iletir. | Yeni sunucu kodunda hesaplar yanıt paylaşmaz. Önbellek 24 saatle sınırlıdır. Lisans anahtarını hatırlama ve son 10 raporu saklama ayrı seçimlerdir. |
| Yerel silme | Bu tarayıcı ve siteye ait dil, günlük, raporlar, varsa lisans anahtarı ve eski tema tercihi temizlenir. | İndirilen dosyalar, diğer cihazlar, açık sekmelerdeki içerik ve sağlayıcı kayıtları ayrıca yönetilir. |

Çevrimiçi isteklerden önce tarayıcı, yaygın e-posta, telefon, kimlik numarası ve erişim anahtarı biçimlerini kontrol eder. Bu sınırlı kontrol bazı bilgileri kaçırabilir veya benzer biçimdeki bir değeri durdurabilir. Kişisel veri, gizli bağlantı ve yetkisiz içerik kullanmayın. Sunucuya ilişkin önlemleri ilgili sunucu sürümünde ayrıca devreye alın ve doğrulayın.

## 2. Erişimi genişletmeden önce

### İşletmeci ve başvuru kanalı

- [ ] Veri işlemenin amaç ve araçlarını kimin belirlediğini doğrulayın. Geliştirici adı Atelance, tek başına yasal unvanı veya veri sorumlusunu ispatlamaz.
- [ ] Gerçek kişi adı veya tam ticari unvan, varsa temsilci, bildirim adresi ve gerçekten izlenen başvuru kanallarını belirleyin. Başvuruları herkese açık GitHub kayıtlarında toplamayın.
- [ ] Ticari veya ekonomik amaçlı içerik sağlayıcı kapsamındaysanız ana sayfadan doğrudan erişilen **İletişim** alanında mevzuatın istediği kimlik, sorumlu kişiler, vergi veya ticaret sicili, yerleşim veya merkez, elektronik adres, telefon ve gerekiyorsa denetim mercii bilgilerini yayımlayın. Ana sayfadaki yer sağlayıcı bilgilerini de doğrulayın. [5651 kapsamındaki yönetmelik, m. 5](https://resmigazete.gov.tr/eskiler/2007/11/20071130-6.htm)
- [ ] Doğrulanmış iletişim ve aydınlatma sayfasının herkese açık HTTPS adresini yayına bağlayın. Ana sayfa ve **Verileriniz** bağlantılarını oturum açmadan sınayın. Yeni sürüm bu bağlantıyı destekliyor. Bilgiler doğrulanana kadar önizleme eksikliği açıkça belirtir.

### Her işlem için ayrı değerlendirme

- [ ] KVKK m. 4–6 ve 10 kapsamında her amaç için veri kategorisini, toplama yöntemini, uygulanabilir işleme şartını, alıcıları ve aktarım amacını yazın. Veri sorumlusunun ve varsa temsilcisinin kimliğini, m. 11 haklarını ve kullanılabilir başvuru yolunu bildirin. Örneğin güvenlik kaydı ile model eğitimi farklı amaçlardır. Gerçek faaliyeti incelemeden tek bir hukuki sebep atamayın.
- [ ] Bilgiyi veri elde edilirken erişilebilir sunun. Gerekliyse açık rızayı ayrıca, özgür iradeyle, belirli bir amaç için alın. İsteğe bağlı seçenekleri kapalı başlatın. Rızanın geri alınmasını kolaylaştırın. Arama düğmesine basılmasını açık rıza olarak kaydetmeyin. Metnin sürümünü ve nasıl gösterildiğini belgeleyin.
- [ ] Oturum, barındırma çerezleri ve tarayıcı depolamasının gerçek listesini, amaçlarını ve sürelerini kontrol edin. İleride rıza gerektiren izleme eklenirse tercihten önce çalıştırmayın. Reddetme ve değiştirme seçeneklerini erişilebilir tutun.
- [ ] Barındırma, Exa, varsa Render, OpenRouter ve alt sağlayıcılar için kuruluş, ülke, rol, amaç, saklama, yeniden kullanım ve sonraki aktarımları belgeleyin. Düzenli bir yurt dışı aktarımında KVKK m. 9 kapsamındaki yeterlilik kararı veya uygun güvence koşullarını doğrulayın. Arızi istisnaları sürekli akışa dayanak yapmayın. Standart sözleşme seçildiyse imzadan itibaren beş iş günü içinde Kuruma bildirim yükümlülüğünü yerine getirin. Dayanağı kurulamayan akışı kullanıma açmayın.
- [ ] Sorumlulukları ve güvenlik önlemlerini sözleşmelerde belirleyin. Exa’nın sorgu kullanımı ve ticari kullanım şartlarını, alıntı gösterimini ve varsa yeniden satış iznini inceleyin. Ücretsiz bağlantı tek başına ticari lisans sağlamaz. Görsel, yazı tipi ve marka kaynaklarını koruyun.

[KVKK ve haklar](https://www.kvkk.gov.tr/Icerik/2036/Ilgili-Kisinin-Haklari) · [Aydınlatma Tebliği](https://www.kvkk.gov.tr/Icerik/4132/aydinlatma-yukumlulugunun-yerine-getirilmesinde-uyulacak-usul-ve-esaslar-hakkinda-teblig) · [2026/347 sayılı ilke kararı](https://www.kvkk.gov.tr/Icerik/8710/veri-sorumlulari-tarafindan-acik-riza-ve-aydinlatma-metinlerinin-ayri-ayri-duzenlenmesi-gerektigi-hakkinda-kisisel-verileri-koruma-kurulunun-18-02-2026-tarihli-ve-2026-347-sayili-ilke-kararina-iliskin-kamuoyu-duyurusu) · [Yurt dışı aktarım rehberi](https://www.kvkk.gov.tr/Icerik/8143/Kisisel-Verilerin-Yurt-Disina-Aktarilmasi-Rehberi) · [Çerez rehberi](https://www.kvkk.gov.tr/SharedFolderServer/CMSFiles/fb193dbb-b159-4221-8a7b-3addc083d33f.pdf)

[Exa gizlilik politikası](https://exa.ai/privacy-policy) · [Exa koşulları](https://exa.ai/terms) · [OpenAI gizlilik politikası](https://openai.com/policies/privacy-policy/) · [OpenRouter gizlilik politikası](https://openrouter.ai/privacy)

## 3. İşletme sırasında

- [ ] **Başvurular.** Yetkili kişiyi ve güvenli kanalı belirleyin. Kimliği ölçülü doğrulayın. Talepleri en kısa sürede ve en geç 30 günde gerekçeli yanıtlayın. Koşulları oluştuğunda düzeltme ve silme işlemlerini alıcılara da bildirin. Kurula şikâyet süresi kural olarak yanıtın öğrenilmesinden itibaren 30 gün ve her durumda başvurudan itibaren 60 gündür. [Başvuru Tebliği](https://www.kvkk.gov.tr/Icerik/4109/Veri-Sorumlusuna-Basvuru-Usul-ve-Esaslari-Hakkinda-Teblig-Resmi-Gazetede-yayinlanmistir) · [Şikâyet ve süreler](https://www.kvkk.gov.tr/Icerik/2063/Sikayet-Hakki)
- [ ] **Saklama ve imha.** Teknik kayıtlar, hesaplar, kota, destek, önbellek ve yedekler için saklama gerekçesi ve bitişi belirleyin. İşleme şartları tamamen ortadan kalktığında ilgili imha usulünü uygulayın. Politika hazırlamakla yükümlü olanlarda periyodik imha aralığı en fazla altı aydır. Bu yükümlülüğü olmayanlarda resen imha süresi yükümlülüğün doğmasını izleyen üç aydır. İşlem kayıtlarını diğer yükümlülükler saklı kalmak üzere en az üç yıl tutun. [İmha yönetmeliği](https://www.kvkk.gov.tr/Icerik/5441/KISISEL-VERILERIN-SILINMESI-YOK-EDILMESI-VEYA-ANONIM-HALE-GETIRILMESI-HAKKINDA-YONETMELIK)
- [ ] **Güvenlik.** Yetkileri sınırlayın. Günlüklerden soru, lisans ve özel bağlantıları çıkarın. Veri ihlalinden haberdar olunduğunda müdahale ekibini devreye alın. Bildirime tabi ihlali Kurula gecikmeksizin ve en geç 72 saatte bildirin. Etkilenen kişilere belirlendikten sonra makul olan en kısa sürede haber verin. [Kurulun 2019/10 sayılı kararı](https://www.kvkk.gov.tr/Icerik/5362/Veri-Ihlali-Bildirimi)
- [ ] **VERBİS.** Faaliyet, yerleşiklik, ana faaliyet konusu, çalışan sayısı, bilanço ve defter tutma esasına göre kayıt ve istisna durumunu inceleyin. Kayıt gerekiyorsa süresinde tamamlayın. Sicil istisnası diğer KVKK görevlerini kaldırmaz. [Kurulun uygulama açıklaması](https://www.kvkk.gov.tr/Icerik/8577/kisisel-verileri-koruma-kurulunun-04-09-2025-tarihli-ve-2025-1572-sayili-kararinin-uygulama-esaslarina-iliskin-kamuoyu-duyurusu)

## 4. Satış, abonelik veya tanıtım başlarsa

- [ ] Sözleşme veya siparişe imkân veren bir sisteme geçmeden önce 6563 kapsamını ve [ETBİS kaydını](https://ticaret.gov.tr/ic-ticaret/sikca-sorulan-sorular/elektronik-ticaret) kontrol edin. Kapsama giren kaydı faaliyetten önce yapın. Mevcut fiyat örneklerini ödeme ve deneme başlatan bir teklif gibi sunmayın.
- [ ] Tüketiciye satışta sağlayıcı bilgilerini, kapsamı, vergiler dahil toplam ücreti, dönemi, denemenin bitişini, ödeme yükümlülüğünü, yenilemeyi, feshi, caymayı, iade ve uyuşmazlık yollarını siparişten önce gösterin. Sözleşme ve ön bilgilendirmeyi kalıcı veri saklayıcısıyla iletin. Dijital hizmetlerde cayma istisnasının somut şartlarını ayrıca inceleyin. Fatura ve vergi akışını mali müşavirle doğrulayın. [Mesafeli sözleşmeler](https://tuketici.ticaret.gov.tr/yayinlar/tuketici-bilgi-rehberi/mesafeli-sozlesmeler-hakkinda-bilgilendirme) · [Abonelikler](https://tuketici.ticaret.gov.tr/yayinlar/tuketici-bilgi-rehberi/abonelik-sozlesmeleri-hakkinda-bilgilendirme)
- [ ] Ticari ileti gönderilecekse alıcı ve ileti türüne göre ön onay, istisna, İYS ve ret süreçlerini kurun. [Ticaret Bakanlığı](https://ticaret.gov.tr/ic-ticaret/ticari-elektronik-iletiler/genel-bilgiler)
- [ ] 2025/10 sayılı Genelge kapsamındaki e-ticaret hizmet sağlayıcıları için yayım tarihinden itibaren iki yıllık süreyi kontrol edin. 21 Haziran 2025’te yayımlanan genelge, A seviyesi kontrol listesi ve WCAG 2.2 çerçevesini belirtir. Klavye, ekran okuyucu, yakınlaştırma, hareket azaltma, hata mesajları ve renk karşıtlığını gerçek kullanıcılarla da sınayın. [Genelge](https://www.aile.gov.tr/media/219872/web_siteleri_ve_mobil_uygulamalarin_erisilebilirligi_hakkinda_genelge.pdf)

Yeni ülke, ödeme yöntemi, izleyici veya yapay zekâ sağlayıcısı eklendiğinde değerlendirmeyi yenileyin. AB veya başka bir pazarı hedefliyorsanız o ülkenin veri koruma, tüketici ve yapay zekâ kurallarını ayrıca inceleyin.
