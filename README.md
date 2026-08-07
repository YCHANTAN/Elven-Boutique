# 🌸 Elven Boutique - Premium Flower Shop & Management System

> **Elven Boutique** is a full-stack e-commerce application for a flower shop. Designed with an emphasis on **elegance, simplicity, and natural aesthetics**, the application features a **Customer Storefront**, an **Admin Management Dashboard**, a **TypeScript REST API**, and a **PostgreSQL Database** powered by **Prisma ORM**.

---

## 📋 Table of Contents
- [📸 Application Screenshots](#-application-screenshots)
  - [Customer Storefront Experience](#-customer-storefront-experience)
  - [Admin Dashboard & Store Operations](#-admin-dashboard--store-operations)
  - [Responsive Mobile Views](#-responsive-mobile-views)
- [✨ Key Features](#-key-features)
  - [Customer Storefront](#customer-storefront)
  - [Admin Dashboard](#admin-dashboard)
  - [System Behavior & Real-time Sync](#system-behavior--real-time-sync)
- [🛠️ Tech Stack](#️-tech-stack)
- [📁 Project Architecture](#-project-architecture)
- [🔑 Credentials & URLs](#-credentials--urls)
- [🚀 Installation & Setup Guide](#-installation--setup-guide)
  - [Prerequisites](#prerequisites)
  - [1. Clone & Setup Backend](#1-clone--setup-backend)
  - [2. Database Migration & Seeding](#2-database-migration--seeding)
  - [3. Setup & Run Frontend](#3-setup--run-frontend)
- [🔄 System Flow & Business Logic](#-system-flow--business-logic)
- [📋 Assessment Requirements Checklist](#-assessment-requirements-checklist)

---

## 📸 Application Screenshots

### 🛍️ Customer Storefront Experience

| Home / Landing | Flower Selection & Catalog |
| :---: | :---: |
| ![Storefront Home](screenshots/desktop/Customer/Customer-Main.png) | ![Flower Catalog](screenshots/desktop/Customer/Customer-FlowerSelection.png) |

| Product Details & Customization | Shopping Cart |
| :---: | :---: |
| ![Product Details](screenshots/desktop/Customer/Customer-FlowerDetails.png) | ![Shopping Cart](screenshots/desktop/Customer/Customer-Cart.png) |

| Checkout Details Form | Order Confirmation Modal |
| :---: | :---: |
| ![Checkout Details](screenshots/desktop/Customer/Customer-CheckoutDetails.png) | ![Order Confirmed](screenshots/desktop/Customer/Customer-OrderConfirmed.png) |

| Order Tracking Timeline | PDF Receipt Export |
| :---: | :---: |
| ![Order Tracking](screenshots/desktop/Customer/Customer-Track.png) | ![Customer Receipt PDF](screenshots/desktop/Customer/Customer-Receipt.png) |

| Our Story & Brand Vision |
| :---: |
| ![Our Story](screenshots/desktop/Customer/Customer-CompanyStory.png) |

---

### 🛡️ Admin Dashboard & Store Operations

| Portal Authentication | Dashboard Analytics & Revenue Graph |
| :---: | :---: |
| ![Admin Login](screenshots/desktop/Admin/Admin-Login.png) | ![Admin Dashboard](screenshots/desktop/Admin/Admin-Dashboard.png) |

| Inventory & Stock Management | Category Management |
| :---: | :---: |
| ![Admin Products](screenshots/desktop/Admin/Admin-Products.png) | ![Admin Categories](screenshots/desktop/Admin/Admin-Categories.png) |

| Order Sales Log & Status Updates | Customer CRM Records |
| :---: | :---: |
| ![Admin Orders](screenshots/desktop/Admin/Admin-Orders.png) | ![Admin Customers](screenshots/desktop/Admin/Admin-Customers.png) |

---

### 📱 Responsive Mobile Views

| Customer Storefront Mobile | Admin Dashboard Mobile |
| :---: | :---: |
| ![Customer Mobile View](screenshots/mobile/Customer.jpg) | ![Admin Mobile View](screenshots/mobile/Admin.jpg) |

---

## ✨ Key Features

### Customer Storefront
* **Home Page**: Features the Elven Boutique logo, a responsive navigation bar, a hero banner, curated flower categories, featured arrangements, brand value pillars, and a footer with store contact details and social links.
* **Product Catalog**:
  * Displays 10+ floral arrangements with high-resolution photography.
  * Real-time search by bouquet or flower name.
  * Dynamic category filtering (Roses, Tulips, Lilies, Sunflowers, Orchids, Mixed Bouquets, etc.).
  * Price sorting (Low to High / High to Low).
  * Real-time stock status badges (`In Stock` vs `Out of Stock`).
* **Product Details**: Detailed view featuring high-res imagery, botanical description, stock indicators, dynamic quantity selector, instant add to cart, and a curated list of related floral arrangements.
* **Shopping Cart**:
  * Persistent shopping cart retained in `localStorage` across page reloads.
  * Dynamic quantity updates and item removal.
  * Subtotal and total breakdown.
* **Checkout & PDF Receipt**:
  * Customer detail collection (Name, Email, Phone, Delivery Address, Order Notes) with type-safe Zod validation.
  * Flexible payment options: Cash on Delivery (COD), E-Wallet, and Bank Transfer.
  * Instant order summary modal with an **Download PDF Receipt** feature.
* **Order Tracking**:
  * Order lookup by Order Number.
  * Interactive tracking timeline (`Pending` ➔ `Confirmed` ➔ `Preparing` ➔ `Shipped` ➔ `Completed`).
  * Instant PDF receipt re-downloading.

### Admin Dashboard
* **Authentication**: Secure admin login with JWT tokens and protected route guards.
* **Overview Analytics**:
  * Real-time metric cards: Total Products, Total Orders, Pending Orders, Completed Orders, Total Customers, and Lifetime Sales.
  * Interactive 7-Day Revenue Sales Chart.
  * **Sales Report PDF Export**: Generates and downloads a comprehensive PDF sales report with date range filters.
* **Product Management**:
  * Complete CRUD (Create, Read, Update, Delete) capabilities with image URL preview and stock management.
  * Product status toggles: `Active`, `Inactive`, and `Out of Stock`.
  * Safe soft-deletion with interactive confirmation dialogs.
* **Category Management**:
  * Create, view, edit, and remove product categories.
  * **Safety Validation**: Blocks deletion of categories that currently contain active products and alerts the admin.
* **Order Management**:
  * Tabular order log with customer details, order date, total amount, payment method, and current status.
  * Status updates (`Pending`, `Confirmed`, `Preparing`, `Shipped`, `Completed`, `Cancelled`).
  * **Automated Restocking**: Marking an order as `Cancelled` automatically returns ordered item quantities to inventory stock.
* **Customer Management (CRM)**:
  * Customer database view recording customer name, email, phone number, total completed orders count, and lifetime spending value.

### System Behavior & Real-time Sync
* **Immediate Reflection**: Admin catalog modifications (adding items, price edits, status updates) immediately sync with the customer storefront.
* **Inventory Control**: Items marked `INACTIVE` or with stock `0` automatically adapt in the customer catalog.

---

## 🛠️ Tech Stack

| Category | Technology | Description |
| :--- | :--- | :--- |
| **Frontend** | React 19 + TypeScript | Component-driven UI framework with strict typing |
| **Build Tool** | Vite | Lightning-fast web application bundler |
| **Styling** | Tailwind CSS v3 | Custom typography, soft forest green & cream design system |
| **Routing** | React Router v7 | Client-side routing and protected layout routes |
| **State & Fetching** | TanStack Query v5 | Server-state management, caching, and background refetching |
| **Form & Validation** | React Hook Form + Zod | Schema-based client-side form validation |
| **Icons & Motion** | Lucide React + Framer Motion | Minimalist vector icons and micro-animations |
| **PDF Generation** | jsPDF + autoTable | Client-side PDF generation for receipts and sales reports |
| **Backend** | Node.js + Express + TS | Type-safe RESTful API services |
| **ORM** | Prisma ORM | Data modeling, migrations, and type-safe database queries |
| **Database** | PostgreSQL / Supabase | Relational database management system with connection pooling |
| **Auth** | JWT + Bcryptjs | Password hashing and bearer token authentication |

---

## 📁 Project Architecture

```
ElvenBoutique/
├── backend/
│   ├── src/
│   │   ├── controllers/      # REST API route handlers
│   │   ├── middleware/       # JWT auth & Zod request validation
│   │   ├── prisma/           # Schema, migrations, and seed scripts
│   │   ├── repositories/     # Database access layer
│   │   ├── routes/           # Express router declarations
│   │   ├── services/         # Core business logic
│   │   ├── types/            # Express & domain TypeScript interfaces
│   │   ├── utils/            # JWT & password helper utilities
│   │   └── app.ts            # Express application entrypoint
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── assets/           # Logos & high-quality flower photography
│   │   ├── components/       # Reusable UI components & BackButton
│   │   ├── context/          # Auth, Cart, and Toast Context Providers
│   │   ├── hooks/            # Custom React hooks
│   │   ├── layouts/          # Root navigation & Admin layout wrappers
│   │   ├── pages/            # Customer storefront & Admin management pages
│   │   ├── services/         # Axios API HTTP client
│   │   ├── types/            # Frontend TypeScript definitions
│   │   └── utils/            # PDF generation utilities
│   └── package.json
│
├── screenshots/              # Desktop & mobile application preview images
│   ├── desktop/
│   │   ├── Customer/         # Storefront workflow screenshots
│   │   └── Admin/            # Admin management dashboard screenshots
│   └── mobile/               # Mobile viewport screenshots
│
├── PROJECT_REQUIREMENTS.md   # Requirement specification document
├── AGENTS.md                 # Design language & project rules
└── README.md                 # Project documentation
```

---

## 🔑 Credentials & URLs

### Environment URLs
* **Customer Website**: [http://localhost:5173](http://localhost:5173)
* **Admin Dashboard**: [http://localhost:5173/admin](http://localhost:5173/admin)
* **Backend REST API**: [http://localhost:5000/api](http://localhost:5000/api)

### Admin Credentials
* **Email:** `admin@elvenboutique.com`
* **Password:** `admin123`

---

## 🚀 Installation & Setup Guide

### Prerequisites
* **Node.js**: `v18.0.0` or higher
* **PostgreSQL**: Local database instance or Supabase cloud instance

---

### 1. Clone & Setup Backend

Navigate to the backend directory and install dependencies:

```bash
cd backend
npm install
```

Configure your environment variables in `backend/.env` (you can copy `backend/.env.example`):

```env
PORT=5000
# Replace with your own PostgreSQL or Supabase credentials:
DATABASE_URL="postgresql://<username>:<password>@localhost:5432/<database_name>?schema=public"
JWT_SECRET="elven_boutique_secret_key_2026"
NODE_ENV="development"
```

> **Note on Custom Database Usage**: Prisma ORM dynamically reads `DATABASE_URL` from `backend/.env`. You can use any PostgreSQL database instance (local PostgreSQL server, Supabase, Neon, Railway, Docker container, etc.). Running `npx prisma migrate dev` will automatically initialize all required tables, relations, and enums on your target database.

---

### 2. Database Migration & Seeding

Execute Prisma migrations to generate the database schema and populate initial categories, products, and admin credentials:

```bash
# Run database migrations
npx prisma migrate dev --name init

# Seed initial categories, products, and admin profile
npm run prisma:seed
```

Start the backend development server:

```bash
npm run dev
```

*The API server will start on [http://localhost:5000](http://localhost:5000).*

---

### 3. Setup & Run Frontend

Open a new terminal, navigate to the `frontend` directory, install dependencies, and start Vite:

```bash
cd frontend
npm install
npm run dev
```

*The customer website will be live on [http://localhost:5173](http://localhost:5173).*

---

## 🔄 System Flow & Business Logic

```
+-------------------+             +------------------+             +--------------------+
|  Customer Store   |             |   Express API    |             |  PostgreSQL DB     |
| (React / Vite)    |             |  (Node / TS)     |             |  (Prisma ORM)      |
+---------+---------+             +--------+---------+             +---------+----------+
          |                                |                                 |
          | --- 1. Browse & Order -------> | --- Create Order Transaction -> |
          |                                |                                 |
          | <--- 2. Receive Confirmation - | <--- Updated Stock & CRM ----- |
          |                                |                                 |
          |                                |                                 |
+---------v---------+                      |                                 |
|  Admin Dashboard  | <--- 3. Realtime ----|                                 |
| (Management Logs) |      Order Logs      |                                 |
+-------------------+                      |                                 |
```

1. **Product Availability**: When an admin toggles a product to `INACTIVE`, the API filters out the product from public queries. When stock reaches `0`, it switches to `OUT_OF_STOCK` automatically.
2. **Order & Inventory Transaction**: Submitting an order creates an order record, decrements stock atomically, and creates or updates a Customer profile based on their email address.
3. **Cancellation Restock**: Cancelling an order via the admin panel triggers a database transaction that returns item quantities to active stock.

---

## 📋 Assessment Requirements Checklist

- [x] **Customer Home Page**: Logo, Navbar, Hero Banner, Categories, Featured Bouquets, Footer.
- [x] **Product Listing**: 10+ items, Search, Category filter, Price sort, Responsive grid.
- [x] **Product Details**: Photo, description, stock status, quantity picker, related items.
- [x] **Shopping Cart**: Real-time quantity updates, persistent state in `localStorage`.
- [x] **Checkout & Receipts**: Detail collection form, multi-payment options, downloadable PDF receipts.
- [x] **Order Tracking**: Order lookup by ID, status timeline, PDF re-download.
- [x] **Admin Authentication**: JWT login with pre-configured admin account.
- [x] **Admin Dashboard**: Overview metrics (Products, Orders, Customers, Revenue), 7-day sales graph.
- [x] **Product Management**: Full CRUD, stock control, active/inactive toggles, confirm dialogs.
- [x] **Category Management**: Category CRUD, deletion guard for active product assignment.
- [x] **Order Management**: Order tabular log, status state machine, cancellation restocking.
- [x] **Customer Management**: CRM table with completed orders and total purchase tracking.
- [x] **PDF Exports**: Instant downloadable customer PDF receipts & admin PDF sales reports.
