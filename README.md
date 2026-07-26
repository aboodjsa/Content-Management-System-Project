# EduCMS - Educational Content Management System

A full-featured CMS for educational institutions with role-based access control, content versioning, and analytics.

## Project Structure

```
educms/
├── backend/     # Node.js + Express + PostgreSQL API
│   ├── src/
│   │   ├── config/        # Database & Redis configuration
│   │   ├── controllers/   # Route handlers
│   │   ├── database/      # SQL schema, migrations, seeds
│   │   ├── middleware/     # Auth, validation, upload, error handling
│   │   ├── models/        # Data access layer
│   │   ├── routes/        # API route definitions
│   │   ├── services/      # Email, caching
│   │   └── utils/         # Helpers, logger
│   ├── uploads/           # File upload directory
│   ├── server.js          # Entry point
│   └── package.json
├── frontend/    # React + Vite + Material-UI
│   ├── src/
│   │   ├── api/           # Axios client
│   │   ├── components/    # Reusable UI components
│   │   ├── context/       # Auth state management
│   │   ├── layouts/       # Public & admin layouts
│   │   ├── pages/         # Public & admin pages
│   │   ├── routes/        # Route definitions
│   │   └── theme/         # MUI theme
│   ├── index.html
│   └── package.json
└── README.md
```

## Quick Start

### Backend

```bash
cd backend
npm install
# Set up PostgreSQL, create educms_db database
npm run migrate    # Run schema
npm run seed       # Seed sample data (optional)
npm run dev        # Start dev server on :5000
```

### Frontend

```bash
cd frontend
npm install
npm run dev        # Start dev server on :5173
```

## Default Users (after seeding)

| Username | Email | Password | Role |
|----------|-------|----------|------|
| admin | admin@educms.com | admin123 | Admin |
| editor | editor@educms.com | admin123 | Editor |
| author | author@educms.com | admin123 | Author |

## Deployment

See [backend/README.md](backend/README.md#deployment-to-azure) for a complete deployment guide to Microsoft Azure, including:

- Provisioning PostgreSQL and App Service resources
- Deploying backend with Azure CLI
- Building and deploying the React frontend
- Configuring environment variables and networking
- Setting up CI/CD with GitHub Actions

## Development Guidelines

### Clean Code in JavaScript

This project follows Robert C. Martin's Clean Code principles adapted for JavaScript.

#### Meaningful Names
```js
// Good
const elapsedTimeInDays = 5;
const activeUsers = getUserList();

// Bad
const d = 5;
const usrs = fetchUsers();
```

#### Functions Do One Thing
```js
// Good
function calculateTotalPrice(cartItems) {
  return cartItems.reduce((sum, item) => sum + item.price, 0);
}

// Bad
function processOrder(order) {
  const total = order.items.reduce((sum, item) => sum + item.price, 0);
  sendReceipt(order.user.email, total);
  updateInventory(order.items);
}
```

#### Avoid Callback Hell (Use Async/Await)
```js
// Bad
getUser(userId, (user) => {
  getOrders(user.id, (orders) => {
    getProducts(orders[0].id, (products) => { /* nested chaos */ });
  });
});

// Good
async function fetchUserData(userId) {
  const user = await getUser(userId);
  const orders = await getOrders(user.id);
  const products = await getProducts(orders[0].id);
  return { user, orders, products };
}
```

#### Prefer Pure Functions
```js
// Good (deterministic, no side effects)
function addTax(price, taxRate) {
  return price * (1 + taxRate);
}

// Bad (depends on external state)
let taxRate = 0.1;
function addTax(price) {
  return price * (1 + taxRate);
}
```

#### Error Handling (Never Silence Errors)
```js
// Good
try {
  await processPayment();
} catch (error) {
  logger.error("Payment failed:", error);
  showUserError("Payment failed. Please try again.");
}

// Bad
try { JSON.parse(malformedData); } catch (e) { /* ignore */ }
```

#### Use Modern ES6+ Syntax
```js
// Good
const { name, email } = user;
const activeUsers = users.filter(u => u.isActive);

// Bad
var name = user.name;
var activeUsers = users.filter(function(u) { return u.isActive; });
```

#### SOLID Principles in Practice
| Principle | Example |
|-----------|---------|
| **Single Responsibility** | Separate `userValidation` and `userDatabase` logic |
| **Open/Closed** | Extend a Logger class instead of modifying it |
| **Liskov Substitution** | Child classes work where parent classes are used |
| **Interface Segregation** | Use small, focused interfaces |
| **Dependency Injection** | Pass logger as argument instead of hardcoding `console.log` |

```js
// Dependency Injection example
class OrderService {
  constructor(logger) {
    this.logger = logger;
  }
  processOrder(order) {
    this.logger.log(`Processing order ${order.id}`);
  }
}
const orderService = new OrderService(console);
```

#### Refactoring Example
```js
// Before: messy imperative code
function processData(data) {
  let result = [];
  for (let i = 0; i < data.length; i++) {
    if (data[i].value > 10 && data[i].active) {
      result.push(data[i].id);
    }
  }
  return result;
}

// After: clean functional code
function getValidIds(data) {
  return data
    .filter(item => item.value > 10 && item.active)
    .map(item => item.id);
}
```

#### Key Takeaways
- **Name things clearly** – Avoid `x`, `temp`, `data`
- **Functions should be small** – If >20 lines, split it
- **Avoid side effects** – Prefer pure functions
- **Use modern JS** – ES6+, async/await, functional programming
- **Write tests** – Jest or Vitest for reliability

## Tech Stack

- **Backend:** Node.js, Express, PostgreSQL, Redis (optional)
- **Frontend:** React, Vite, Material-UI
- **Auth:** JWT (JSON Web Tokens)
