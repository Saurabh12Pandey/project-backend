# Techniplast Backend

Enterprise-level backend API for Techniplast CMS built with Node.js, Express, and MySQL.

## Quick Start

### Prerequisites
- Node.js v16+
- MySQL 5.7+
- npm or yarn

### Installation

1. **Setup Environment**
```bash
cp .env.example .env
```

2. **Configure Database**
Edit `.env` with your MySQL credentials:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=techniplast_db
```

3. **Install Dependencies**
```bash
npm install
```

4. **Initialize Database**
```bash
# Import schema
mysql -u root -p < src/database.sql

# Or use Node script
npm run db:init
```

5. **Start Server**
```bash
# Development
npm run dev

# Production
npm start
```

Server will start on `http://localhost:5000`

---

## Project Structure

```
backend/
├── src/
│   ├── config/              # Configuration
│   │   ├── app.js           # Express setup
│   │   └── database.js      # MySQL connection
│   ├── controllers/         # Request handlers
│   │   ├── AuthController.js
│   │   ├── PageController.js
│   │   ├── ProductController.js
│   │   ├── BlogController.js
│   │   ├── EventController.js
│   │   ├── FAQController.js
│   │   ├── LeadController.js
│   │   └── SettingsController.js
│   ├── models/              # Database queries
│   │   ├── AdminUser.js
│   │   ├── Page.js
│   │   ├── Product.js
│   │   ├── Blog.js
│   │   ├── Event.js
│   │   ├── FAQ.js
│   │   ├── Lead.js
│   │   ├── ContactMessage.js
│   │   └── GlobalSettings.js
│   ├── middleware/          # Express middleware
│   │   ├── auth.js          # JWT authentication
│   │   ├── upload.js        # File uploads
│   │   └── rateLimiter.js   # Rate limiting
│   ├── utils/               # Helper functions
│   │   ├── helpers.js       # General utilities
│   │   ├── response.js      # Response formatters
│   │   └── validation.js    # Input validators
│   ├── database.sql         # MySQL schema
│   └── server.js            # Entry point
├── uploads/                 # File storage
│   ├── products/
│   ├── blogs/
│   ├── pages/
│   └── settings/
├── .env                     # Environment variables
├── .env.example             # Example config
├── package.json             # Dependencies
├── SETUP_GUIDE.md           # Installation guide
├── API_DOCUMENTATION.md     # API reference
└── README.md               # This file
```

---

## Features

### Authentication & Security
- ✅ JWT-based authentication
- ✅ Password hashing (bcryptjs)
- ✅ Rate limiting
- ✅ CORS enabled
- ✅ Helmet security headers
- ✅ Input validation & sanitization

### Content Management
- ✅ Dynamic pages with SEO
- ✅ Product categories & products
- ✅ Product images, videos, specifications
- ✅ Blog posts & categories
- ✅ Blog tags management
- ✅ Events management
- ✅ FAQ system

### Lead & Contact Management
- ✅ Lead capture from popup forms
- ✅ Contact message handling
- ✅ Lead status tracking
- ✅ Admin assignment

### Global Settings
- ✅ Site title, description, logo
- ✅ SEO settings (GA, GTM, Meta Pixel)
- ✅ Contact information
- ✅ Robots.txt editor

### File Management
- ✅ Image uploads (JPEG, PNG, WebP, GIF)
- ✅ File size validation (5MB limit)
- ✅ Organized directory structure
- ✅ URL-based file access

---

## API Endpoints

### Public Endpoints
- `GET /api/pages/:slug` - Get page by slug
- `GET /api/categories` - List all categories
- `GET /api/products/category/:slug` - Products in category
- `GET /api/products/:slug` - Get product details
- `GET /api/blogs` - List published blogs
- `GET /api/blogs/:slug` - Get blog post
- `GET /api/events` - List events
- `GET /api/faq/:pageType` - Get FAQs
- `POST /api/leads` - Submit lead form
- `POST /api/contact` - Submit contact form
- `GET /api/settings` - Get public settings

### Admin Endpoints (Authenticated)
- `POST /api/admin/pages` - Create page
- `GET /api/admin/pages` - List pages
- `PUT /api/admin/pages/:id` - Update page
- `DELETE /api/admin/pages/:id` - Delete page
- Similar endpoints for categories, products, blogs, events, faqs
- `GET /api/admin/leads` - Manage leads
- `GET /api/admin/contact-messages` - Manage messages
- `GET /api/admin/settings` - Manage settings

**➜** See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for complete API reference

---

## Database Schema

### Core Tables
- **admin_users** - Admin user accounts with roles
- **pages** - Dynamic pages with SEO meta
- **product_categories** - Product categories
- **products** - Product items
- **product_images** - Product images
- **product_videos** - Product videos
- **product_specifications** - Product specs

### Content Tables
- **blog_posts** - Blog posts
- **blog_categories** - Blog categories
- **blog_tags** - Blog tags
- **blog_post_tags** - Post-tag junction
- **events** - Event items
- **faq_categories** - FAQ groups
- **faq_items** - FAQ Q&A pairs

### Management Tables
- **leads** - Captured leads
- **contact_messages** - Contact inquiries
- **global_settings** - Site configuration
- **admin_activity_logs** - Audit trail

---

## Environment Variables

```env
# Server
NODE_ENV=development
PORT=5000

# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=techniplast_db

# JWT
JWT_SECRET=your_secret_key_change_in_production
JWT_EXPIRE=7d

# Files
MAX_FILE_SIZE=52428800
UPLOAD_PATH=./uploads

# CORS
CORS_ORIGIN=http://localhost:5173,http://localhost:3000

# Security
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

---

## Scripts

```bash
# Development with auto-reload
npm run dev

# Production
npm start

# Database initialization
npm run db:init

# Database seeding (if implemented)
npm run seed
```

---

## Authentication Flow

1. **Login** → `POST /api/auth/login`
   - Returns JWT token + user info
   - Token valid for 7 days

2. **Use Token** → Include in Authorization header
   ```
   Authorization: Bearer {token}
   ```

3. **Refresh** → Obtain new token by logging in again

4. **Default Credentials**
   - Email: `admin@techniplast.com`
   - Password: `Admin@123`
   - ⚠️ Change immediately in production!

---

## File Upload

### Upload Image
```bash
curl -X POST http://localhost:5000/api/upload/product \
  -H "Authorization: Bearer {token}" \
  -F "file=@image.jpg" \
  -F "altText=Product image"
```

### Supported Formats
- JPEG, PNG, WebP, GIF
- Max 5MB per file

### Storage
Files stored in: `/uploads/{type}/{uuid-filename}`

---

## Performance Tips

1. **Database Indexes**
   - Already optimized in schema
   - Fulltext search indexes on title/content

2. **Pagination**
   - Always use pagination for large lists
   - Default: 10 items, max: 100

3. **Caching**
   - Categories: Cache for 1 hour
   - Settings: Cache for 1 hour
   - Pages: Cache based on published_at

4. **Image Optimization**
   - Resize images before upload
   - Use WebP format when possible
   - Lazy load images on frontend

---

## Security Considerations

### Implemented
- ✅ JWT authentication
- ✅ Password hashing (bcryptjs)
- ✅ Rate limiting
- ✅ SQL injection prevention (parameterized queries)
- ✅ XSS protection (input sanitization)
- ✅ CORS restricted
- ✅ Helmet security headers

### Production Checklist
- [ ] Change JWT_SECRET
- [ ] Set strong DB_PASSWORD
- [ ] Enable HTTPS
- [ ] Setup firewall rules
- [ ] Regular backups
- [ ] Monitor error logs
- [ ] Update dependencies
- [ ] Setup SSL certificate

---

## Troubleshooting

### Database Connection Error
```
Error: connect ECONNREFUSED
```
- Verify MySQL running: `sudo service mysql status`
- Check credentials in .env
- Ensure database exists

### Port Already in Use
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9
```

### File Upload Fails
- Check `/uploads` directory permissions
- Verify disk space available
- Ensure file size < 5MB

### Token Expired
- Login again to get new token
- Check JWT_EXPIRE setting

---

## Deployment

### Using PM2
```bash
npm install -g pm2
pm2 start src/server.js --name "techniplast-backend"
pm2 save
pm2 startup
```

### Using Docker
```bash
docker build -t techniplast-backend .
docker run -p 5000:5000 \
  -e NODE_ENV=production \
  -e DB_HOST=db \
  techniplast-backend
```

### Using Nginx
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
    }
}
```

---

## API Testing

### Using cURL
```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@techniplast.com","password":"Admin@123"}'

# Get pages
curl http://localhost:5000/api/admin/pages \
  -H "Authorization: Bearer {token}"
```

### Using Postman
1. Set up workspace
2. Create requests for each endpoint
3. Use environment variables for base URL and token
4. Generate API collection docs

---

## Support & Resources

- **Setup Guide**: See [SETUP_GUIDE.md](./SETUP_GUIDE.md)
- **API Docs**: See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
- **Database**: See [src/database.sql](./src/database.sql)
- **Issues**: Check server logs with `npm run dev`

---

## License

Proprietary - Techniplast 2024

---

## Contributing

Backend development follows these guidelines:
- Express.js best practices
- Modular controller/model architecture
- Comprehensive error handling
- Input validation & sanitization
- Security first approach
- RESTful API design

---

## Version History

**v1.0.0** (Current)
- Initial release with all core features
- JWT authentication
- Complete CRUD for all entities
- File upload support
- SEO configuration
- Lead & contact management

---

**Created**: 2024
**Last Updated**: 2024
