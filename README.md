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
- Admin dashboard: orders (stage, price, deposit, payment status), bookings, reviews, gallery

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

- Edit `lib/site.js`: set the real bank name, account name and account number; check the social links and prices.
- Add real outfit photos from the admin dashboard (paste an image URL) and add the logo.
- Service prices are seeded in `db/schema.sql`; adjust them there or in the database.
- Online card payments (e.g. Paystack) are not wired in yet; payments are confirmed manually by admin.
