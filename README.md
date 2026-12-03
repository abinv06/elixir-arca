# Elixir Arca™ — Botanical Rituals E-Commerce

Full-stack luxury botanical skincare e-commerce platform built with **React + Vite.js**, **Node.js + Express**, and **Supabase Postgres**.

## Features
- **Storefront & Catalog**: Dark obsidian & gold theme, category-wise browsing, search, multi-image galleries, and verified star ratings & reviews.
- **User Account & Login**: Create Account with User ID, Password, Name, Delivery Contact No. & Shipping Address, then Sign In anytime with User ID + Password.
- **INR (₹) Payments — India & Worldwide**: UPI Instant, Razorpay, Stripe Global, PayPal Express, and Cash on Delivery (India), plus promo coupon validation (`WELCOME10`, `ARCAGOLD15`, `RITUAL200`).
- **Orders & Returns**: Full order detail view, courier tracking timeline, and customer return/replacement requests.
- **Admin Dashboard (`/admin`)**: Add/edit/remove products (with multi-image upload), categories, coupons, track/update orders & returns, and manage contact inquiries.

## Local Setup
1. Copy `.env.example` to `server/.env` and fill in your Supabase keys (`SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`).
   - *(Optional for live UPI & Card checkout)* Add `RAZORPAY_KEY_ID` + `RAZORPAY_KEY_SECRET` (for live Razorpay UPI QR, GPay/PhonePe/Paytm, and Indian/Global Cards) and `STRIPE_SECRET_KEY` (for live Stripe Card Checkout). Without them, gateways run in interactive Sandbox Preview mode.
2. Install dependencies:
   ```bash
   npm run install:all
   ```
3. Build frontend & start server:
   ```bash
   npm run build
   npm start
   ```
4. Or run in development mode:
   - Backend: `npm run dev:server` (port `5000`)
   - Frontend: `npm run dev:client` (port `5173`)
