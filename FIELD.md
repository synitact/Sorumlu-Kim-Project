# 1.6.0 • Kaynak incelemesi

81 ilde 171 örnek yeniden işlendi. 65 satırda uygulamadaki kaynak bağlantısı kontrol edildi. 63 satırda yol adı veya çalışma için aday belge bulundu. 43 satırda uygun belge bulunamadı. Güncel bakım görevini belirlemek için kesim ve protokol teyidi gerekir.

- [2025 devlet yolu tabloları](https://www.kgm.gov.tr/SiteCollectionDocuments/KGMdocuments/Istatistikler/TrafikveUlasimBilgileri/25TrafikUlasimBilgileri.pdf) ve [2023 il yolu tabloları](https://www.kgm.gov.tr/SiteCollectionDocuments/KGMdocuments/Istatistikler/TrafikveUlasimBilgileri/23IlYollariTrafikUlasimBilgileri.pdf) il ve kontrol kesim koduyla karşılaştırıldı. 51 devlet yolu ve 10 il yolu örneği eşleşti. On il yolu tahmini KGM olarak güncellendi.
- [Muğla Büyükşehir Belediyesi](https://www.mugla.bel.tr/haber/buyuksehir-guvenli-yol-calismalarina-devam-ediyor) İkizce Mahalle yolunda bariyer çalışması bildirdi. Menteşe İkizce Yolu tahmini Büyükşehir olarak değişti. [İBB](https://yolbakim.ibb.istanbul/sikca-sorulan-sorular) Bağdat Caddesi’ni ana arter örneği olarak veriyor.
- [Aydın Büyükşehir yazısı, sayfa 19](https://www.efeler.bel.tr/upload/content/plan-aciklama-raporu_69d64cbdabba2.pdf#page=19) Güzelhisar 832 ada 8 parsel cephesini ele alıyor. D320 kaydı tüm bulvarın sorumluluğunu kesinleştirmiyor. İlgili eşleşmede otomatik dilekçe durdurulur.
- [Siirt İl Özel İdaresi](https://www.siirtozelidaresi.gov.tr/ilimiz-koy-yollari-sicak-asfaltla-bulusuyor) Ekmekçiler–Bayraktepe grup yolundaki 6 km çalışmayı bildiriyor. Ayrı OSRM rota kontrolünde köy merkezleri arası 9.072 m ve adı Ekmekçiler Köyü Yolu olan kısım 8.561 m çıktı. Uygulama 330 koordinatla 8.556 m hesapladı. Çalışma alanı bütün yol olarak yorumlanmadı.

31 otomatik test, TypeScript, üretim derlemesi, Chrome ve Edge ile geçici veritabanı testleri geçti. Canlı veritabanı kurulmadı.

---

## Önceki inceleme • Sorumlu Kim? • 1.4.0 doğrulama raporu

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
