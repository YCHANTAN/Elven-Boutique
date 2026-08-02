# Elven Boutique - Full-Stack Flower Shop

Elven Boutique is an elegant, full-stack, premium e-commerce flower shop application. The platform consists of a **Customer Website**, an **Admin Dashboard**, a **REST API Backend**, and a **PostgreSQL Database** linked via **Prisma ORM**.

The project is built around a calm, premium, warm, and natural aesthetic, using a soft forest green and cream color palette, minimal interface design, and subtle animations.

---

## 🛠️ Tech Stack

### Frontend
- **React 19** with **TypeScript** & **Vite**
- **Tailwind CSS v3** (Custom color schemes and components)
- **React Router v7** (Declarative routing)
- **Axios** (REST client)
- **React Hook Form** + **Zod** (Form rendering and type-safe validation)
- **TanStack Query v5** (Async state caching and mutations)
- **Lucide React** (Subtle UI icons)

### Backend
- **Node.js** with **Express** & **TypeScript**
- **Prisma ORM** (Database client, migrations, and seeding)
- **Bcryptjs** (Password hashing)
- **Jsonwebtoken** (JWT session validation)
- **Zod** (Request body verification)

### Database
- **PostgreSQL** (Active local instance)

---

## 🔑 Admin Credentials
For testing the Admin Dashboard and restricted endpoints, use the following pre-seeded credentials:
- **Email:** `admin@elvenboutique.com`
- **Password:** `admin123`

---

## 🚀 Setup & Installation Instructions

### Prerequisites
1. **Node.js** (v18+)
2. **PostgreSQL** (Ensure the service is running)

---

### Step 1: Clone & Navigate
```bash
git clone <repository-url>
cd ElvenBoutique
```

### Step 2: Database & Backend Configuration
1. Open the `/backend` folder.
2. The project connects to a local PostgreSQL database. The connection string is pre-configured in `backend/.env`:
   ```env
   PORT=5000
   DATABASE_URL="postgresql://postgres:october202004@localhost:5432/elven_boutique?schema=public"
   JWT_SECRET="elven_boutique_secret_key_2026"
   NODE_ENV="development"
   ```
3. Install dependencies:
   ```bash
   cd backend
   npm install
   ```
4. Run migrations to create tables:
   ```bash
   npx prisma migrate dev --name init
   ```
5. Seed the database with initial products, categories, and the administrator profile:
   ```bash
   npm run prisma:seed
   ```
6. Start the API server:
   ```bash
   npm run dev
   ```
   *The backend will be running at [http://localhost:5000](http://localhost:5000).*

---

### Step 3: Frontend Configuration & Run
1. Open a new terminal window and navigate to the `/frontend` directory.
2. Install client dependencies:
   ```bash
   cd frontend
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to the local URL (usually `http://localhost:5173`).

---

## 🔄 System Flow Explanation

The platform connects the customer and admin interfaces in a real-time responsive workflow through the API and database:

1. **Flower Visibility & Inactivity:**
   - When an administrator marks a product as `INACTIVE` in the admin panel, the backend updates the product status, and the product immediately disappears from the customer listing.
   - Newly created products are fetched on-demand and appear instantly on the store page.

2. **Stock Adjustments & Out of Stock:**
   - Placing an order decreases product stock levels in a transaction. If stock reaches `0`, the product status changes to `OUT_OF_STOCK` and is styled as "Out of Stock" (un-orderable) in the storefront.
   - If an order is marked as `CANCELLED` by an admin, the backend executes a transaction to return the ordered quantity back to the inventory stock and re-activates the item.

3. **Order Placements & Dashboards:**
   - Placing an order instantly records customer profiles (grouped by email in CRM).
   - Recent orders and dashboard sales statistics (aggregating total earnings, completed/pending/cancelled status counts) update instantly.
   - SVG graphs on the dashboard query metrics for the last 7 days to visualize revenue growth.

4. **Order Tracking:**
   - Customers receive an order number upon guest checkout.
   - Pasting this order number in the "Track Order" page pulls the order items, delivery specifications, and renders a status timeline (Pending -> Confirmed -> Preparing -> Shipped -> Completed).
   - Logged-in customers can also see their complete tracking history.
