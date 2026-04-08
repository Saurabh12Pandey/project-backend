# Backend Setup & Deployment Guide

## Table of Contents
1. [Installation](#installation)
2. [Database Setup](#database-setup)
3. [Configuration](#configuration)
4. [Project Structure](#project-structure)
5. [Running the Application](#running-the-application)
6. [API Endpoints](#api-endpoints)
7. [Security Best Practices](#security-best-practices)
8. [Deployment](#deployment)

---

## Installation

### Prerequisites
- Node.js v16+ and npm v8+
- MySQL 5.7+ or MariaDB 10.3+
- Git

### Steps

1. **Clone/Setup the project**
```bash
cd backend
npm install
```

2. **Copy environment file**
```bash
cp .env.example .env
```

3. **Edit `.env` file with your configuration**
```env
NODE_ENV=development
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=techniplast_db
JWT_SECRET=your_super_secret_jwt_key_change_in_production
```

---

## Database Setup

### 1. Create Database and Import Schema

```bash
# Using MySQL command line
mysql -u root -p < src/database.sql

# Or using Node script
npm run db:init
```

### 2. Default Admin Credentials
After setup, login with:
- **Email**: `admin@techniplast.com`
- **Password**: `Admin@123`

⚠️ **IMPORTANT**: Change default credentials immediately in production!

### 3. Database Structure
The database includes:
- Admin users management
- Pages & SEO settings
- Product categories & products
- Product images, videos, and specifications
- Blog posts, categories, and tags
- Events management
- FAQ sections and items
- Lead management
- Contact messages
- Global settings
- Admin activity logs

---

## Configuration

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| NODE_ENV | development | Environment mode |
| PORT | 5000 | Server port |
| DB_HOST | localhost | Database host |
| DB_PORT | 3306 | Database port |
| DB_USER | root | Database user |
| DB_PASSWORD | | Database password |
| DB_NAME | techniplast_db | Database name |
| JWT_SECRET | | JWT signing secret |
| JWT_EXPIRE | 7d | Token expiration time |
| MAX_FILE_SIZE | 52MB | Maximum upload size |
| CORS_ORIGIN | localhost:5173,localhost:3000 | Allowed CORS origins |

### Global Settings (Database)

These can be edited via admin panel:
- `site_title` - Website title
- `site_description` - Meta description
- `site_logo` - Logo URL
- `google_analytics_id` - GA tracking ID
- `google_tag_manager_id` - GTM ID
- `meta_pixel_id` - Facebook pixel ID
- `search_console_verification` - GSC verification
- `company_phone` - Contact number
- `company_email` - Contact email
- `company_address` - Office address
- `popup_form_enabled` - Toggle popup form

---

## Project Structure

```
backend/
├── src/
│   ├── config/           # Configuration files
│   │   ├── app.js        # Express app setup
│   │   └── database.js   # MySQL connection
│   ├── controllers/      # Request handlers
│   ├── middleware/       # Authentication, uploads, rate limiting
│   ├── models/           # Database queries
│   ├── routes/           # API routes
│   ├── utils/            # Helper functions
│   ├── validators/       # Input validation
│   ├── database.sql      # Database schema
│   └── server.js         # Server entry point
├── uploads/              # File storage
│   ├── products/         # Product images
│   ├── blogs/            # Blog images
│   ├── pages/            # Page images
│   └── settings/         # Settings images
├── .env                  # Environment variables
├── .env.example          # Example environment
├── package.json          # Dependencies
└── README.md             # Documentation
```

---

## Running the Application

### Development Mode
```bash
npm run dev
```
Runs with nodemon for auto-restart on file changes.

### Production Mode
```bash
npm start
```

### Database Seeding (Optional)
```bash
npm run seed
```

### Verify Installation
```bash
curl http://localhost:5000/api/health
```

Should return:
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T12:00:00.000Z",
  "uptime": 123.45
}
```

---

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get current user
- `PUT /api/auth/profile` - Update profile
- `POST /api/auth/change-password` - Change password

### Pages Management (Admin)
- `GET /api/admin/pages` - List all pages
- `POST /api/admin/pages` - Create new page
- `GET /api/admin/pages/:id` - Get page details
- `PUT /api/admin/pages/:id` - Update page
- `DELETE /api/admin/pages/:id` - Delete page

### Pages (Public)
- `GET /api/pages/:slug` - Get page by slug
- `GET /api/pages/type/:type` - Get page by type (home, about, etc.)

### Product Categories (Admin)
- `GET /api/admin/categories` - List all categories
- `POST /api/admin/categories` - Create category
- `GET /api/admin/categories/:id` - Get category
- `PUT /api/admin/categories/:id` - Update category
- `DELETE /api/admin/categories/:id` - Delete category

### Product Categories (Public)
- `GET /api/categories` - List all categories with product count
- `GET /api/categories/:slug` - Get category by slug

### Products (Admin)
- `GET /api/admin/products` - List all products
- `POST /api/admin/products` - Create product
- `GET /api/admin/products/:id` - Get product
- `PUT /api/admin/products/:id` - Update product
- `DELETE /api/admin/products/:id` - Delete product
- `POST /api/admin/products/:id/images` - Upload images
- `POST /api/admin/products/:id/videos` - Add videos
- `POST /api/admin/products/:id/specifications` - Add specifications

### Products (Public)
- `GET /api/products/category/:slug` - Get products by category
- `GET /api/products/:slug` - Get product by slug
- `GET /api/products/search` - Search products

### Blogs (Admin)
- `GET /api/admin/blogs` - List all blogs
- `POST /api/admin/blogs` - Create blog post
- `GET /api/admin/blogs/:id` - Get blog post
- `PUT /api/admin/blogs/:id` - Update blog post
- `DELETE /api/admin/blogs/:id` - Delete blog post
- `GET /api/admin/blog-categories` - List blog categories
- `POST /api/admin/blog-categories` - Create category

### Blogs (Public)
- `GET /api/blogs` - List all published blogs
- `GET /api/blogs/:slug` - Get blog post by slug
- `GET /api/blogs/category/:slug` - Get blogs by category

### Events (Admin)
- `GET /api/admin/events` - List all events
- `POST /api/admin/events` - Create event
- `GET /api/admin/events/:id` - Get event
- `PUT /api/admin/events/:id` - Update event
- `DELETE /api/admin/events/:id` - Delete event

### Events (Public)
- `GET /api/events` - List all events
- `GET /api/events/upcoming` - Get upcoming events
- `GET /api/events/:slug` - Get event by slug

### FAQ (Admin)
- `GET /api/admin/faq-categories` - List FAQ categories
- `POST /api/admin/faq-categories` - Create category
- `GET /api/admin/faq` - List all FAQs
- `POST /api/admin/faq` - Create FAQ item
- `PUT /api/admin/faq/:id` - Update FAQ item
- `DELETE /api/admin/faq/:id` - Delete FAQ item

### FAQ (Public)
- `GET /api/faq/homepage` - Get FAQ for homepage
- `GET /api/faq/category/:slug` - Get FAQ by category

### Leads (Front-end Form)
- `POST /api/leads` - Submit lead form (public)

### Leads (Admin)
- `GET /api/admin/leads` - List all leads
- `GET /api/admin/leads/:id` - Get lead details
- `PUT /api/admin/leads/:id` - Update lead status
- `DELETE /api/admin/leads/:id` - Delete lead
- `GET /api/admin/leads/statistics` - Lead statistics

### Contact Messages (Front-end)
- `POST /api/contact` - Submit contact form (public)

### Contact Messages (Admin)
- `GET /api/admin/contact-messages` - List messages
- `GET /api/admin/contact-messages/:id` - Get message
- `PUT /api/admin/contact-messages/:id` - Reply to message
- `DELETE /api/admin/contact-messages/:id` - Delete message

### Settings (Admin)
- `GET /api/admin/settings` - Get all settings
- `PUT /api/admin/settings` - Update settings
- `POST /api/admin/settings/logo` - Upload logo
- `GET /api/settings` - Get public settings

### File Upload
- `POST /api/upload/product` - Upload product image
- `POST /api/upload/blog` - Upload blog image
- `POST /api/upload/page` - Upload page image

---

## Security Best Practices

### 1. Password Security
- Passwords are hashed using bcryptjs (10 salt rounds)
- JWT tokens expire after 7 days
- Rate limiting on login (5 attempts per 15 minutes)

### 2. File Upload Security
- Only image files allowed (JPEG, PNG, WebP, GIF)
- File size limited to 5MB per file
- Files stored in `/uploads` directory with unique names
- MIME type validation enabled

### 3. API Security
- CORS enabled for specified origins only
- Helmet security headers enabled
- Rate limiting on all API endpoints
- Input validation on all requests
- SQL injection prevention using parameterized queries
- XSS protection through sanitization

### 4. Database Security
- Use strong passwords for MySQL
- Enable SSL for remote database connections
- Regular backups recommended
- Keep MySQL updated

### 5. Environment Security
- Never commit `.env` file to version control
- Use strong JWT_SECRET in production
- Change default admin credentials
- Use HTTPS in production
- Keep dependencies updated

---

## Deployment

### Production Checklist

```bash
# 1. Update environment
NODE_ENV=production
JWT_SECRET=generate_strong_secret
DB_PASSWORD=strong_db_password

# 2. Install dependencies
npm install --production

# 3. Verify database
npm run db:init

# 4. Run migrations if any
npm run seed

# 5. Start server
npm start
```

### Using PM2 (Process Manager)

```bash
# Install PM2 globally
npm install -g pm2

# Start application
pm2 start src/server.js --name "techniplast-backend"

# Auto-start on reboot
pm2 startup
pm2 save

# Monitor
pm2 monit

# View logs
pm2 logs techniplast-backend
```

### Using Docker

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --production

COPY . .

EXPOSE 5000

CMD ["npm", "start"]
```

```bash
# Build image
docker build -t techniplast-backend .

# Run container
docker run -p 5000:3306 \
  -e NODE_ENV=production \
  -e DB_HOST=db \
  -e JWT_SECRET=secret \
  techniplast-backend
```

### Using Nginx Reverse Proxy

```nginx
server {
    listen 80;
    server_name api.techniplast.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

### SSL Certificate (Let's Encrypt)

```bash
# Using Certbot with Nginx
sudo certbot certonly --nginx -d api.techniplast.com

# Enable auto-renewal
sudo systemctl enable certbot.timer
```

---

## Troubleshooting

### Database Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:3306
```
- Verify MySQL is running
- Check DB credentials in .env
- Ensure database exists

### Port Already in Use
```bash
# Find and kill process on port 5000
lsof -ti:5000 | xargs kill -9
```

### File Upload Failures
- Check `/uploads` directory permissions
- Verify disk space
- Check file size limits in nginx/app

### Token Expired
- Request new token via login endpoint
- Check JWT_EXPIRE setting

---

## Support & Documentation

- API Documentation: See API Endpoints section
- Database Schema: See `src/database.sql`
- Frontend Integration: Check frontend app configuration

For issues, check server logs:
```bash
npm run dev  # See console output
# or
pm2 logs techniplast-backend
```
