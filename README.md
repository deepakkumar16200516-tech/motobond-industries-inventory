# Motobond Industries — Automotive Adhesive Tape Inventory Management System

Full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) application built for **Motobond Industries**, a Tier 1 & Tier 2 automotive adhesive tape supplier managing 200+ tape SKUs with roll-level length traceability.

## Architecture Overview

- **Backend (`server/`)**: Node.js + Express.js + Mongoose ODM with Helmet, Compression, CORS, and Morgan.
- **Frontend (`client/`)**: React 18 + Vite + Tailwind CSS + React Router v6 + Recharts + Lucide Icons.
- **Database**: MongoDB with 5 collections: `products`, `rolls`, `vendors`, `transactions`, and `enquiries`.

## Key Features

### 1. Company Landing Page (`/`)
- B2B industrial showcase for **Motobond Industries** covering company overview, 8 automotive tape categories, industries served, operational capabilities, and a live technical enquiry form persisted to MongoDB.
- SEO-ready: semantic meta tags, Open Graph metadata, JSON-LD `Organization` schema, `public/sitemap.xml`, `public/robots.txt`, Google Search Console meta tag, and Google Analytics (GA4) snippet.

### 2. Employee Operations Portal (`/employee`) — Direct Access (No Login)
- **Inventory View**: Search 200+ tape products by name, SKU, or brand; filter by category; view available roll counts and total remaining metres.
- **Individual Roll Inspector**: View every roll's unique `rollId` (`MB-R...`), original length, remaining length, vendor, batch, and mark damaged/unusable rolls to exclude them from available stock.
- **Add New Stock**: Receive bulk rolls from any vendor; automatically generates unique Roll IDs and logs `receipt` transactions.
- **Tape Cutting / Stock Reduction**: Select a product and individual roll, enter cut length in metres, preview remaining length in real time, enforce strict validation preventing cuts beyond available roll length, and retain partial rolls on the shelf.
- **Stock History**: Filterable audit log of all `receipt`, `cut`, and `damage` movements with timestamps and operator/reference details.

### 3. Admin Portal (`/admin`) — Direct Access (No Login)
- **Executive Dashboard**: Real-time KPIs (Active Products, Available Rolls, Total Metres, Inventory Value, Low-Stock Alerts) + Recharts visualizations for category distribution and 7-day movement trends.
- **Product Management**: Add, edit, and activate/deactivate products across 200+ SKUs with full technical specs (width, thickness, brand, standard roll length, purchase/selling price, minimum stock threshold).
- **Vendor Management**: Manage suppliers and inspect vendor-wise purchase history and supplied products.
- **Low-Stock Alerts**: Dedicated alert view highlighting products below their minimum stock threshold.

## Local Setup & Execution

### Prerequisites
- Node.js v18+ and npm
- MongoDB (local Community Server or MongoDB Atlas connection string)

### 1. Backend Setup
```bash
cd server
npm install
cp .env.example .env
# Edit .env and set MONGODB_URI if using MongoDB Atlas
```

Seed the database with **205 automotive tape products**, **10 vendors**, **~750+ individual rolls**, and **transaction history**:
```bash
npm run seed
```

Start the Express API server (`http://localhost:5000`):
```bash
npm run dev
```

### 2. Frontend Setup
```bash
cd client
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173` in your browser.

## Deploying the API to Vercel

Create a separate Vercel project for the backend, set its root directory to `server/`, and select the Express framework preset. Vercel serves the Express application exported by `src/index.js`; MongoDB connections are reused within warm function instances.

Set these Vercel environment variables:

- `MONGODB_URI`: your MongoDB Atlas connection string
- `CLIENT_URL`: the deployed frontend URL (comma-separated if allowing multiple origins)

The backend health check is available at `/api/health`. Keep the frontend's `VITE_API_URL` set to the deployed backend URL ending in `/api`.

## API Endpoints Summary

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health check |
| `GET` | `/api/inventory` | Paginated products with aggregated roll counts & total metres |
| `GET` | `/api/inventory/:productId/rolls` | Individual rolls for a product |
| `POST` | `/api/inventory/stock` | Receive new bulk rolls & log receipt transactions |
| `POST` | `/api/inventory/cut` | Deduct cut length from a specific roll with validation |
| `PATCH` | `/api/inventory/rolls/:rollId/damage` | Mark a roll damaged & exclude from available stock |
| `PATCH` | `/api/inventory/rolls/:rollId/adjust` | Adjust remaining roll length & log adjustment transaction |
| `GET` | `/api/inventory/history` | Paginated stock movement history |
| `GET/POST/PUT/PATCH` | `/api/products` | Product CRUD & activation toggle |
| `GET/POST/PUT` | `/api/vendors` | Vendor CRUD & purchase history (`/api/vendors/:id`) |
| `GET` | `/api/admin/dashboard` | KPIs, low-stock alerts, category & trend analytics |
| `POST/GET` | `/api/enquiries` | Technical enquiry submission & listing |
