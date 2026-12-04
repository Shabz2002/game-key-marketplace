# KeyMarket: digital game key marketplace

A student project for the Eneba Intern Assignment 2027.
Sellers list keys for PC, PlayStation, Xbox, Nintendo and gift cards. Buyers compare offers
(cheapest or most trusted seller), pay with a test card, and get the digital key on the order page.

- **Live app:** <Vercel link>
- **Backend API:** <Render link>/api
- **AI chat history:** see `AI_LOG.md`

> The free Render server sleeps when nobody uses it. The first request can take about a minute.
> Test card: `4242 4242 4242 4242`, any future date, any 3 digits. Declined card: `4000 0000 0000 0002`.

## Scope (what I built and why)

The brief says a few features done well beat many minimal ones. I went deep on the buying flow:

- **Offers:** one product has many offers from different sellers. The product page compares
  them and marks the **Cheapest** and the **Top rated seller** (rating first, then sales count).
- **Search:** typo-tolerant search with PostgreSQL `pg_trgm` (for example "cyberpnk" finds
  "Cyberpunk 2077", "eldn rng" finds "Elden Ring"). The search bar is in the header on every page.
- **Checkout:** one database transaction. Keys are locked with `FOR UPDATE SKIP LOCKED`, so two
  buyers can never get the same key. The price is always read from the database, never from the
  browser. If the payment fails, everything is rolled back.
- **Store:** filters (platform, region, price), sorting and pagination, all kept in# KeyMarket: digital game key marketplace

A student project for the Eneba Intern Assignment 2027.
Sellers list keys for PC, PlayStation, Xbox, Nintendo and gift cards. Buyers compare offers
(cheapest or most trusted seller), pay with a test card, and get the digital key on the order page.

- **Live app:** https://game-key-marketplace.vercel.app
- **Backend API:** https://game-key-marketplace-5unr.onrender.com/api
- **AI chat history:** see `AI_LOG.md`

> The free Render server sleeps when nobody uses it. The first request can take about a minute.

**Try it**
- Test card: `4242 4242 4242 4242`, any future date, any 3 digits. Declined card: `4000 0000 0000 0002`.
- Demo account: `<demo email>` / `<demo password>`, or register your own.

## Scope (what I built and why)

The brief says a few features done well beat many minimal ones. I went deep on the buying flow:

- **Offers:** one product has many offers from different sellers. The product page compares
  them and marks the **Cheapest** and the **Top rated seller** (rating first, then sales count).
- **Search:** typo-tolerant search with PostgreSQL `pg_trgm` (for example "cyberpnk" finds
  "Cyberpunk 2077"). The search bar is in the header on every page.
- **Checkout:** one database transaction. Keys are locked with `FOR UPDATE SKIP LOCKED`, so two
  buyers can never get the same key. The price is always read from the database, never from the
  browser. If the payment fails, everything is rolled back.
- **Store:** filters (platform, region, price), sorting and pagination.
- **Homepage:** banner, best sellers and deals. Each block has its own API endpoint and
  its own loading and error state. Nothing is hardcoded in React.
- **Auth:** register and sign in. Checkout and orders are only for signed-in users.
- **Styling:** colors, spacing and radius are design tokens in one place (`frontend/src/index.css`).

## Choices and shortcuts

- **Token login (Laravel Sanctum), not cookies.** The frontend (Vercel) and backend (Render) are on
  different domains, and cookies are hard to share between them. The token is kept in `localStorage`.
  This is simple, but a script injected into the page could read it. A real shop would prefer a
  httpOnly cookie on one domain.
- **Fake payment.** `FakePaymentGateway` works like a payment provider's test mode. No real money.
  Card data is never saved.
- **Placeholder covers.** Game covers are copyrighted, so the shop draws its own colored covers.
  The `image_url` column exists, so real images can be added later.
- **The cart lives in the browser.** The backend checks price and stock again at checkout.
- **One database.** Local development and the online app use the same Neon database.
- **Colors are my own approximation** of the Eneba look. I did not copy their logo or images.
- **Skipped:** seller dashboard, real payments, email, automated tests, admin panel.

## How I used AI

I built this with Claude in step-by-step chats (full logs in `AI_LOG.md`). I used it to plan the
scope, generate code, and explain errors. I ran and tested every step myself, and I fixed
problems along the way, for example:
- a checkout bug where emptying the cart sent buyers back to `/cart` instead of the order page,
- typos in my environment variables (`pqsql` instead of `pgsql`),
- CORS and environment settings when deploying to Render and Vercel.

I can explain every part of the code.

## Tech

React + TypeScript + Vite + Tailwind CSS + TanStack Query, PHP 8 + Laravel + Sanctum, PostgreSQL (Neon).

## Data model

`platforms`, `products`, `sellers`, `offers` (product + seller + price + region),
`game_keys` (the real codes, with `is_sold`), `orders`, `order_items` (order + exact key),
`banners`, `users`. The stock of an offer is its number of unsold keys.

## Run it locally

Backend (PHP 8.2+, Composer, a PostgreSQL database such as Neon with the `pg_trgm` extension):

```bash
cd backend
composer install
cp .env.example .env        # on Windows: copy .env.example .env, then fill in the DB_ values
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

Frontend (Node.js):

```bash
cd frontend
npm install
cp .env.example .env        # on Windows: copy .env.example .env
npm run dev
``` the URL.
- **Homepage:** banner slider, best sellers and deals. Each block has its own API endpoint and
  its own loading and error state. Nothing is hardcoded in React.
- **Auth:** register and sign in. Checkout and orders are only for signed-in users.
- **Styling:** colors, spacing and radius are design tokens in one place (`frontend/src/index.css`).

## Choices and shortcuts

- **Token login (Laravel Sanctum), not cookies.** The frontend (Vercel) and backend (Render) are on
  different domains, and cookies are hard to share between them. The token is kept in `localStorage`.
  This is simple, but a script injected into the page could read it. A real shop would prefer a
  httpOnly cookie on one domain.
- **Fake payment.** `FakePaymentGateway` works like a payment provider's test mode. No real money.
  Card data is never saved.
- **Placeholder covers.** Game covers are copyrighted, so the shop draws its own colored covers.
  The `image_url` column exists, so real images can be added later.
- **The cart lives in the browser.** The backend checks price and stock again at checkout.
- **One database.** Local development and the online app use the same Neon database.
- **Colors are my own approximation** of the Eneba look. I did not copy their logo or images.
- **Skipped:** seller dashboard, real payments, email, automated tests, admin panel.

## Tech

React + TypeScript + Vite + Tailwind CSS + TanStack Query, PHP 8 + Laravel + Sanctum, PostgreSQL (Neon).

## Data model

`platforms`, `products`, `sellers`, `offers` (product + seller + price + region),
`game_keys` (the real codes, with `is_sold`), `orders`, `order_items` (order + exact key),
`banners`, `users`. The stock of an offer is its number of unsold keys.

## Run it locally

Backend (PHP 8.2+, Composer, a PostgreSQL database such as Neon with the `pg_trgm` extension):

    cd backend
    composer install
    copy .env.example .env        (then fill in the DB_ values)
    php artisan key:generate
    php artisan migrate --seed
    php artisan serve

Frontend (Node.js):

    cd frontend
    npm install
    copy .env.example .env
    npm run dev

Live app: https://game-key-marketplace.vercel.app
Backend API: https://game-key-marketplace-5unr.onrender.com/api

#The first request can be slow as im using free deployment.

Demo account: shabz75@gmail.com Password:123456789
            : amal12@gmail.com Password:000000000