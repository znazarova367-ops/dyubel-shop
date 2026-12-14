# Woolstone — savdo sayti

Next.js 15 (App Router) + TypeScript + Tailwind CSS 4.
O‘zbek va rus tillarida ishlaydi; katalog, savatcha, buyurtma, dilerlik arizalari va admin panel bor.

## Ishga tushirish

Kompyuteringizda **Node.js 20+** o‘rnatilgan bo‘lishi kerak.

```bash
npm install
cp .env.example .env          # parol va Telegram sozlamalarini kiriting
npm run dev                   # http://localhost:3000
```

- Sayt: `http://localhost:3000` (avtomatik `/uz` ga o‘tadi, `/ru` — ruscha)
- Admin panel: `http://localhost:3000/admin`
  - Lokal rejimda `.env` da parol bo‘lmasa, vaqtinchalik parol: `admin12345`
  - Production’da `ADMIN_PASSWORD` **majburiy**

Production uchun:

```bash
npm run build
npm start                     # yoki PM2: pm2 start npm --name woolstone -- start
```

## Nimalar ishlaydi

| Bo‘lim | Imkoniyat |
|---|---|
| Bosh sahifa | Hero banner, mahsulot turlari, ommabop mahsulotlar, ulgurji bloki, qayta qo‘ng‘iroq formasi |
| Katalog | Qidiruv (nom, artikul, o‘lcham), bo‘lim, o‘lcham, narx oralig‘i, “faqat mavjudlari”, saralash |
| Mahsulot sahifasi | Rasmlar galereyasi, narx, ulgurji narx, miqdor, xususiyatlar, tavsif, o‘xshash mahsulotlar |
| Savatcha | Brauzerda saqlanadi; miqdor yetganda ulgurji narx avtomatik qo‘llanadi; buyurtma formasi |
| Ulgurji va dilerlik | Shartlar va dilerlik arizasi |
| Aloqa | Telefon, Telegram, e-pochta, manzil va menejerga xabar formasi |
| Admin panel | Statistika; mahsulot qo‘shish/tahrirlash/o‘chirish, rasm yuklash; jadvalda narxni tezkor o‘zgartirish; buyurtmalar holati va izohi; arizalar |

Narxlar **har doim serverda** bazadagi joriy narx bo‘yicha qayta hisoblanadi — brauzerdan kelgan narxga ishonilmaydi.

## Internetga chiqarish (24/7)

Batafsil qo‘llanma: **DEPLOY.md** — bepul (Render + Neon) yoki pullik (Railway).

## Yangi imkoniyatlar

| Imkoniyat | Qayerda | Nima kerak |
|---|---|---|
| **Kalkulyator** — maydon (m²) va qalinlik bo‘yicha o‘lcham, dona, pachka va summa | `/uz/calculator`, bosh sahifa | Hech narsa, darhol ishlaydi |
| **O‘rnatish qo‘llanmasi** + video | `/uz/guide` | Video: admin → Sozlamalar → YouTube havolasi |
| **Savol-javob** (Google uchun ham belgilangan) | `/uz/faq`, bosh sahifa | Hech narsa |
| **Biz haqimizda**: suratlar, sertifikatlar (PDF ham), hamkorlar, mijozlar fikri | `/uz/about`, bosh sahifa | Admin → Kontent bo‘limidan yuklang. Bo‘sh bo‘limlar saytda ko‘rinmaydi |
| **Xarita** | Aloqa sahifasi | Hech narsa |
| **Hajm chegirmasi** | Admin → Mahsulot → “Hajm chegirmasi” | Chegirmali 1 dona narxi va nechta pachkadan boshlanishi |
| **Click / Payme** onlayn to‘lov | Savatcha, `/uz/pay/...` | Click va Payme bilan shartnoma → kalitlarni `.env` ga |
| **Telegram bot orqali buyurtma** | Bot | `.env` dagi Telegram sozlamalari → Admin → Sozlamalar → “Botni ulash” |
| **“Buyurtma tayyor” xabari** | Admin buyurtma holatini o‘zgartirganda | Mijoz Telegramda kuzatayotgan bo‘lsa — avtomatik. SMS uchun Eskiz.uz |
| **Hisobotlar**: oylik sotuv, o‘lchamlar, to‘lov usullari | Admin → Hisobotlar | Hech narsa |

### Telegram botni to‘liq ulash

1. `.env` da `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `TELEGRAM_BOT_USERNAME` va `TELEGRAM_WEBHOOK_SECRET` ni to‘ldiring.
2. Sayt internetga https manzil bilan chiqqan bo‘lsin (`NEXT_PUBLIC_SITE_URL`).
3. Admin → **Sozlamalar** → **Botni ulash** tugmasini bosing.
4. Endi mijozlar botga yozib buyurtma beradi: o‘lcham → pachka soni → telefon → mashina raqami → to‘lov usuli → tasdiqlash.
5. Saytdan buyurtma bergan mijoz “Telegramda kuzatish” tugmasini bossa, buyurtma holati o‘zgarganda unga xabar keladi.

### Click va Payme

Kabinetlarga kiritiladigan manzillar admin → **Sozlamalar** sahifasida ko‘rsatilgan:
- Click: `…/api/payments/click/prepare` va `…/api/payments/click/complete`
- Payme: `…/api/payments/payme`, hisob maydoni nomi `order_id` (buyurtma raqami)

Avval Payme test muhitida (`PAYME_TEST=1`) sinab ko‘ring.

## Mijoz raqami qayerga boradi?

1. Har bir buyurtma va ariza **admin panelda** saqlanadi (`/admin/orders`, `/admin/leads`).
2. Agar Telegram sozlangan bo‘lsa, menejerlar guruhiga **darhol xabar** keladi.

### Telegram botni ulash (5 daqiqa)

1. Telegramda **@BotFather** → `/newbot` → nom bering → **token**ni oling.
2. Menejerlar uchun guruh oching va botni guruhga qo‘shing. Guruhda biror xabar yozing.
3. Brauzerda oching: `https://api.telegram.org/bot<TOKEN>/getUpdates` — javobdagi `"chat":{"id":-100...}` raqami — bu **chat_id**.
4. `.env` faylga yozing:
   ```
   TELEGRAM_BOT_TOKEN=123456:ABC...
   TELEGRAM_CHAT_ID=-100xxxxxxxxxx
   ```
5. Saytni qayta ishga tushiring. Endi har bir buyurtma guruhga keladi.

Token faqat serverda ishlatiladi, brauzerga hech qachon chiqmaydi.

## Mahsulotlar va buyurtma tartibi

- 3 ta o‘lcham: 8×135 (890 so‘m/dona), 8×155 (920), 8×185 (1 170). Faqat pachkada: 1 pachka = 500 dona, mix bilan komplekt.
- Admin panelda **1 dona narxi** o‘zgartiriladi, pachka narxi avtomatik hisoblanadi (dona narxi × 500).
- Yetkazib berish yo‘q: mijoz ism, telefon va **mashina raqamini** qoldiradi, buyurtmani Yakkasaroy, Bobur 72-74B dan olib ketadi.
- To‘lov usuli: naqd, plastik karta yoki **pul o‘tkazish (perechisleniye)**. Perechisleniyeda mijoz kompaniya nomi va STIR (INN) ni kiritadi, menejer hisob-faktura yuboradi.

> **Muhim:** saytni avval ishga tushirgan bo‘lsangiz, `data/db.json` faylini o‘chiring — shunda yangi mahsulotlar (8×135, 8×155, 8×185) yuklanadi.

## Almashtirish kerak bo‘lgan joylar

- `src/lib/config.ts` — telefon, Telegram (@woolstone), manzil, ish vaqti.
- Mahsulot rasmlari: `public/images/`. Logotip: `public/images/logo.png`.
- Matnlar (uz/ru): `src/lib/i18n.ts`.
- Brend ranglari (logotipdan): `src/app/globals.css` → `@theme`.

## Ma’lumotlar qayerda saqlanadi

- `DATABASE_URL` berilsa (Render + Neon, bepul) — hamma narsa PostgreSQL bazada saqlanadi, disk kerak emas.
- Berilmasa — `data/db.json` va `data/uploads/` papkasida (oddiy VPS yoki kompyuter uchun). **`data/` papkasini muntazam zaxiralang.**

## Tuzilma

```
src/
  app/(site)/[lang]/      sayt sahifalari (uz/ru)
  app/(admin)/admin/      admin panel
  app/api/                buyurtma, ariza, admin API
  components/site/        sayt komponentlari (savatcha, katalog, formalar)
  components/admin/       admin komponentlari
  lib/                    ma'lumotlar bazasi, tarjimalar, narx hisoblash, autentifikatsiya
public/images/            logotip va mahsulot rasmlari
```
