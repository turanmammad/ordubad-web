# Naxçıvan 1:1

Brauzerdə işləyən 3D simulyator (Three.js r180, ES modules). Qurulma addımı yoxdur, statik fayllardır.

## İşə salmaq
`python3 -m http.server 8080` yazıb http://localhost:8080 aç. `file://` ilə açılmır. Three.js və şrift internetdən (CDN) yüklənir.
Yayım: qovluğu olduğu kimi statik hostinqə (Vercel və s.) qoymaq kifayətdir.

## Koordinat
Metr: x = şərq, y = yuxarı, z = cənub. Mərkəz 38.9083N 46.0236E.
x = (lon − 46.0236) × 86627, z = −(lat − 38.9083) × 111000

## Fayllar
- `js/core.js` relyef şəbəkələri, yollar, toqquşma. `js/world.js` torpaq, səma, evlər, ağaclar
- `js/game.js` idarəetmə, kamera, qapılar, menyu. `js/post.js` son emal
- `js/cars.js` maşınlar (`FLEET`), `js/crash.js` əzilmə, `js/ride.js` taksi, avtobus, danışıq (`SAY`)
- `js/mekan.js` Emin, üzbəüz binalar, dükanlar. `js/qapiciq.js` Qapıcıq, Ramil Studio. `js/icra.js` İcra, bağça, xəstəxana. `js/heyet.js` bağçanın arxası. `js/bilev.js` Biləv. `js/market.js` bazar
- `js/places.js`, `js/otaq.js`, `js/dukan.js` içərilər
- `data/snd/` ElevenLabs səsləri. Yeni səs: `<açar>.mp3` əlavə et, adını `list.json`-a yaz, açar `SAY`-də olsun
- `alet/` xəritə məlumatını hazırlayan və şəkil çəkən köməkçi skriptlər. Yolları köhnə iş qovluğuna bağlıdır, işlətməzdən əvvəl dəyiş

## Qaydalar
- Telefon üçün yaddaş vacibdir: böyük tekstura və həndəsə əlavə edəndə telefonda yoxla
- Telefonda 6 insan modeli yüklənir, `who` nömrəsi `ch.length`-ə bölünüb qalıq götürülür
- Bina və yol yerləri peyk və xəritədən ölçülüb, təxmini yer dəyişmə

## Qalan işlər
- Əsl telefonda sınaq
- Otaqların içi, bağça meydançasının avadanlığı və üzbəüz binaların mağazaları təxminidir
