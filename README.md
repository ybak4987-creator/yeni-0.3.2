# SilopiDijital Veresiye 0.3.1

Ferhat Büfe müşterileri için Silopi Dijital markalı, telefona kurulabilir müşteri veresiye portalı.

## Teknoloji

- React 18 + TypeScript + Vite
- PWA manifest, Service Worker ve mobil ana ekran simgeleri
- Cloudflare Pages Function: `functions/api/veresiye/[name].js` (primary production hosting)
- Vercel Node.js Function: `api/veresiye/[function].ts` (optional compatibility/fallback)
- Vite development proxy uses the exact current project publishable key from server-only config; no `.env` key override is required
- Supabase Edge Functions üzerinden yalnızca ProPOS Cari müşterileri, borç bakiyeleri ve veresiye alışverişleri

## Müşteri portalı özellikleri (0.3.1)

- Müşteri, oturum anahtarıyla ProPOS'tan güncel bakiye ve alışverişleri yeniden yükleyebilir.
- Alışveriş geçmişi, ProPOS tarih kayıtlarından ay/yıl bazında filtrelenebilir.
- Müşteri ekranında **Açık Hesap** ve **Alışveriş Geçmişi** sekmeleri bulunur. Açık kalan borçlar ilk sekmede, tamamen kapanmış veresiye alışverişleri ikinci sekmede gösterilir.
- Karma ödemeli satışlarda sadece ProPOS satışının veresiye bileşeni borç ve tamamlanan veresiye tutarı hesabına katılır.
- Seçili sekme/dönem için yazdırılabilir hesap dökümü açılır. Yazdırma penceresinde tarayıcının **PDF olarak kaydet** seçeneği kullanılabilir.
- Her alışveriş kaydındaki ürün satırında **İtiraz et** bağlantısı bulunur. WhatsApp mesajı ürün, miktar, fiyat, alışveriş tarihi ve fiş numarasıyla hazırlanır; hedef numara +90 543 403 3573'tür.
- Müşteri arayüzü güncellemelerinde eski PWA önbelleğinin kullanılmaması için service-worker cache sürümü artırılmıştır.

Gerçek zamanlı anlık bildirimler bu sürümde etkin değildir. Bunun için VAPID anahtarları, push aboneliği saklama, sunucu tarafı bildirim gönderimi ve ProPOS satış olayına bağlı tetikleyici gerekir.

## Veri kapsamı

Veresiye uygulamasına yalnızca Yunus ProPOS içindeki **Müşteriler / Cari** alanıyla ilgili müşteri, bakiye, veresiye satış ve ürün ayrıntıları açılır. Diğer ProPOS modülleri bu web uygulamasına aktarılmaz. Tahsilat kayıtları ve ödeme hareketleri müşteri ekranına gösterilmez. Açık hesap/geçmiş ayrımı, ProPOS Cari toplam bakiyesini eski veresiye alışverişlerinden başlayarak mahsup eden FIFO varsayımını kullanır; ProPOS tarafından her ödemenin hangi fişe bağlandığı sunulmadığından bu ayrım bilgilendirme amaçlıdır. Cari bakiyenin listelenen fişlerle eşleşmeyen kısmı varsa ekranda uyarı gösterilir.

Proje hedefi yalnızca `ukfeuojhigxxxlnhsmls` kişisel Yunus ProPOS Supabase projesidir. Müşteri ProPOS/lisans projesi kullanılmaz. Portal ikinci bir müşteri defteri oluşturmaz.

## Hızlı başlangıç

```bash
npm ci
npm run dev
```

Vite geliştirme sunucusu `/api/veresiye/*` isteklerini sunucu tarafında Supabase Edge Functions'a iletir; bu nedenle `localhost:5173` üzerinde sağlık kontrolü veya müşteri girişi için 404 oluşmaz. Cloudflare Pages production API route is supplied by the root `functions/` folder. Vercel Function'larını yerelde test etmek için isteğe bağlı olarak `npm install --global vercel` ardından `npm run dev:vercel` kullanabilirsiniz.

## Kontroller

```bash
npm run check
```

Bu komut frontend/API typecheck, ESLint, güvenlik/regresyon testleri, HMAC/hatırlanan oturum testleri ve Vite production build'ini çalıştırır. GitHub Actions ayrıca Supabase Edge Function TypeScript kontrolü yapar.

## Yayın

Önerilen üretim yayını Cloudflare Pages + Functions üzerindendir. Kurulum adımları [`DEPLOYMENT_CLOUDFLARE_PAGES.md`](./DEPLOYMENT_CLOUDFLARE_PAGES.md) dosyasındadır. Build komutu `npm run check`, çıktı klasörü `dist` olmalıdır. Bu komut API regresyon testleri geçmezse dağıtımı durdurur. `functions/` klasörü depo kökünde kalmalıdır. Vercel yapılandırması geriye dönük yedek olarak korunmuştur; iki platform aynı API yollarını kullanır.

## Resmi marka dosyaları

`public/silopi-dijital-logo.png`, `icon-192.png` ve `icon-512.png` Yunus ProPOS kaynak paketinden birebir alınmıştır. Logo/ikon dosyalarını değiştirmeyin.

## Girişte beni hatırla

Müşteri ekranındaki **Beni hatırla** seçeneği açık olduğunda tarayıcı 6 haneli kodu değil, sunucu tarafından imzalanmış 30 günlük müşteri oturum anahtarını saklar. Her açılışta müşteri erişimi yeniden kontrol edilir. ProPOS'ta erişim kapatılır veya kod yenilenirse eski oturum geçersiz kalır. Çıkış yapıldığında saklanan oturum silinir.

## Canlı müşteri yayını için önemli

Canlı yayından önce `/api/veresiye/health` kontrolünün başarılı olduğunu doğrulayın ve kontrollü bir test müşteri koduyla giriş yapın. ProPOS ana tablolarındaki mevcut anonim Data API izinleri için ayrıca güvenlik sertleştirmesi gerekir; bu bitmeden gerçek müşterilere QR kodu dağıtmayın.

## 0.3.1 yayın notu

Açık Hesap / Alışveriş Geçmişi ayrımı sunucu yanıtında hesaplandığı için, frontend ile birlikte `supabase/functions/veresiye-portal-login/index.ts` ve yanındaki `_shared/account-allocation.js` dosyası da aynı sürümle yayınlanmalıdır. Önce login Edge Function'ını, ardından Cloudflare Pages veya Vercel frontend'ini yayınlayın. Bu ZIP canlı servise otomatik olarak yüklenmez.
