# Hunger Fire Extinguisher: Online Food Ordering Application

Hunger Fire Extinguisher is a full-stack MERN food ordering platform featuring a customer storefront, a dedicated Admin Panel, and a Node/Express + MongoDB backend deployed on Vercel and Render.

## Live Website Links

- **Frontend**: [https://food-delivery-app-eta-liart.vercel.app/](https://food-delivery-app-eta-liart.vercel.app/)
- **Admin Interface**: [https://food-delivery-app-1ijs.vercel.app/](https://food-delivery-app-1ijs.vercel.app/)
- **Backend API**: [https://food-delivery-app-backend-aqwm.onrender.com](https://food-delivery-app-backend-aqwm.onrender.com)

## Features

### Customer Storefront (`Frontend`)

- **Browse & Search Menu**: Filter dishes by category (`Salad`, `Rolls`, `Desserts`, `Sandwich`, `Cake`, `Pure Veg`, `Pasta`, `Noodles`), search by dish name or description, and sort by price.
- **Cart & Promo Codes**: Add/adjust quantities, remove items, sync cart across sessions when signed in, and apply promo codes (`FIRE10`, `WELCOME20`, `FREEDEL`).
- **Checkout & Payments**: Supports both **Stripe Online Checkout** and **Cash on Delivery (COD)** with server-side price & promo verification.
- **Order Tracking**: View order history, payment status, delivery address, and a 3-step progress tracker (`Food Processing` → `Out for delivery` → `Delivered`).
- **User Authentication**: Sign up, sign in, and persistent session management.

### Admin Dashboard (`admin`)

- **Admin Authentication**: Role-protected admin login and initial admin setup flow (optionally guarded by `ADMIN_ACCESS_CODE`), plus logout.
- **Orders Dashboard**: View all incoming orders, KPI summary cards (total orders, active deliveries, delivered count, revenue), status filtering, and live order status updates.
- **Manage Menu Items**: Upload new dishes, search/filter the catalog, edit existing dish details/images, and delete items with confirmation.

### Backend API (`Backend`)

- **REST API**: Express + Mongoose endpoints for users (`/api/user`), food catalog (`/api/food`), cart (`/api/cart`), orders (`/api/order`), and health checks (`/api/health`).
- **Ephemeral-Safe Image Serving**: Serves images from `uploads/` and falls back to MongoDB-stored image data if ephemeral host storage resets on Render.

## Environment Variables

See `.env.example` in `Backend/`, `Frontend/`, and `admin/` for required configuration:
- **Backend (Render)**: `MONGODB_URI`, `JWT_SECRET`, `STRIPE_SECRET_KEY`, `FRONTEND_URL`, and optional `ADMIN_ACCESS_CODE`.
- **Frontend & Admin (Vercel)**: `VITE_API_URL` (defaults to `https://food-delivery-app-backend-aqwm.onrender.com` in production and `http://localhost:4000` locally).
