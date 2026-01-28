# Mini CRM Backend

A production-quality REST API backend system built with NestJS, PostgreSQL, and Prisma. This system features JWT authentication, role-based authorization (ADMIN/EMPLOYEE), and comprehensive CRUD operations for Users, Customers, and Tasks.

## 🚀 Features

- **Authentication Module**: Secure user registration and login with JWT-based authentication
- **Users Module**: Admin-only user management with role updates
- **Customers Module**: Full CRUD operations with pagination and search
- **Tasks Module**: Task management linked to customers and assigned to employees
- **Role-Based Access Control**: ADMIN and EMPLOYEE roles with granular permissions
- **API Documentation**: Complete Swagger documentation with JWT testing support
- **Input Validation**: DTO validation using class-validator and class-transformer
- **Secure Passwords**: bcrypt hashing for all passwords

## 🛠️ Tech Stack

- **Framework**: NestJS (TypeScript)
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT (JSON Web Tokens)
- **Documentation**: Swagger (@nestjs/swagger)
- **Validation**: class-validator, class-transformer
- **Password Hashing**: bcrypt

## 📋 Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- PostgreSQL (v14 or higher)
- Docker (optional, for containerized setup)

## 🔧 Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd mini-crm-backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Environment Setup

Copy the example environment file and update with your configuration:

```bash
cp .env.example .env
```

Update the `.env` file with your PostgreSQL credentials:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/mini_crm_db?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
JWT_EXPIRES_IN="24h"
PORT=3000
```

### 4. Database Setup

#### Create the database

```bash
# Using psql
psql -U postgres
CREATE DATABASE mini_crm_db;
\q
```

#### Run Prisma migrations

```bash
# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init

# (Optional) View database in Prisma Studio
npx prisma studio
```

### 5. Start the server

```bash
# Development mode
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

## 🐳 Docker Setup (Optional)

### Using Docker Compose

```bash
# Start all services (PostgreSQL + NestJS)
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## 📚 API Documentation

Once the server is running, access the Swagger documentation at:

```
http://localhost:3000/api
```

### Testing Protected Routes in Swagger

1. Register a new user or login with existing credentials
2. Copy the `accessToken` from the response
3. Click the "Authorize" button in Swagger UI
4. Enter the token in the format: `Bearer <your-token>`
5. Now you can test all protected endpoints

## 🔑 API Endpoints

### Authentication

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/auth/register` | Register a new user | Public |
| POST | `/auth/login` | Login and get JWT token | Public |

### Users (Admin Only)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/users` | Get all users | ADMIN |
| GET | `/users/:id` | Get user by ID | ADMIN |
| PATCH | `/users/:id` | Update user role | ADMIN |

### Customers

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/customers` | Create customer | ADMIN |
| GET | `/customers` | Get all customers (paginated) | ADMIN, EMPLOYEE |
| GET | `/customers/:id` | Get customer by ID | ADMIN, EMPLOYEE |
| PATCH | `/customers/:id` | Update customer | ADMIN |
| DELETE | `/customers/:id` | Delete customer | ADMIN |

### Tasks

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/tasks` | Create task | ADMIN |
| GET | `/tasks` | Get tasks | ADMIN (all), EMPLOYEE (own) |
| GET | `/tasks/:id` | Get task by ID | ADMIN, EMPLOYEE (own) |
| PATCH | `/tasks/:id/status` | Update task status | ADMIN (all), EMPLOYEE (own) |

## 📝 Example curl Commands

### Register Admin User

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin User",
    "email": "admin@example.com",
    "password": "password123",
    "role": "ADMIN"
  }'
```

### Register Employee User

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Employee User",
    "email": "employee@example.com",
    "password": "password123",
    "role": "EMPLOYEE"
  }'
```

### Login

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "password123"
  }'
```

### Get All Users (Admin)

```bash
curl -X GET http://localhost:3000/users \
  -H "Authorization: Bearer <your-jwt-token>"
```

### Create Customer (Admin)

```bash
curl -X POST http://localhost:3000/customers \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-jwt-token>" \
  -d '{
    "name": "Acme Corporation",
    "email": "contact@acme.com",
    "phone": "+1234567890",
    "company": "Acme Inc."
  }'
```

### Get Customers with Pagination

```bash
curl -X GET "http://localhost:3000/customers?page=1&limit=10&search=acme" \
  -H "Authorization: Bearer <your-jwt-token>"
```

### Create Task (Admin)

```bash
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-jwt-token>" \
  -d '{
    "title": "Follow up with customer",
    "description": "Schedule a call to discuss the proposal",
    "assignedTo": "<employee-user-id>",
    "customerId": "<customer-id>",
    "status": "PENDING"
  }'
```

### Update Task Status

```bash
curl -X PATCH http://localhost:3000/tasks/<task-id>/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-jwt-token>" \
  -d '{
    "status": "IN_PROGRESS"
  }'
```

## 🧪 Running Tests

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 📁 Project Structure

```
mini-crm-backend/
├── prisma/
│   └── schema.prisma          # Database schema
├── src/
│   ├── auth/                  # Authentication module
│   │   ├── decorators/        # Custom decorators
│   │   ├── dto/               # Data transfer objects
│   │   ├── guards/            # Auth guards
│   │   ├── strategies/        # JWT strategy
│   │   ├── auth.controller.ts
│   │   ├── auth.module.ts
│   │   └── auth.service.ts
│   ├── customers/             # Customers module
│   │   ├── dto/
│   │   ├── customers.controller.ts
│   │   ├── customers.module.ts
│   │   └── customers.service.ts
│   ├── prisma/                # Prisma service
│   │   ├── prisma.module.ts
│   │   └── prisma.service.ts
│   ├── tasks/                 # Tasks module
│   │   ├── dto/
│   │   ├── tasks.controller.ts
│   │   ├── tasks.module.ts
│   │   └── tasks.service.ts
│   ├── users/                 # Users module
│   │   ├── dto/
│   │   ├── users.controller.ts
│   │   ├── users.module.ts
│   │   └── users.service.ts
│   ├── app.controller.ts
│   ├── app.module.ts
│   ├── app.service.ts
│   └── main.ts
├── test/                      # Test files
├── .env                       # Environment variables
├── .env.example               # Example environment file
├── docker-compose.yml         # Docker compose configuration
├── Dockerfile                 # Docker configuration
├── package.json
├── README.md
└── tsconfig.json
```

## 🔒 Security Features

- **JWT Authentication**: All protected routes require valid JWT tokens
- **Password Hashing**: bcrypt with salt rounds for secure password storage
- **Role-Based Access Control**: Granular permissions for ADMIN and EMPLOYEE roles
- **Input Validation**: Comprehensive DTO validation for all inputs
- **Unique Constraints**: Enforced uniqueness on email and phone fields

## 📊 HTTP Status Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request - Validation failed |
| 401 | Unauthorized - Invalid or missing token |
| 403 | Forbidden - Role violation |
| 404 | Not Found - Resource not found |
| 409 | Conflict - Duplicate entry |
| 500 | Internal Server Error |

## 👤 Author

Built as part of the Backend Intern Assignment for Prysm Labs.

## 📄 License

This project is licensed under the MIT License.
