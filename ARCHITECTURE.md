# Techniplast Backend - System Architecture & Design

## Overview

The Techniplast backend is a **Node.js + Express + MySQL** enterprise-level CMS API that powers both the public website and admin panel. It follows **MVC (Model-View-Controller)** architectural pattern with clear separation of concerns.

---

## Architecture Layers

### 1. **Presentation Layer (Routes & Controllers)**
- Handles HTTP requests and responses
- Validates input parameters
- Calls appropriate service/model methods
- Returns formatted responses

### 2. **Business Logic Layer (Models & Services)**
- Implements core business rules
- Executes database operations
- No HTTP logic here
- Reusable across different endpoints

### 3. **Data Access Layer (Database)**
- Direct MySQL queries
- Prepared statements (SQL injection prevention)
- Database connection pooling
- Schema management

### 4. **Middleware Layer**
- Authentication (JWT)
- Authorization (Role-based)
- Rate limiting
- File uploads
- Error handling
- CORS

### 5. **Utility Layer**
- Helper functions
- Password hashing
- Slug generation
- Validation functions
- Response formatting

---

## Directory Structure Explanation

```
backend/
│
├── src/
│   ├── config/
│   │   ├── app.js              # Express app initialization
│   │   │                        # Middleware setup, security headers, CORS
│   │   │
│   │   └── database.js         # MySQL connection pool
│   │                            # Connection pooling for performance
│   │
│   ├── controllers/            # Request handlers
│   │   ├── AuthController.js   # Login, profile, password
│   │   ├── PageController.js   # Page CRUD
│   │   ├── ProductController.js # Product & category CRUD
│   │   ├── ProductMediaController.js # Product images/videos/specs
│   │   ├── BlogController.js   # Blog posts & categories
│   │   ├── EventController.js  # Event management
│   │   ├── FAQController.js    # FAQ items & categories
│   │   ├── LeadController.js   # Leads & contact messages
│   │   └── SettingsController.js # Global settings
│   │
│   ├── models/                 # Database operations
│   │   ├── AdminUser.js        # Admin user queries
│   │   ├── Page.js             # Page queries
│   │   ├── Product.js          # Product & related queries
│   │   ├── Blog.js             # Blog & tag queries
│   │   ├── Event.js            # Event queries
│   │   ├── FAQ.js              # FAQ queries
│   │   ├── Lead.js             # Lead queries
│   │   ├── ContactMessage.js   # Contact message queries
│   │   └── GlobalSettings.js   # Settings queries
│   │
│   ├── middleware/
│   │   ├── auth.js             # JWT authentication & authorization
│   │   ├── upload.js           # Multer configuration for file uploads
│   │   └── rateLimiter.js      # Express-rate-limit setup
│   │
│   ├── utils/
│   │   ├── helpers.js          # Hashing, slug generation, pagination
│   │   ├── response.js         # Standardized response formatters
│   │   └── validation.js       # Input validation functions
│   │
│   ├── database.sql            # MySQL schema & initial data
│   └── server.js               # Entry point, route registration
│
├── uploads/                    # File storage
│   ├── products/               # Product images
│   ├── blogs/                  # Blog images
│   ├── pages/                  # Page images
│   └── settings/               # Logo & settings
│
├── package.json                # Dependencies & scripts
├── .env                        # Environment variables (local)
├── .env.example                # Example configuration
├── .gitignore                  # Git ignore rules
│
├── README.md                   # Quick start guide
├── SETUP_GUIDE.md             # Detailed setup instructions
├── API_DOCUMENTATION.md       # API reference
└── ARCHITECTURE.md            # This file
```

---

## Data Flow

### Example: Creating a Product

```
User (Admin Panel)
    ↓
Frontend Request: POST /api/admin/products
    ↓
Server receives request
    ↓
Route matches → ProductController.create()
    ↓
Controller validates input
    ↓
Controller calls productModel.create()
    ↓
Model executes INSERT query
    ↓
Database returns inserted ID
    ↓
Controller retrieves created product
    ↓
Controller returns response with successResponse()
    ↓
Response sent to frontend
```

### Example: Getting Product with Media

```
User (Public website)
    ↓
Frontend Request: GET /api/products/hdpe-jar-500ml
    ↓
Controller calls productModel.findBySlug()
    ↓
Model executes SELECT query
    ↓
Database returns product row
    ↓
Controller gets related:
   - Images via productImageModel.getByProduct()
   - Videos via productVideoModel.getByProduct()
   - Specs via productSpecificationModel.getByProduct()
    ↓
Controller returns complete product object
    ↓
Frontend receives and renders
```

---

## Authentication & Authorization

### JWT Flow

1. **Login**
   ```
   Client sends email/password → AuthController.login()
   → Verify password against DB
   → Generate JWT token
   → Return token to client
   ```

2. **Authenticated Request**
   ```
   Client sends request with: Authorization: Bearer {token}
   → Middleware extracts token
   → Verifies token signature
   → Decodes token to get user info
   → Attaches user to req.user
   → Proceeds to controller
   ```

3. **Authorization**
   ```
   authorize('super_admin', 'admin') middleware
   → Checks req.user.role
   → Compares with allowed roles
   → Either allows or denies access
   ```

### Roles
- **super_admin**: Full access to all features
- **admin**: Can manage content, leads, settings
- **editor**: Can only create/edit blog posts

---

## Database Schema Architecture

### Core Entity Relationships

```
┌─────────────────┐
│  admin_users    │
├─────────────────┤
│  id (PK)        │
│  email (UNQ)    │
│  password       │
│  role           │
│  status         │
└─────────────────┘
        ↓
   Author of
        ↓
┌─────────────────┐
│  blog_posts     │
├─────────────────┤
│  id (PK)        │
│  author_id (FK) │
│  blog_category  │
│  title          │
│  slug (UNQ)     │
│  content        │
└─────────────────┘
        ↓
   Has Tags
   (Many-to-Many)
        ↓
   ┌──────────────────┐
   │  blog_post_tags  │
   │  ├─ blog_post_id │
   │  └─ blog_tag_id  │
   └──────────────────┘


┌──────────────────────┐
│ product_categories   │
├──────────────────────┤
│ id (PK)              │
│ name                 │
│ slug (UNQ)           │
│ status               │
│ display_order        │
└──────────────────────┘
        ↓
    Contains
        ↓
   ┌────────────────┐      ┌─────────────────┐
   │    products    │◄────►│ product_images  │
   ├────────────────┤      ├─────────────────┤
   │ id (PK)        │      │ id (PK)         │
   │ category_id    │      │ product_id (FK) │
   │ name           │      │ image_url       │
   │ slug (UNQ)     │      │ alt_text        │
   │ status         │      │ display_order   │
   └────────────────┘      └─────────────────┘
        ↓
    ┌────────────────┐      ┌─────────────────┐
    │ product_videos │      │product_specs    │
    ├────────────────┤      ├─────────────────┤
    │ id (PK)        │      │ id (PK)         │
    │ product_id     │      │ product_id (FK) │
    │ video_url      │      │ spec_name       │
    │ video_type     │      │ spec_value      │
    └────────────────┘      └─────────────────┘


┌───────────────────┐
│  leads            │
├───────────────────┤
│ id (PK)           │
│ email             │
│ phone             │
│ status            │
│ assigned_to (FK)  │
└───────────────────┘
        ↓
   Contact from
        ↓
┌──────────────────────┐
│ contact_messages     │
├──────────────────────┤
│ id (PK)              │
│ email                │
│ message              │
│ status               │
│ replied_by (FK)      │
└──────────────────────┘
```

---

## Performance Optimizations

### 1. **Database Indexing**
```sql
-- Primary Keys (automatic)
-- Foreign Keys
KEY idx_category_id ON products(category_id)

-- Status/filter columns
KEY idx_status ON products(status)

-- Search columns
FULLTEXT INDEX ft_product_search ON products(name, short_description)

-- Ordering columns
KEY idx_created_at ON pages(created_at)

-- Combined indexes
KEY idx_products_category_status ON products(category_id, status)
```

### 2. **Connection Pooling**
```javascript
// config/database.js
const pool = mysql.createPool({
  connectionLimit: 10,      // Max 10 concurrent connections
  queueLimit: 0,
  waitForConnections: true,
  enableKeepAlive: true,    // Prevent connection timeouts
});
```

### 3. **Pagination**
- All list endpoints paginated (default 10/page)
- Prevents loading all records
- Reduces memory/bandwidth usage

### 4. **Caching Strategies**
- Frontend caches categories for 1 hour
- Global settings can be cached
- Blog posts cached based on publish status

### 5. **Query Optimization**
- Parameterized queries (prevent SQL injection)
- Select only needed columns
- Use LIMIT for large result sets
- Compound indexes for common filters

---

## Security Architecture

### XSS Prevention
```javascript
// Input sanitization
const sanitizeText = (text) => {
  return text
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    // ...
};
```

### SQL Injection Prevention
```javascript
// Parameterized queries (never concatenate)
const query = 'SELECT * FROM products WHERE id = ?';
const results = await database.query(query, [id]);
```

### Authentication
```javascript
// JWT token verification
const token = authHeader.split(' ')[1]; // "Bearer {token}"
const decoded = jwt.verify(token, JWT_SECRET);
req.user = decoded; // {id, email, role}
```

### Rate Limiting
```javascript
// Max 5 login attempts per 15 minutes
loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
});
```

---

## API Response Format

### Standard Success Response
```json
{
  "success": true,
  "data": { /* entity data */ }
}
```

### Paginated Response
```json
{
  "success": true,
  "data": [ /* array of entities */ ],
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 10,
    "totalPages": 10,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "User-friendly error message",
  "errors": {
    "email": "Invalid email format",
    "phone": "Phone must be at least 10 digits"
  }
}
```

---

## Error Handling

### Global Error Handler
```javascript
// Any unhandled error caught here
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({
    success: false,
    message: error.message || 'Internal server error'
  });
});
```

### Common Error Codes

| Status | Meaning |
|--------|---------|
| 200 | OK - Request successful |
| 201 | Created - Resource created |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Auth required |
| 403 | Forbidden - Access denied |
| 404 | Not Found - Resource missing |
| 429 | Too Many Requests - Rate limited |
| 500 | Server Error - Internal issue |

---

## Deployment Architecture

### Development
```
Local Machine
    ↓
npm run dev (auto-reload with nodemon)
    ↓
http://localhost:5000
```

### Production
```
┌──────────────────────────────┐
│   Client Requests            │
└──────────────────────┬───────┘
                       ↓
            ┌──────────────────┐
            │  Nginx Reverse   │
            │  Proxy           │
            └────────┬─────────┘
                     ↓
         ┌───────────────────────┐
         │  PM2 / Docker         │
         │  Node.js Process      │
         │  Port 5000            │
         └────────┬──────────────┘
                  ↓
         (Multiple instances with load balancing)
                  ↓
           ┌──────────────┐
           │  MySQL DB    │
           │  Connection  │
           │  Pool        │
           └──────────────┘
```

---

## Scaling Considerations

### Horizontal Scaling
1. Run multiple backend instances
2. Use Nginx/HAProxy for load balancing
3. Share database - single MySQL instance
4. Use Redis for session caching

### Vertical Scaling
1. Increase server resources (CPU, RAM)
2. Optimize queries and indexes
3. Increase connection pool size
4. Use caching layers

### Database Scaling
1. Regular backups
2. Read replicas for reports
3. Sharding if dataset becomes very large
4. Archive old data (leads, contact messages)

---

## Monitoring & Logging

### What to Monitor
- Request response times
- Error rates
- Database query performance
- File upload status
- JWT token errors

### Logging Strategy
```javascript
// In development
npm run dev  // Logs to console

// In production
app.use(morgan('combined')); // HTTP logs
console.error() for errors;  // Error logs
// Best: Ship logs to ELK stack or Splunk
```

---

## Key Design Patterns

### 1. **MVC Pattern**
- Models: Database queries - `models/`
- Views: API responses - `utils/response.js`
- Controllers: Business logic - `controllers/`

### 2. **Middleware Pattern**
- Authentication middleware checks auth
- Upload middleware handles files
- Rate limiter middleware prevents abuse

### 3. **Repository Pattern**
- Models act as repositories
- Single point of data access
- Reusable across endpoints

### 4. **Factory Pattern**
- Response formatters create consistent responses
- Error handlers create error responses

### 5. **Strategy Pattern**
- Different validators for different input types
- Different response formats for different scenarios

---

## Future Enhancements

1. **Caching Layer**
   - Redis for sessions and frequently accessed data
   - Reduces database load

2. **Search Enhancement**
   - Elasticsearch for advanced search
   - Full-text search across all content

3. **File Management**
   - S3/Cloud storage for files
   - CDN for image delivery

4. **API Documentation**
   - Swagger/OpenAPI specification
   - Auto-generated docs

5. **Analytics**
   - Track user behavior
   - Monitor API performance
   - Generate reports

6. **Notifications**
   - Email for lead confirmations
   - SMS for urgent messages
   - Push notifications

7. **Versioning**
   - API v2 with improved endpoints
   - Backward compatibility

---

## Conclusion

The Techniplast backend uses proven architectural patterns to ensure:
- **Scalability**: Easy to add features
- **Maintainability**: Clear code organization
- **Security**: Multiple layers of protection
- **Performance**: Optimized queries and caching
- **Reliability**: Error handling and logging

Each layer has a specific responsibility, making the codebase easy to test, debug, and extend.
