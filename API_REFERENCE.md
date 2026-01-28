# Mini CRM API Reference & Example Requests

This document lists the main API endpoints for the Mini CRM backend, with example curl commands for each. You can also use the included Postman collection for easy import and testing.

---

## Authentication

### Register
```
curl -X POST http://localhost:3001/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"yourpassword","name":"User Name"}'
```

### Login
```
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"yourpassword"}'
```

---

## Users

### Get All Users (admin only)
```
curl -X GET http://localhost:3001/users \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

### Get User by ID
```
curl -X GET http://localhost:3001/users/<id> \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

---

## Customers

### Create Customer
```
curl -X POST http://localhost:3001/customers \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"name":"Acme Corp","email":"contact@acme.com","phone":"1234567890"}'
```

### Get All Customers
```
curl -X GET http://localhost:3001/customers \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

### Get Customer by ID
```
curl -X GET http://localhost:3001/customers/<id> \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

### Update Customer
```
curl -X PATCH http://localhost:3001/customers/<id> \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"name":"New Name"}'
```

### Delete Customer
```
curl -X DELETE http://localhost:3001/customers/<id> \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

---

## Tasks

### Create Task
```
curl -X POST http://localhost:3001/tasks \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"title":"Call client","description":"Discuss project","status":"PENDING","customerId":1}'
```

### Get All Tasks
```
curl -X GET http://localhost:3001/tasks \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

### Get Task by ID
```
curl -X GET http://localhost:3001/tasks/<id> \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

### Update Task
```
curl -X PATCH http://localhost:3001/tasks/<id> \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"status":"COMPLETED"}'
```

### Delete Task
```
curl -X DELETE http://localhost:3001/tasks/<id> \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

---

## Notes
- Replace `<JWT_TOKEN>` with your actual token from the login endpoint.
- Replace `<id>` with the actual resource ID.
- For full API details and schemas, see Swagger: http://localhost:3001/api
- You can also import the Postman collection: `mini-crm-backend/MiniCRM.postman_collection.json`
