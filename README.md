# Sorumlu Kim? 1.6.0

## Yerel kullanım

Bun ile `bun install --frozen-lockfile` ve `bun run dev` çalıştırın. Tarayıcıdan localhost adresini açın. Yol araması için internet bağlantısı gerekir. Haritadan bir yol seçin. Şikayetler sekmesinden bildirim veya yol ayrıntılarından kurum düzeltmesi oluşturun. İki form da varsayılan olarak anonimdir. Metne kişisel bilgi eklemeyin.

Hesap gerekmez. Cihazdaki veriler ve oylar diğer tarayıcılarla eşitlenmez. Tarayıcı verilerini temizlemek yerel kopyayı siler. Yol ve kurum sınıflandırması tahminidir. Harita sağlayıcıları arama ve konum bilgilerini işleyebilir. Dilekçe ayrı bir yerel belge hazırlama aracıdır. Uygulama resmî başvuru yapmaz.

## Doğrulama

- `bun run lint`, `bun test` ve `bun run build`.
- Genişletilmiş testler için Node 22, Chrome ve geliştirme ortamında playwright-core@1.56.1 ile @electric-sql/pglite@0.3.14 gerekir. Test bağımlılıklarını ayrı üst klasöre kurabilirsiniz.
- Derlemeden sonra `node check-browser.mjs` geçici Chrome profili kullanır. Harita ve arama yanıtları sabittir. Gerçek servise istek göndermez.
- `node check-db.mjs` SQL dosyasını bellek içindeki PostgreSQL ortamında çalıştırır. Supabase hesabı gerekmez.

## İsteğe bağlı merkezi gelen kutusu

Bu sürümde canlı veritabanı yapılandırılmadı. Bağlantı kapalıyken yalnızca yerel kayıt alınır. `intake.sql` yeni bir Supabase projesinde tek seferlik kurulum içindir. Ön yüz yalnızca VITE_SUPABASE_URL ve VITE_SUPABASE_PUBLISHABLE_KEY derleme değişkenlerini kullanır. Yönetici anahtarı kullanmayın.

Merkezi gönderim ayrı onay gerektirir. Alındı numarası aynı kaydın yeniden gönderilmesini tekilleştirir. Farklı cihazlardan gelen aynı içerik birleştirilmez. İsim alanı, belge bağlantısı, koordinatlar, oylar ve dilekçe bilgileri aktarılmaz. Serbest metin ve yol kimliği aktarılır. Ortak yayın akışı yoktur. Canlı kullanımdan önce istek sınırları, moderasyon, saklama süresi, iletişim kanalı ve silme süreci belirlenmelidir.

[81 ilde yol kontrolü ve sınırlamalar](FIELD.md)

## Ortak kayıt testi

Node 22, Chrome, Edge ve yukarıdaki test bağımlılıklarıyla `node check-local.mjs` çalıştırın. Test ayrı bir geçici derleme, yalnızca 127.0.0.1 üzerinden erişilen bir HTTP hizmeti ve bellek içi PostgreSQL kullanır. Her tarayıcıda bir deneme kaydı oluşturur. İlk yazmadan sonra 503 yanıtı döndürür ve tekrar denemenin kopya oluşturmadığını doğrular. Test sonunda hizmet kapanır. Bu test canlı Supabase veya PostgREST erişimini doğrulamaz.

## Yetki kaynakları

Yol kartı il ve güzergâh numarası veya il, ilçe ve yol adına göre kaynak gösterir. KGM eşleşmesi yol ağını gösterir. Sözleşmeli işletme, görev devri ve şehir geçişlerinde ilgili kesimin güncel sorumlusu ayrıca kontrol edilmelidir. [Kontrol sonuçları](FIELD.md).
