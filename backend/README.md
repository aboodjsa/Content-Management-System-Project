# EduCMS - Educational Content Management System

A full-featured CMS designed for educational institutions to manage courses, articles, announcements, and student resources with advanced role-based access control, content versioning, and analytics.

## Features

- **User Authentication & Authorization** - JWT-based authentication with role-based access control
- **Role-Based Access Control** - Admin, Editor, Author, and Subscriber roles with granular permissions
- **Content Management** - Full CRUD operations for posts with rich text content
- **Category & Tag Management** - Organize content with hierarchical categories and tags
- **Comment System** - Nested comments with moderation workflow (pending, approved, spam, trash)
- **Media Management** - File upload and management with image metadata extraction
- **SEO Optimization** - Meta titles, descriptions, and keywords for each post
- **Post Statuses** - Draft, published, and archived post states
- **Analytics Dashboard** - View counts, like counts, and content statistics
- **Caching** - Optional Redis caching for improved performance
- **Search & Filtering** - Advanced search and filtering capabilities
- **Pagination** - Built-in pagination for all list endpoints
- **Rate Limiting** - API rate limiting for security

## Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL
- **Caching:** Redis (optional)
- **Authentication:** JWT (JSON Web Tokens)
- **File Upload:** Multer
- **Validation:** Express-validator
- **Logging:** Winston
- **Security:** Helmet, CORS, Rate Limiting

## Prerequisites

- Node.js v16 or higher
- PostgreSQL 13 or higher
- Redis 6 or higher (optional, for caching)
- npm v8 or higher

## Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd educms-backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Copy the `.env` file and update the values:

```bash
# Edit .env with your configuration
DB_NAME=educms_db
DB_USER=postgres
DB_PASSWORD=your_password_here
JWT_SECRET=your_super_secret_jwt_key_min_32_chars
```

### 4. Create the database

```bash
# Connect to PostgreSQL and create the database
psql -U postgres
CREATE DATABASE educms_db;
\q
```

### 5. Run migrations

```bash
npm run migrate
```

### 6. Seed the database (optional)

```bash
npm run seed
```

### 7. Start the server

```bash
# Development mode
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:5000`.

## API Endpoints

### Authentication
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/v1/auth/register` | Register new user | No |
| POST | `/api/v1/auth/login` | Login | No |
| GET | `/api/v1/auth/profile` | Get user profile | Yes |
| PUT | `/api/v1/auth/profile` | Update profile | Yes |
| GET | `/api/v1/auth/verify/:token` | Verify email | No |
| POST | `/api/v1/auth/change-password` | Change password | Yes |
| POST | `/api/v1/auth/refresh-token` | Refresh JWT token | No |

### Posts
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/v1/posts` | List posts | Optional |
| GET | `/api/v1/posts/:id` | Get post by ID | Optional |
| GET | `/api/v1/posts/slug/:slug` | Get post by slug | No |
| POST | `/api/v1/posts` | Create post | Admin/Editor/Author |
| PUT | `/api/v1/posts/:id` | Update post | Admin/Editor/Author |
| DELETE | `/api/v1/posts/:id` | Delete post | Admin/Editor |
| GET | `/api/v1/posts/statistics` | Get post statistics | Admin/Editor |

### Categories
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/v1/categories` | List categories | No |
| GET | `/api/v1/categories/tree` | Get category tree | No |
| GET | `/api/v1/categories/:id` | Get category | No |
| POST | `/api/v1/categories` | Create category | Admin/Editor |
| PUT | `/api/v1/categories/:id` | Update category | Admin/Editor |
| DELETE | `/api/v1/categories/:id` | Delete category | Admin |

### Tags
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/v1/tags` | List tags | No |
| GET | `/api/v1/tags/popular` | Get popular tags | No |
| GET | `/api/v1/tags/:id` | Get tag | No |
| POST | `/api/v1/tags` | Create tag | Admin/Editor |
| PUT | `/api/v1/tags/:id` | Update tag | Admin/Editor |
| DELETE | `/api/v1/tags/:id` | Delete tag | Admin |

### Comments
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/v1/comments` | List all comments | Admin/Editor |
| GET | `/api/v1/comments/post/:postId` | Get post comments | Yes |
| POST | `/api/v1/comments/post/:postId` | Create comment | Yes |
| PUT | `/api/v1/comments/:id` | Update comment | Yes |
| DELETE | `/api/v1/comments/:id` | Delete comment | Yes |
| PUT | `/api/v1/comments/:id/status` | Update comment status | Admin/Editor |
| GET | `/api/v1/comments/statistics` | Get comment statistics | Admin/Editor |

### Media
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/v1/media` | List media | Yes |
| GET | `/api/v1/media/:id` | Get media | Yes |
| POST | `/api/v1/media/upload` | Upload file | Admin/Editor/Author |
| PUT | `/api/v1/media/:id` | Update media info | Yes |
| DELETE | `/api/v1/media/:id` | Delete media | Yes |
| GET | `/api/v1/media/statistics` | Get media statistics | Admin |

### Users (Admin only)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/v1/users` | List users | Admin |
| GET | `/api/v1/users/:id` | Get user | Admin |
| PUT | `/api/v1/users/:id/role` | Update user role | Admin |
| PUT | `/api/v1/users/:id/toggle-status` | Toggle user status | Admin |
| DELETE | `/api/v1/users/:id` | Delete user | Admin |
| GET | `/api/v1/users/statistics` | Get user statistics | Admin |

## Default Users (after seeding)

| Username | Email | Password | Role |
|----------|-------|----------|------|
| admin | admin@educms.com | admin123 | Admin |
| editor | editor@educms.com | admin123 | Editor |
| author | author@educms.com | admin123 | Author |

## Folder Structure

```
educms-backend/
├── src/
│   ├── config/
│   │   ├── database.js          # PostgreSQL connection pool
│   │   └── redis.js             # Redis caching client
│   ├── controllers/
│   │   ├── authController.js    # Authentication logic
│   │   ├── postController.js    # Post CRUD operations
│   │   ├── categoryController.js
│   │   ├── tagController.js
│   │   ├── commentController.js
│   │   ├── mediaController.js
│   │   └── userController.js
│   ├── database/
│   │   ├── schema.sql           # Full database schema
│   │   ├── seed.sql             # Seed data
│   │   ├── migrate.js           # Migration runner
│   │   └── seed.js              # Seed runner
│   ├── middleware/
│   │   ├── auth.js              # JWT authentication & authorization
│   │   ├── validation.js        # Request validation rules
│   │   ├── upload.js            # File upload configuration
│   │   └── errorHandler.js      # Global error handling
│   ├── models/
│   │   ├── User.js              # User data access
│   │   ├── Post.js              # Post data access
│   │   ├── Category.js
│   │   ├── Tag.js
│   │   ├── Comment.js
│   │   └── Media.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── posts.js
│   │   ├── categories.js
│   │   ├── tags.js
│   │   ├── comments.js
│   │   ├── media.js
│   │   └── users.js
│   ├── services/
│   │   ├── emailService.js      # Email sending (SMTP)
│   │   └── cacheService.js      # Redis caching wrapper
│   └── utils/
│       ├── helpers.js           # Utility functions
│       └── logger.js            # Winston logger
├── uploads/                     # File upload directory
├── .env                         # Environment variables
├── .gitignore
├── package.json
├── README.md
└── server.js                    # Entry point
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 5000 |
| `NODE_ENV` | Environment | development |
| `DB_HOST` | Database host | localhost |
| `DB_PORT` | Database port | 5432 |
| `DB_NAME` | Database name | educms_db |
| `DB_USER` | Database user | postgres |
| `DB_PASSWORD` | Database password | - |
| `JWT_SECRET` | JWT signing key | - |
| `JWT_EXPIRE` | JWT expiration | 7d |
| `REDIS_ENABLED` | Enable Redis caching | false |
| `UPLOAD_DIR` | Upload directory | ./uploads |
| `MAX_FILE_SIZE` | Max upload size (bytes) | 5242880 |

## Running Tests

```bash
npm test
```

## Deployment to Azure

### Prerequisites

- An active [Microsoft Azure account](https://azure.microsoft.com/)
- [Azure CLI](https://docs.microsoft.com/cli/azure/install-azure-cli) installed locally
- PostgreSQL deployed (use [Azure Database for PostgreSQL](https://azure.microsoft.com/products/postgresql/) or a VM)

### 1. Provision Resources

Create a resource group and services:

```bash
az group create --name educms-rg --location eastus

# Create App Service plan
az appservice plan create --name educms-plan --resource-group educms-rg --sku B1 --is-linux

# Create web app for backend API
az webapp create --name educms-api --resource-group educms-rg --plan educms-plan --runtime "NODE:18-lts"

# Create PostgreSQL server
az postgres flexible-server create --name educms-db --resource-group educms-rg --admin-user educmsadmin --admin-password <your-password>
```

### 2. Configure the Database

```bash
# Create the database
az postgres flexible-server db create --server-name educms-db --resource-group educms-rg --database-name educms_db

# Allow Azure services to access the database
az postgres flexible-server firewall-rule create --rule-name AllowAzure --start-ip-address 0.0.0.0 --end-ip-address 0.0.0.0 --server-name educms-db --resource-group educms-rg
```

### 3. Deploy the Backend

```bash
# Build and deploy using zip deploy
cd backend
npm install
zip -r deploy.zip . -x "node_modules/*" ".env" ".git/*"

az webapp deploy --resource-group educms-rg --name educms-api --src-path deploy.zip --type zip
```

Set environment variables in Azure Portal or via CLI:

```bash
az webapp config appsettings set --resource-group educms-rg --name educms-api --settings \
  NODE_ENV=production \
  DB_HOST=educms-db.postgres.database.azure.com \
  DB_PORT=5432 \
  DB_NAME=educms_db \
  DB_USER=educmsadmin \
  DB_PASSWORD=<your-password> \
  JWT_SECRET=<your-secure-jwt-secret> \
  FRONTEND_URL=https://educms-app.azurewebsites.net
```

Run migrations on the deployed database:

```bash
az webapp ssh --resource-group educms-rg --name educms-api --command "cd /home/site/wwwroot && npm run migrate"
```

### 4. Deploy the Frontend

```bash
cd frontend

# Build the React app
npm run build

# Deploy to Azure Static Web Apps or App Service
# Option A: Deploy to Azure Storage static website
az storage blob service-properties update --account-name educmsstorage --static-website --index-document index.html
az storage blob upload-batch -s dist -d \$web --account-name educmsstorage

# Option B: Deploy as another App Service
az webapp create --name educms-app --resource-group educms-rg --plan educms-plan --runtime "NODE:18-lts"
az webapp deploy --resource-group educms-rg --name educms-app --src-path dist --type zip
```

Set the frontend environment variable:

```bash
az webapp config appsettings set --resource-group educms-rg --name educms-app --settings \
  VITE_API_URL=https://educms-api.azurewebsites.net/api/v1
```

### 5. Configure Networking

Ensure backend CORS settings allow the frontend domain. Update `.env` or App Settings:

```
FRONTEND_URL=https://educms-app.azurewebsites.net
```

In `src/app.js`, the CORS origin reads from this env variable, so it will automatically allow your deployed frontend.

### Alternative: Deploy with GitHub Actions

Create `.github/workflows/deploy.yml` in the repository root for CI/CD:

```yaml
name: Deploy to Azure

on:
  push:
    branches: [main]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: azure/login@v1
        with:
          creds: ${{ secrets.AZURE_CREDENTIALS }}
      - name: Deploy backend
        run: |
          cd backend
          npm install
          zip -r deploy.zip . -x "node_modules/*" ".env" ".git/*"
          az webapp deploy --resource-group educms-rg --name educms-api --src-path deploy.zip --type zip

  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: azure/login@v1
        with:
          creds: ${{ secrets.AZURE_CREDENTIALS }}
      - name: Deploy frontend
        run: |
          cd frontend
          npm install
          npm run build
          az webapp deploy --resource-group educms-rg --name educms-app --src-path dist --type zip
```

### Notes

- Use **Azure Key Vault** to store secrets instead of plain-text app settings for production.
- Enable **HTTPS only** in the App Service settings (it is on by default).
- Configure custom domains and SSL certificates in the Azure Portal.
- For PostgreSQL, consider using **Azure Database for PostgreSQL Flexible Server** for better performance and automatic backups.
- Media uploads stored on disk will not persist across App Service restarts. Use **Azure Blob Storage** for production file storage.

## License

MIT
