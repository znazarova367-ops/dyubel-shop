# Dyubel Shop

E-commerce web application for selling dowels (dyubel) and related products in Uzbekistan.
Live site: https://dyubel.shop

Built with AI-assisted development (Claude) and deployed on Render.

## Features

- Product catalog with product pages
- Shopping cart and order placement
- Product size and quantity calculator
- Wholesale section
- Uzbek and Russian language support
- Admin panel: products, orders, leads, content
- Telegram bot notifications for new orders
- Online payments integration (Click, Payme)
- SMS notifications (Eskiz)
- SEO: meta tags, Google/Yandex verification, IndexNow
- Responsive design

## Tech Stack

- Next.js 15 (App Router), TypeScript
- Tailwind CSS 4
- PostgreSQL (Neon)
- Deployed on Render

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:3000

Environment variables (database URL, bot token, payment keys) must be configured separately.

## Project Structure

- `src/app` - pages, layouts and API routes
- `src/components` - UI components (including admin)
- `src/lib` - business logic: orders, payments, database, bot, validation
- `public` - images and videos
