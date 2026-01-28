npm install
npm run dev
# Mini CRM Project - Startup Guide

This guide explains how to set up and start both the backend and frontend for the Mini CRM project.

---

## Prerequisites
- **Node.js** (v18 or higher recommended)
- **npm** (v9 or higher)
- **PostgreSQL** (v14 or higher)

---

## 1. Backend Setup

### 1.1. Navigate to the Backend Directory
```
cd mini-crm-backend
```

### 1.2. Install Dependencies
```
npm install
```

### 1.3. Environment Variables
- Copy `.env.example` to `.env`:
  - On Windows:
    - Manually copy or use: `copy .env.example .env`
  - On Mac/Linux:
    - `cp .env.example .env`
- Edit `.env` and set your PostgreSQL connection string and JWT secret:
  - Example:
    ```env
    DATABASE_URL="postgresql://postgres:password@localhost:5432/minicrm"
    JWT_SECRET="your_jwt_secret"
    ```

### 1.4. Database Migration (Prisma)
- Ensure PostgreSQL is running and the credentials in `.env` are correct.
- Run Prisma migrations to set up the database schema:
```
npx prisma migrate dev --name init
```

### 1.5. Start the Backend Server
```
npm run start:dev
```
- The backend will be available at: [http://localhost:3001](http://localhost:3001)

### 1.6. Swagger API Documentation
- Access the Swagger UI at: [http://localhost:3001/api](http://localhost:3001/api)

### 1.7. Postman Collection / Example curl Commands
- Import the provided Postman collection:
  - File: `mini-crm-backend/MiniCRM.postman_collection.json`
- Or use curl, for example:
  ```sh
  curl -X POST http://localhost:3001/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"admin@example.com","password":"yourpassword"}'
  ```

---

## 2. Frontend Setup

### 2.1. Navigate to the Frontend Directory
```
cd ../mini-crm-frontend
```

### 2.2. Install Dependencies
```
npm install
```

### 2.3. Environment Variables
- Copy `.env.example` to `.env.local`:
  - On Windows:
    - Manually copy or use: `copy .env.example .env.local`
  - On Mac/Linux:
    - `cp .env.example .env.local`
- Edit `.env.local` and set the API URL:
  - Example:
    ```env
    NEXT_PUBLIC_API_URL=http://localhost:3001
    ```

### 2.4. Start the Frontend Server
```
npm run dev
```
- The frontend will be available at: [http://localhost:3000](http://localhost:3000)

---

## 3. Additional Notes
- Ensure both servers are running for full functionality.
- For API testing, use the Swagger docs or the included Postman collection (`mini-crm-backend/MiniCRM.postman_collection.json`).
- For production, review and update environment variables and security settings.

---

**Project Structure:**
- `mini-crm-backend/` — NestJS backend (API, DB, Auth, Docs)
- `mini-crm-frontend/` — Next.js frontend (UI, Auth, Dashboard)

---

For any issues, check the logs in each terminal or review the README files in each subdirectory for more details.
