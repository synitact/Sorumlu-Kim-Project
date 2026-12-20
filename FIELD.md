# Sorumlu Kim? • 1.4.0 doğrulama raporu

20 Aralık 2026

## Sonuç

81 ilde 171 farklı il ve yol adı çifti incelendi. Her örnekte harita geometrisinden alınan temsilî nokta için sınır verisindeki il ile uygulamanın en yakın il merkezi aynı çıktı. İl merkezi ağırlıklı seçim bu yöntemi avantajlı kılar. İl sınırları, kırsal alanlar ve harita ekranının tümü için genelleme yapılamaz. İlçeler sınır verisinden okundu. Canlı adres servisiyle 171 ayrı ilçe doğrulaması yapılmadı.

| Uygulamanın tahmini | Kesim sayısı |
|---|---:|
| Yerel belediye (ILCE) | 88 |
| Karayolları (KGM) | 53 |
| Büyükşehir (BUYUKSEHIR) | 30 |
| İl özel idaresi (IL_OZEL) | 0 |

Tablo tahmin dağılımını gösterir. Yetkili kurum isabet oranı hesaplanmadı. Asılbeyli Köy Yolu Sokak örneğinde adın köy içermesi tek başına kırsal yetki kanıtı sayılmadı. Ayrı kırsal sorgu zaman aşımına uğradı. Özel idare senaryosu sentetik testle sınırlı kaldı.

## Kaynak ve yöntem

- [OpenFreeMap](https://openfreemap.org/) © OpenMapTiles, [OpenStreetMap katkıda bulunanlar, ODbL](https://www.openstreetmap.org/copyright). 20261214_190122_pt sürümünden 87 harita karosu, yakınlaştırma 14. CSV içinde doğrudan karo ve harita bağlantıları bulunur. Aynı il ve yol adı tekilleştirildi. Kesim uzunluğu çizgi noktaları arasında küresel mesafe toplamıdır. Karo sınırı ve sadeleştirme sonucu etkiler. Tam yol uzunluğu olarak kullanılmamalıdır.
- [geoBoundaries](https://www.geoboundaries.org/) gbOpen TUR ADM1 ve ADM2 sadeleştirilmiş sınırları, Runfola ve katkıda bulunanlar. Seçili çizginin ortadaki düğümü sınır poligonuyla eşleştirildi. Harita sınıfı minor için residential kullanıldı. Vektör haritası tüm OSM etiketlerini içermez.
- Ayrı bir kontrolde Overpass üzerinden alınan 456 gerçek yol yanıtı yerel olarak yeniden oynatıldı. Uygulama yol kimliğini, adını ve koordinat adedini 456 kayıtta da korudu ve pozitif uzunluk üretti. Bu sonuç canlı servis erişilebilirliğini ölçmez.

## Resmî kaynaklarla karşılaştırma

| Yol | Bulgu |
|---|---|
| Bağdat Caddesi | [Kadıköy faaliyet raporu](https://anlat.kadikoy.bel.tr/FaaliyetRaporu/2021/pdf/2021-faaliyet.pdf#page=187) İBB ile yürütülen onarımı kaydediyor. |
| Atatürk Bulvarı | [Ankara Büyükşehir Belediyesi](https://www.ankara.bel.tr/haberler/buyuksehirden-ataturk-bulvarinda-asfalt-calismasi-10604) belirli kesimlerde asfalt çalışması bildiriyor. |
| Mustafa Kemal Sahil Bulvarı | [İzmir Büyükşehir Belediyesi](https://www.izmir.bel.tr/tr/Haberler/ilk-gecen-baskan-kocaoglu-oldu/33229/156) alt geçit çalışmasını bildiriyor. |
| Kuzey Marmara Otoyolu | [KGM raporu](https://www.kgm.gov.tr/SiteCollectionDocuments/KGMdocuments/MerkezBirimler/Kurumsal/MaliDurum/malidurum.pdf#page=23) sözleşmeli işletmeciyi de gösteriyor. |

Üç belediye kaydı büyükşehir tahminiyle uyumlu. Geçmiş çalışmalar güncel bakım yetkisini kesinleştirmez. [KGM yol ağı](https://www.kgm.gov.tr/Sayfalar/KGM/SiteTr/Kurumsal/YolAgi.aspx) ve ilgili belediyelerin güncel görev listeleri kesim bazında incelenmelidir.

## Uygulama kontrolleri

26 otomatik test, TypeScript kontrolü, üretim derlemesi ve geçici PostgreSQL kontrolleri başarılı. Chrome testinde sabit harita yanıtları kullanıldı. GPS reddi, anonim giriş, uygulama açıkken çevrimdışı kayıt, mükerrer bildirim, ilçe aktarımı, yeniden yükleme, 390 piksel genişlikte form ve PDF indirme doğrulandı. PDF dosya imzası kontrol edildi. Belge görünümü ve gerçek telefon ayrıca incelenmelidir.

Canlı Supabase kurulumu, resmî kuruma gönderim ve üretime dağıtım yapılmadı.
