# remotion-pinterest-effects

Pinterest'te gördüğüm animasyonlardan **Claude Code** ile yazdığım 30 hareketli grafik kartı. [Remotion](https://www.remotion.dev) ile çalışır: Reels / Shorts / TikTok için dikey (1080×1920), YouTube için yatay (1920×1080).

Kartların kodu bize ait; Pinterest'teki tasarımların kopyası değil, fikrinden yola çıkıldı. Her kartın ilham aldığı pin aşağıdaki tabloda.

[English README](README.en.md)

## Kurulum

[Node.js](https://nodejs.org) 18 veya üstü lazım.

```bash
git clone https://github.com/cagatayturkann/remotion-pinterest-effects.git
cd remotion-pinterest-effects
npm install
npm run dev
```

Tarayıcıda Remotion Studio açılır. Soldaki **Vertical** klasöründe dikey, **Wide** klasöründe yatay sürümler var. Bir kartı seç, sağdaki props panelinden yazısını değiştir, izle.

## Kendi markana uyarla

Düzenlemen gereken tek dosya [`src/theme.ts`](src/theme.ts):

- `LOOK.accent`: vurgu rengi (önce bunu değiştir)
- `LOOK.bg`, `LOOK.ink`, `LOOK.surface`: arka plan, yazı ve kart renkleri
- `font`: yazı tipleri (herhangi bir Google Font)
- `BRAND`: bazı kartlarda görünen ad, kullanıcı adı ve site

Kaydettiğin anda Studio'daki bütün kartlar yeni renge geçer.

## Video olarak al

```bash
npx remotion render SentenceSelect out/sentence-select.mp4
```

Yazıyı komutta değiştirmek için:

```bash
npx remotion render SentenceSelect out/sentence-select.mp4 --props='{"top":"En pahalı an","middle":"videonun","bottom":"ilk saniyesi"}'
```

Yatay sürüm için kart adının sonuna `-wide` ekle (`SentenceSelect-wide`). Fotoğraf ya da klip alan kartlarda (`image`, `screen`, `cover`, `clip`) dosyayı `public/` klasörüne koy ve yolunu prop olarak ver.

## Claude Code ile

Kendi Pinterest karen için de aynı yolu kullanabilirsin. Bu repoyu Claude Code'da aç ve şunu yapıştır:

```text
Bu repo Remotion ile yazılmış hareketli grafik kartları içeriyor (src/ altında, her kart kendi klasöründe).
Ekteki ekran görüntüsündeki animasyonu yeni bir kart olarak yaz:
- Mevcut bir kartı örnek al (ör. src/typography/sentence-select), aynı yapıyı kullan: useKit, useLook, withDefaults.
- Renkleri ve yazı tiplerini src/theme.ts'den al, sabit renk yazma.
- Metinleri props yap, varsayılanlarını Türkçe yaz.
- Hem dikey (1080x1920) hem yatay (1920x1080) düzgün görünsün.
- Kartı src/effects.ts listesine ekle, sonra `npx tsc --noEmit` çalıştır.
Bir şey kurman gerekirse önce bana sor.
```

## Kartlar

Her kartın yazısı Studio'daki props panelinden değişir. `pin`: ilham aldığı Pinterest tasarımı.

| | | |
|---|---|---|
| <img src="previews/AppPhonePitch.gif" width="200"><br>**AppPhonePitch**<br>Eğik bir telefonda uygulama ekranı, altında tanıtım cümlesi · [pin](https://www.pinterest.com/pin/1015843259704267246/) | <img src="previews/BatteryGlass.gif" width="200"><br>**BatteryGlass**<br>Cam pil dolar, yüzde sayacı yükselir · [pin](https://www.pinterest.com/pin/655696027035589282/) | <img src="previews/CalendarDay.gif" width="200"><br>**CalendarDay**<br>Ay takvimi açılır, bir gün parlayarak seçilir · [pin](https://www.pinterest.com/pin/303781937384524193/) |
| <img src="previews/ChargeRing.gif" width="200"><br>**ChargeRing**<br>Şarj ekranı gibi dönen halka ve yüzde · [pin](https://www.pinterest.com/pin/961237114255363948/) | <img src="previews/DayDeskLoop.gif" width="200"><br>**DayDeskLoop**<br>Masada çalışan figür, gün sayacı ve ilerleme çubuğu · [pin](https://www.pinterest.com/pin/1116329826408961585/) | <img src="previews/EchoStackTitle.gif" width="200"><br>**EchoStackTitle**<br>Kalın başlık, altında yankı gibi tekrarlanan kopyaları · [pin](https://www.pinterest.com/pin/10485011625242252/) |
| <img src="previews/FloatingPhones.gif" width="200"><br>**FloatingPhones**<br>Büyük bir sayı, etrafında süzülen cam telefonlar · [pin](https://www.pinterest.com/pin/1021965340439508317/) | <img src="previews/GlassFolder.gif" width="200"><br>**GlassFolder**<br>Cam klasörden kartlar çıkar · [pin](https://www.pinterest.com/pin/1120200107340541846/) | <img src="previews/GlassListFan.gif" width="200"><br>**GlassListFan**<br>Cam liste satırları yelpaze gibi açılır · [pin](https://www.pinterest.com/pin/920212136374086776/) |
| <img src="previews/GlowPromptCard.gif" width="200"><br>**GlowPromptCard**<br>Parlayan kenarlı prompt kutusu, yazı yazılır · [pin](https://www.pinterest.com/pin/1119003838692091027/) | <img src="previews/GoalPath.gif" width="200"><br>**GoalPath**<br>Parlak top kesikli yoldan hedefe gider · [pin](https://www.pinterest.com/pin/1043850019875332386/) | <img src="previews/IncomingCall.gif" width="200"><br>**IncomingCall**<br>Gelen arama ekranında kelimeler belirir · [pin](https://www.pinterest.com/pin/661607001553195869/) |
| <img src="previews/IsoSwitch.gif" width="200"><br>**IsoSwitch**<br>Üstten görülen büyük AÇIK / KAPALI anahtarı · [pin](https://www.pinterest.com/pin/737183032798577431/) | <img src="previews/KineticShapes.gif" width="200"><br>**KineticShapes**<br>Şekiller ve kelimelerle hareketli anlatım · [pin](https://www.pinterest.com/pin/958985314400050001/) | <img src="previews/LaptopSite.gif" width="200"><br>**LaptopSite**<br>Dizüstü ekranında site kayar, slogan belirir · [pin](https://www.pinterest.com/pin/1026820783850729503/) |
| <img src="previews/LoupeWords.gif" width="200"><br>**LoupeWords**<br>Büyüteç sönük kelimeler arasında birini bulur · [pin](https://www.pinterest.com/pin/871728071612638741/) | <img src="previews/PaperHighlight.gif" width="200"><br>**PaperHighlight**<br>Buruşuk kâğıtta bir kelime fosforlanır · [pin](https://www.pinterest.com/pin/926897167079011015/) | <img src="previews/PhoneSpinWords.gif" width="200"><br>**PhoneSpinWords**<br>Telefon döner, ekranında kelimeler değişir · [pin](https://www.pinterest.com/pin/942870872015247413/) |
| <img src="previews/PhotoColumn.gif" width="200"><br>**PhotoColumn**<br>Fotoğraf sütunu akar, ad ve yıl belirir · [pin](https://www.pinterest.com/pin/295478425574111033/) | <img src="previews/PosterLight.gif" width="200"><br>**PosterLight**<br>Işık geçen afiş: başlık, tarih, etiket · [pin](https://www.pinterest.com/pin/1086986060079822211/) | <img src="previews/ProductPromo.gif" width="200"><br>**ProductPromo**<br>Ürün kapağı, maddeler ve fiyat rozeti · [pin](https://www.pinterest.com/pin/900227413039017710/) |
| <img src="previews/PromptBar.gif" width="200"><br>**PromptBar**<br>Yapay zekâ prompt çubuğuna metin yazılır · [pin](https://www.pinterest.com/pin/380413499797900075/) | <img src="previews/SearchGlow.gif" width="200"><br>**SearchGlow**<br>Parlayan arama kutusuna sorgu yazılır · [pin](https://www.pinterest.com/pin/419397784071035218/) | <img src="previews/SentenceSelect.gif" width="200"><br>**SentenceSelect**<br>İmleç cümlenin bir parçasını seçip büyütür · [pin](https://www.pinterest.com/pin/1061653312175613500/) |
| <img src="previews/SubscribeYoutube.gif" width="200"><br>**SubscribeYoutube**<br>YouTube beğen / abone ol / zil akışı (Short sonu) · [pin](https://www.pinterest.com/pin/769200811358515495/) | <img src="previews/TimelineCounter.gif" width="200"><br>**TimelineCounter**<br>Ay cetveli kayar, takipçi sayısı artar · [pin](https://www.pinterest.com/pin/656610820710528869/) | <img src="previews/ToggleChecklist.gif" width="200"><br>**ToggleChecklist**<br>Cam panelde anahtarlar sırayla açılır · [pin](https://www.pinterest.com/pin/1049690625650250308/) |
| <img src="previews/TypeStack.gif" width="200"><br>**TypeStack**<br>Büyük yazı katmanları üst üste yığılır · [pin](https://www.pinterest.com/pin/1084734260251991970/) | <img src="previews/UiTilesDive.gif" width="200"><br>**UiTilesDive**<br>Kontrol paneli karolarından kamera ekranına dalış · [pin](https://www.pinterest.com/pin/982981056183087297/) | <img src="previews/WordDrum.gif" width="200"><br>**WordDrum**<br>Kelime tamburu döner, seçilen kelimede durur · [pin](https://www.pinterest.com/pin/913315999441171016/) |

## Lisans

Apache-2.0. Ortak yardımcı dosyalar (`src/_kit`, `src/_fixtures`, `src/_lib`) [video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft)'tan uyarlandı (Apache-2.0); ayrıntı [NOTICE](NOTICE). Kartları ticari projelerde de kullanabilirsin. Pinterest'teki özgün tasarımlar sahiplerinindir.
