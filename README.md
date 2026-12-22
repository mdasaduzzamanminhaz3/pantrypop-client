# PantryPop – Smart Grocery Marketplace & Delivery System

PantryPop is an online grocery ordering and delivery platform that connects customers with local grocery stores. Customers can browse products, search and filter by category and price, add items to cart, check out with Cash on Delivery or Stripe card payment, and track their orders. Store managers manage their store products, inventory and incoming orders, while administrators monitor users, stores, products, orders and payment transactions.

## Live URL

- Frontend: https://pantrypop-client.vercel.app
- Backend API: https://pantrypop-server.vercel.app

## Key Features

- Responsive home page with hero slider, featured products slider, special offers, category slider and animated sections (Framer Motion)
- Shop page with category filter slider, search, price sorting and pagination
- Product details page with multiple images, store information and stock availability
- Authentication with Better Auth: email/password, Google social login, forgot/reset password, role selection (customer / store manager)
- Role-based dashboards for customer, store manager and admin with dynamic statistics and charts
- Cart, checkout with delivery address form, Cash on Delivery and Stripe payment with success/fail/cancel callback pages
- Order tracking with status updates (Pending, Processing, Ready for Delivery, Out for Delivery, Delivered, Cancelled)
- AI Grocery Assistant powered by Google Gemini (backend endpoint)
- Skeleton loaders, custom 404 and error pages, empty states and toast notifications

## Tech Stack

- Next.js (App Router), React, TypeScript, Tailwind CSS
- Better Auth (cookie-based session, proxied through the frontend origin)
- Stripe Elements for card payments

## NPM Packages Used

- `next`, `react`, `react-dom`
- `framer-motion` – animations
- `lucide-react`, `react-icons` – icons
- `@stripe/stripe-js`, `@stripe/react-stripe-js` – payments
- `recharts` – dashboard charts
- `sonner` – toast notifications
- `@base-ui/react`, `class-variance-authority`, `shadcn`, `tw-animate-css` – UI utilities

## Environment Variables

```env
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
NEXT_PUBLIC_IMGBB_API_KEY=
BACKEND_ORIGIN=https://pantrypop-server.vercel.app
```

## Run Locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. The backend should run on http://localhost:8000; `/api/*` requests are proxied to it via Next.js rewrites.
