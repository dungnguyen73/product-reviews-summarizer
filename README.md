# Product Reviews Summarizer 🚀

A professional AI-powered monorepo application that aggregates, manages, and leverages Large Language Models (LLMs) to automatically summarize product reviews with smart caching. Built using a modern, scalable layered architecture with TypeScript, Express 5, Prisma, React 19, and Vite.

---

## 🛠️ Tech Stack & Key Technologies

### **Edge AI Summarization Flow:**

Review summarization is executed directly inside the user's browser using ONNX runtime, then permanently cached in the backend PostgreSQL database:

![Edge AI Diagram](./frontend/public/diagram.png)

### **Monorepo Management**

- **NPM Workspaces**: Centralized dependency management and easy orchestration of multiple packages (`frontend` and `backend`).

### **Backend (`/backend`)**

- **Express 5**: A minimalist and robust web framework for Node.js, utilizing Express 5's improved error handling and route matching.
- **TypeScript**: Type-safe development with modern module resolution.
- **Prisma ORM**: A next-generation Node.js and TypeScript ORM for easy schema modeling and migrations.
- **PostgreSQL (Neon Postgres)**: Fully serverless Postgres database with pooled and direct connection support.
- **Zod**: Type-safe schema declaration and request validation.

### **Frontend (`/frontend`)**

- **React 19**: Leveraging the latest React features and optimizations.
- **Vite**: Rapid local development build server and optimized bundler.
- **TypeScript**: Strict type-checking across frontend components and interfaces.

---

## 📂 Project Directory Structure

```
product-reviews-summarizer/
├── package.json              # Monorepo configuration and workspace scripts
├── bun.lock / package-lock   # Global lockfiles
├── backend/                  # Node.js + Express 5 Backend Service
│   ├── prisma/               # Prisma Database Schema and Migrations
│   ├── src/
│   │   ├── config/           # App configuration and environment variables
│   │   ├── controllers/      # Route controllers (Request/Response mapping)
│   │   ├── errors/           # Custom AppError models and HTTP exceptions
│   │   ├── lib/              # Shared library clients (e.g., Prisma singleton)
│   │   ├── middleware/       # Custom Express middlewares (errorHandler, validator)
│   │   ├── repositories/     # Data access layer (Prisma queries)
│   │   ├── routes/           # Express API Route endpoints definition
│   │   ├── schemas/          # Zod validation schemas
│   │   ├── services/         # Business logic layer (LLM Integration, logic rules)
│   │   ├── types/            # Shared TypeScript type definitions
│   │   ├── app.ts            # App initialization logic (middleware setup)
│   │   └── index.ts          # Server entry point (app.listen)
│   ├── tsconfig.json
│   └── package.json
└── frontend/                 # Vite + React 19 Frontend Web Application
    ├── public/               # Static public assets
    ├── src/
    │   ├── assets/           # Frontend media assets (images, logos)
    │   ├── App.tsx           # Main React component
    │   ├── main.tsx          # React application entry point
    │   └── index.css         # Styling system
    ├── tsconfig.json
    └── package.json
```

---

## 🏛️ Architecture & Clean Code Design

The backend is built using a strict **Layered Architecture (Repository-Service-Controller-Route)** to ensure decoupling, easy testability, and high maintainability:

```mermaid
flowchart TB
  client[Web Browser / Client]
  routes[Routes Layer]
  middleware[Validation & Middlewares]
  ctrl[Controllers Layer]
  svc[Services Layer]
  repo[Repositories Layer]
  prismaLib[Prisma Singleton]
  db[(Neon Postgres Database)]

  client --> routes
  routes --> middleware
  middleware --> ctrl
  ctrl --> svc
  svc --> repo
  repo --> prismaLib
  prismaLib --> db
```

### **Architectural Layers & Responsibilities:**

1. **Routes Layer**: Purely defines HTTP endpoints, mounting controllers, and validation middlewares.
2. **Middleware (Validation) Layer**: Uses `Zod` to safely validate `query`, `params`, and `body`. Validated, strictly-typed data is seamlessly injected into `res.locals.validated` for the controller to use, bypassing untyped and mutable `req` fields.
3. **Controllers Layer**: Extracts validated parameters, interacts with the Service Layer, maps response wrappers, and delegates errors to global express error handlers using `next(error)`.
4. **Services Layer**: Core Business Logic. This is where validations occur (e.g., product exists check, rating range 1-5 validation, LLM summarization triggering, and summary expiry caching logic).
5. **Repositories Layer**: Data Access Layer. Implements selective Prisma query actions, preventing N+1 problems and selecting only required fields.




---

## 🗄️ Database Schema & Cache Logic

The PostgreSQL database (powered by Neon) is composed of three primary relational models:

```prisma
model Product {
  id          String    @id @default(cuid())
  name        String    @db.VarChar(255)
  description String?   @db.VarChar(1000)
  price       Decimal   @db.Decimal(12, 2)
  reviews     Review[]
  summaries   Summary[]
}

model Review {
  id        String   @id @default(cuid())
  author    String?  @db.VarChar(255)
  rating    Int?     @db.SmallInt
  content   String   @db.Text
  summary   String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  productId String
  product   Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
}

model Summary {
  id          Int      @id @default(autoincrement())
  productId   String   @unique
  product     Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
  content     String
  generatedAt DateTime @default(now())
  expiresAt   DateTime
}
```

- **Smart Cache Logic**: AI-generated summaries in `Summary` have an `expiresAt` timestamp. When `GET /api/products/:productId/summary` is requested, the system automatically checks if a summary exists and whether it is expired. If expired, the cache is invalidated, and a new summary can be triggered via `POST /api/products/:productId/reviews/summarize` which handles LLM updates.

---

## 🚀 Getting Started

### **1. Prerequisites**

Ensure you have `Node.js` installed (version 18+ recommended) and a running PostgreSQL instance (or Neon Postgres cloud database).

### **2. Setup Environment Variables**

Inside `/backend`, copy `.env.example` to `.env`:

```bash
cp backend/.env.example backend/.env
```

Fill in the pooled connection as `DATABASE_URL` and direct connection as `DIRECT_URL`.

### **3. Install Dependencies**

From the root of the workspace, run:

```bash
npm install
```

### **4. Database Setup**

Prepare your database using the workspace shortcut scripts:

```bash
# Generate Prisma Client
npm run db:generate

# Run DB Migrations
npm run db:migrate
```

### **5. Run Applications**

You can run both frontend and backend developments independently:

- **To run backend in development mode (with Hot Reload):**
  ```bash
  npm run dev:backend
  ```
- **To run frontend React application:**
  ```bash
  npm run dev:frontend
  ```

---

## 📖 API Reference

A professional, comprehensive breakdown of endpoints, request and response types, validation rules, and standard wrapper envelopes can be found in:
👉 **[API_DOCS.md](./backend/API_DOCS.md)**
