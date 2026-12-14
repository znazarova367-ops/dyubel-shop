# Saytni internetga chiqarish

## A) BEPUL yo‘l: Render + Neon (karta shart emas)

Natija: sayt Chrome, Safari, Yandex va telefonda ochiladi, buyurtmalar Telegram guruhga keladi,
kompyuteringiz o‘chiq bo‘lsa ham.

**Bepul tarifning cheklovi:** agar saytga 15 daqiqa hech kim kirmasa, Render uni “uxlatadi”.
Keyingi birinchi mijoz kirganda sayt **taxminan 1 daqiqa** ochiladi, keyin odatdagidek tez ishlaydi.
Ma’lumotlar (buyurtmalar, narxlar, rasmlar) yo‘qolmaydi — ular Neon bazasida saqlanadi.
Keyinchalik pullik tarifga o‘tsangiz, bu cheklov yo‘qoladi; kodni o‘zgartirish shart emas.

### 1. Neon — bepul ma’lumotlar bazasi
1. **neon.com** → **Sign up** → Google yoki GitHub bilan kiring.
2. **Create project**: nomi `woolstone`, region — **Europe (Frankfurt)**.
3. **Connect** tugmasi → **Connection string** ni nusxalang
   (`postgresql://...neon.tech/neondb?sslmode=require` ko‘rinishida). Bu — `DATABASE_URL`.

### 2. Render — bepul sayt
1. **render.com** → **Get Started** → **GitHub** bilan kiring.
2. **New +** → **Web Service** → **woolstone** repozitoriyini tanlang
   (ko‘rinmasa: “Configure account” → woolstone’ga ruxsat bering).
3. Sozlamalar:
   - **Region:** Frankfurt
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Instance Type:** **Free**
4. **Environment Variables** bo‘limiga qo‘shing:
   ```
   DATABASE_URL=Neon’dan nusxalangan manzil
   ADMIN_PASSWORD=kuchli-parol
   ADMIN_SECRET=uzun-tasodifiy-satr
   TELEGRAM_BOT_TOKEN=...
   TELEGRAM_CHAT_ID=...
   TELEGRAM_BOT_USERNAME=...
   TELEGRAM_WEBHOOK_SECRET=uzun-tasodifiy-satr
   NODE_VERSION=22
   ```
5. **Create Web Service** — yig‘ish boshlanadi (3–6 daqiqa).
6. Tepada `https://woolstone-xxxx.onrender.com` manzili chiqadi. Uni
   `NEXT_PUBLIC_SITE_URL=https://woolstone-xxxx.onrender.com` qilib Environment’ga qo‘shing → **Save** (sayt qayta yig‘iladi).

### 3. Tekshirish
1. Manzilni telefonda oching.
2. `/admin` → **Sozlamalar** → **Guruhga sinov xabari** → guruhga xabar keladi.
3. **Botni ulash** → bot orqali buyurtma ishlaydi.
4. Saytdan sinov buyurtma bering.

### Yangilanishlar
Claude GitHub’ga o‘zgartirish yuklaganda Render saytni **avtomatik** qayta yig‘adi.

---

## B) PULLIK, uxlamaydigan yo‘l: Railway (~5 $/oy)
Railway’da sayt hech qachon uxlamaydi. **New Project → Deploy from GitHub → woolstone**,
o‘zgaruvchilar yuqoridagidek (`DATABASE_URL` o‘rniga **Volume** `/data` va `DATA_DIR=/data` ham bo‘ladi),
**Generate Domain**.

## O‘z domeningiz (woolstone.uz)
Render: Settings → **Custom Domains** → `woolstone.uz` → ko‘rsatilgan DNS yozuvini domen sotib olgan joyingizda qo‘shing.
So‘ng `NEXT_PUBLIC_SITE_URL=https://woolstone.uz` qilib saqlang va admin → Sozlamalar → **Botni ulash** ni yana bosing.
