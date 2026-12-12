# Peezy Empire: Fashion and Design Website

Website for **Peezy Empire**, a tailoring and fashion business in Nsukka, Enugu State
(owner: Christian Ogechi Peace). Built with Next.js, Neon Postgres, and a black-and-gold luxury theme.

## Features

- Public: Home, About, Services & pricing, Fashion gallery, Customer reviews
- WhatsApp integration (floating button and order links)
- Customer registration and login
- Online order placement with a measurement form
- Measurement appointment booking
- Order tracking (public by order code) with 5 stages:
  Order received, Payment confirmed, Production started, Ready for collection, Delivered
- Deposit and payment flow (bank transfer, cash, POS): customers submit a payment reference, admin confirms
- Reviews with admin approval
- "Forgot password": emailed one-time reset link (needs `RESEND_API_KEY`), with an admin-generated link as backup
- Public Videos page
- Admin area (`/admin`) controls everything without touching code:
  - Orders: search, edit details, stage, price, deposit, payment status, cancel or delete, WhatsApp the customer
  - Bookings, reviews (approve, hide, delete)
  - Services and prices: add, edit, delete
  - Gallery: upload photos from phone or computer (stored in the Neon database)
  - Customers: make someone an admin, delete customers
  - Payments: a "waiting for confirmation" list with one-click Confirm / Not received
  - Videos: post videos from YouTube, Facebook, TikTok, Instagram or a direct .mp4 link
  - Customers: also create a password reset link for any customer
  - Site settings: logo, contact details, WhatsApp, social links, bank account, deposit %, homepage and About text

- Responsive on phones, tablets and desktops (mobile menu, touch-friendly forms)
- Installable app (PWA): "Install" prompt on Android/Chrome, "Add to Home Screen" on iPhone, offline page, caching of pages and photos (private pages like /admin and /account are never cached)

## Setup

1. Create a free project at [neon.tech](https://neon.tech) and copy the connection string.
2. Copy `.env.example` to `.env` and fill in `DATABASE_URL`, `AUTH_SECRET` and `ADMIN_EMAIL`.
3. Install and create the tables:

   ```bash
   npm install
   npm run db:migrate
   ```

4. Run locally:

   ```bash
   npm run dev
   ```

5. Register an account using the `ADMIN_EMAIL` address. That account becomes the admin and can open `/admin`.

## Deploy (Vercel)

Import the repo on Vercel and add `DATABASE_URL`, `AUTH_SECRET` and `ADMIN_EMAIL` as environment variables.

## Before going live

- Log in as admin and open **Site settings** to enter the real bank details and check the social links.
- Open **Services & prices** to set the real prices, and **Gallery** to upload outfit photos.
- New tables (settings, images) are created automatically the first time the site runs after an update.
- Online card payments (e.g. Paystack) are not wired in yet; payments are confirmed manually by admin.
