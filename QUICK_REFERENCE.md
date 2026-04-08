# Developer Quick Reference

## ⚡ Quick Start (5 Minutes)

### 1. Install & Setup
```bash
npm install
cp .env.example .env
# Edit .env with your database credentials
npm run db:init      # Initialize database
npm run db:seed      # Add sample data (optional)
```

### 2. Run Server
```bash
npm run dev
# Server running at http://localhost:5000
```

### 3. Test Health
```bash
curl http://localhost:5000/api/health
```

### 4. Login & Get Token
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@techniplast.com", "password": "Admin@123"}'
```

---

## 🔑 Default Credentials

| Field | Value |
|-------|-------|
| Email | `admin@techniplast.com` |
| Password | `Admin@123` |
| Role | `super_admin` |

**⚠️ IMPORTANT:** Change these in production!

---

## 📁 Project Structure

```
src/
├── server.js              # Entry point, all routes
├── config/
│   ├── app.js            # Express config
│   └── database.js       # MySQL pool
├── controllers/          # Request handlers (9 files)
├── models/              # Database queries (10 files)
├── middleware/          # Auth, uploads, rate limiting
└── utils/               # Helpers, validation, responses
```

---

## 🔐 Authentication

### All Protected Endpoints Require:
```
Authorization: Bearer {TOKEN}
```

### Token Structure:
```
{
  "id": 1,
  "email": "admin@techniplast.com",
  "role": "super_admin",
  "iat": 1234567890,
  "exp": 1234654290
}
```

### Roles:
- `super_admin` - Full access
- `admin` - Content + Settings management
- `editor` - Blog management only

---

## 🚀 Essential Endpoints

### Public Endpoints (No Auth Required)
```
GET  /api/health                    # Health check
GET  /api/categories                # All categories
GET  /api/categories/:slug          # Category detail
GET  /api/products                  # All products (paginated)
GET  /api/products/:slug            # Product detail
GET  /api/categories/:slug/products # Products by category
POST /api/leads                     # Submit lead form
POST /api/contact                   # Submit contact form
GET  /api/blogs                     # Blog posts
GET  /api/events                    # Events
GET  /api/faqs                      # FAQs
GET  /api/settings                  # Public settings
```

### Admin Endpoints (Require Auth)
```
POST   /api/admin/products          # Create product
PUT    /api/admin/products/:id      # Update product
DELETE /api/admin/products/:id      # Delete product
POST   /api/admin/products/:id/images # Upload images
POST   /api/admin/categories        # Create category
GET    /api/admin/leads             # All leads
GET    /api/admin/contact-messages  # All contact messages
POST   /api/admin/blogs             # Create blog
GET    /api/admin/settings          # All settings
```

---

## 📝 API Response Format

### Success (200, 201)
```json
{
  "success": true,
  "data": { /* entity */ }
}
```

### Error (400, 401, 500)
```json
{
  "success": false,
  "message": "Error description",
  "errors": { "field": "Field-specific error" }
}
```

### Paginated (200)
```json
{
  "success": true,
  "data": [ /* array */ ],
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 10,
    "totalPages": 10,
    "hasNextPage": true
  }
}
```

---

## 📊 Database Schema (18 Tables)

| Table | Purpose |
|-------|---------|
| `admin_users` | Admin accounts |
| `pages` | CMS pages |
| `product_categories` | Product groups |
| `products` | Product items |
| `product_images` | Product images (1-4 per product) |
| `product_videos` | Product videos (max 2) |
| `product_specifications` | Product specs |
| `blog_posts` | Blog articles |
| `blog_categories` | Blog sections |
| `blog_tags` | Content tags |
| `blog_post_tags` | Blog-tag mapping |
| `events` | Event listings |
| `faq_categories` | FAQ sections |
| `faq_items` | FAQ Q&A |
| `leads` | Lead submissions |
| `contact_messages` | Contact form submissions |
| `global_settings` | Site configuration |
| `admin_activity_logs` | Audit trail |

---

## 🔒 Security

### Input Validation
```javascript
// All user input validated
validateEmail()
validatePassword()
validateUrl()
validatePhone()
```

### SQL Injection Prevention
```javascript
// All queries are parameterized
const results = await query(
  'SELECT * FROM products WHERE id = ?',
  [id]  // Parameters passed separately
);
```

### Rate Limiting
| Type | Limit |
|------|-------|
| Login attempts | 5 per 15 minutes |
| API requests | 100 per 15 minutes |
| File uploads | 20 per hour |

### Password Security
- Bcrypt hashing (10 salt rounds)
- 7-day JWT expiration
- Helmet security headers
- CORS validation

---

## 📤 File Upload

### Supported Types
- **Images:** .jpg, .png, .gif, .webp (max 5MB)
- **Videos:** YouTube & Vimeo URLs only

### Storage Paths
```
uploads/
├── products/      # Product images
├── blogs/         # Blog images
├── pages/         # Page images
└── settings/      # Logo
```

### Upload Example
```bash
curl -X POST http://localhost:5000/api/admin/products/1/images \
  -H "Authorization: Bearer {TOKEN}" \
  -F "images=@photo1.jpg" \
  -F "images=@photo2.jpg"
```

---

## 🧪 Testing

### Run All Endpoints
See `TESTING_GUIDE.md` for 67+ endpoint tests with cURL examples.

### Quick Test
```bash
# Terminal 1: Start server
npm run dev

# Terminal 2: Test endpoints
curl http://localhost:5000/api/health

# Get token
TOKEN=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@techniplast.com","password":"Admin@123"}' \
  | jq -r '.data.token')

# Use token
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:5000/api/admin/settings
```

### Common Test Scenarios
1. **Create Product:** POST /api/admin/products → Upload images → Verify on public API
2. **Submit Lead:** POST /api/leads → Check admin leads list
3. **Blog Post:** POST /api/admin/blogs → Publish → Verify on public API
4. **Contact Form:** POST /api/contact → Add reply → See in admin

---

## ⚙️ Environment Variables

```bash
# .env file
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=techniplast
PORT=5000
JWT_SECRET=your_secret_key
ADMIN_PASSWORD=Admin@123
NODE_ENV=development
```

---

## 📊 Pagination

All list endpoints support pagination:
```bash
# Default: page=1, limit=10
GET /api/products?page=2&limit=20
GET /api/blogs?page=1&limit=5

# Response includes:
{
  "pagination": {
    "total": 100,
    "page": 2,
    "limit": 20,
    "totalPages": 5,
    "hasNextPage": true,
    "hasPrevPage": true
  }
}
```

---

## 🔍 Search

Full-text search on content:
```bash
GET /api/products/search?keyword=jar
GET /api/pages/search?keyword=warranty
GET /api/blogs/search?keyword=plastic
```

---

## 🛠️ Troubleshooting

| Error | Solution |
|-------|----------|
| `ER_ACCESS_DENIED` | Check DB credentials in .env |
| `401 Unauthorized` | Token missing or expired - login again |
| `404 Not Found` | Resource ID doesn't exist |
| `413 File Too Large` | Image > 5MB - compress and retry |
| `CORS Error` | Update CORS origin in config/app.js |
| `Module not found` | Run `npm install` |

---

## 📚 Documentation Files

| File | Purpose |
|------|---------|
| `README.md` | Project overview |
| `SETUP_GUIDE.md` | Detailed setup & deployment |
| `API_DOCUMENTATION.md` | All endpoints with examples |
| `ARCHITECTURE.md` | System design & patterns |
| `TESTING_GUIDE.md` | 67+ endpoint tests |
| `QUICK_REFERENCE.md` | This file |

---

## 🚀 Scripts

```bash
npm start              # Production mode
npm run dev            # Development (auto-reload)
npm run db:init       # Initialize database
npm run db:seed       # Add sample data
npm run db:reset      # Re-initialize database
```

---

## 💡 Common Tasks

### Add a New API Endpoint

1. **Create Model Method** → `src/models/SomeModel.js`
   ```javascript
   static async create(data) {
     const [result] = await query('INSERT INTO table ...', [data]);
     return result;
   }
   ```

2. **Add Controller Method** → `src/controllers/SomeController.js`
   ```javascript
   static async create(req, res) {
     const result = await SomeModel.create(req.body);
     return successResponse(res, result, 201);
   }
   ```

3. **Register Route** → `src/server.js`
   ```javascript
   app.post('/api/admin/endpoint', authenticateToken, 
     authorize('admin', 'super_admin'),
     SomeController.create);
   ```

### Upload File

1. Add middleware: `upload.single('field')` or `upload.array('files')`
2. Access file: `req.file` or `req.files`
3. Get URL: `getFileUrl(filename)`

### Add Validation

Use validators in `src/utils/validation.js`:
```javascript
if (!validateEmail(email)) {
  return errorResponse(res, 'Invalid email', { email: 'Invalid' }, 400);
}
```

---

## 📞 Support Resources

- **API Tests:** Run cURL commands from `TESTING_GUIDE.md`
- **Endpoint Details:** Check `API_DOCUMENTATION.md` for request/response
- **System Architecture:** Review `ARCHITECTURE.md` for design
- **Deployment:** See `SETUP_GUIDE.md` for production setup
- **Console Logs:** Run `npm run dev` to see request logs

---

## ✅ Pre-Launch Checklist

- [ ] Database initialized successfully
- [ ] Server runs without errors
- [ ] Health endpoint returns 200
- [ ] Login returns valid JWT token
- [ ] At least 10 endpoints tested
- [ ] File uploads working
- [ ] Admin panel connected
- [ ] Public website connected
- [ ] Error handling validated
- [ ] Rate limiting verified

---

**Last Updated:** 2024
**Backend Version:** 1.0.0
**Node Version Requirement:** 16.0.0+
