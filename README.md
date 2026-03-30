# StockSense Frontend

React + TypeScript + Vite frontend for an inventory and order management system.

## Features

- Authentication UI with:
  - Sign in
  - Sign up (creates admin user)
  - Demo admin login (`demo@example.com` / `password123`)
- Protected app layout with sidebar navigation and logout
- Dashboard with:
  - Pending/completed orders count
  - Revenue today
  - Low stock alerts
  - Product summary and recent activity feed
- Product management:
  - Create, edit, delete products
  - Category assignment
  - Low stock threshold control
- Category management:
  - Create category from Products page
- Order management:
  - Create order with multiple items
  - Status filtering
  - Order status update (warning modal for Delivered/Cancelled)
- Restock queue:
  - Lists low-stock products with priority
  - Quick stock update actions
- Global loading/error/empty states
- RTK Query cache + auto refetch through invalidation tags

## Tech Stack

- React 19
- TypeScript
- Vite
- Redux Toolkit + RTK Query
- React Router
- Tailwind CSS
- Axios (login/signup requests)
- Lucide icons

## Prerequisites

- Node.js 20+ (recommended)
- npm 10+ (recommended)
- Running backend API at `https://stocksense-server.vercel.app`

## Installation

1. Clone this repository.
2. Install dependencies:

```bash
npm install
```

3. Create your environment file:

```bash
cp .env.example .env
```

4. Set your API base URL in `.env`:

```env
VITE_API_BASE_URL=https://stocksense-server.vercel.app/api
```

5. Start development server:

```bash
npm run dev
```

6. Open the app from the URL shown in terminal (usually `http://localhost:5173`).

## Available Scripts

- `npm run dev` - Start Vite dev server
- `npm run build` - Type-check and build production bundle
- `npm run preview` - Preview production build locally
- `npm run lint` - Run ESLint

## Backend/API Requirements

This frontend uses an environment-driven API base URL:

- `VITE_API_BASE_URL` from `.env` (example in `.env.example`)
- consumed in [env.ts](/home/shahin983/Projects/SIO/Frontend/src/config/env.ts)
- used by:
  - [baseApi.ts](/home/shahin983/Projects/SIO/Frontend/src/redux/api/baseApi.ts)
  - [Login.tsx](/home/shahin983/Projects/SIO/Frontend/src/pages/Login.tsx)

Expected backend endpoints used by the frontend:

- `POST /api/auth/login`
- `POST /api/users/create-user`
- `GET /api/products`
- `POST /api/products`
- `PATCH /api/products/:id`
- `DELETE /api/products/:id`
- `PATCH /api/products/:id/update-stock`
- `GET /api/categories`
- `POST /api/categories`
- `GET /api/orders`
- `POST /api/orders`
- `PATCH /api/orders/:id/status`
- `GET /api/activity-logs`
- `GET /api/restock-queue`
- `GET /api/dashboard/stats`

## Auth & Session Behavior

- JWT token and user object are stored in `localStorage`.
- Protected routes redirect unauthenticated users to `/login`.
- Auth token is attached as `Authorization: Bearer <token>` in RTK Query requests.
- Logout clears:
  - `localStorage` token/user
  - Browser cookies
  - RTK Query cache state

## Application Routes

- `/login` - Authentication page
- `/dashboard` - Analytics and activity
- `/products` - Product and category management
- `/orders` - Order creation and tracking
- `/restock-queue` - Low-stock priority restock queue

## Project Structure

```text
src/
  components/
    common/           # Shared UI states and modal components
    Layout.tsx        # Protected shell + sidebar + logout
  pages/              # Route pages (Login, Dashboard, Products, Orders, RestockQueue)
  redux/
    api/
      baseApi.ts      # RTK Query base config + auth header
      apiSlice.ts     # Endpoint definitions + generated hooks
    features/
      authSlice.ts    # User/token state + localStorage persistence
    store.ts          # Redux store setup
```

## Notes

- The project currently uses permissive `any` types in several API/UI areas; adding strict DTO interfaces is a good next hardening step.
