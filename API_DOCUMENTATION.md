# Techniplast Backend API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
All authenticated endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer {token}
```

---

## Response Format

### Success Response
```json
{
  "success": true,
  "data": { ... }
}
```

### Paginated Response
```json
{
  "success": true,
  "data": [ ... ],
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
  "message": "Error description",
  "errors": { ... }
}
```

---

## API Endpoints

### Authentication

#### Login
**POST** `/auth/login`

Request:
```json
{
  "email": "admin@techniplast.com",
  "password": "Admin@123"
}
```

Response:
```json
{
  "success": true,
  "data": {
    "token": "eyJhb...",
    "user": {
      "id": 1,
      "email": "admin@techniplast.com",
      "firstName": "Admin",
      "lastName": "User",
      "role": "super_admin"
    }
  }
}
```

#### Get Profile
**GET** `/auth/profile` (Authenticated)

Response:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "email": "admin@techniplast.com",
    "first_name": "Admin",
    "last_name": "User",
    "role": "super_admin",
    "status": "active"
  }
}
```

#### Update Profile
**PUT** `/auth/profile` (Authenticated)

Request:
```json
{
  "firstName": "Updated",
  "lastName": "Name"
}
```

#### Change Password
**POST** `/auth/change-password` (Authenticated)

Request:
```json
{
  "oldPassword": "Admin@123",
  "newPassword": "NewPass@123",
  "confirmPassword": "NewPass@123"
}
```

---

### Pages Management

#### Create Page (Admin)
**POST** `/admin/pages` (Admin Auth Required)

Request:
```json
{
  "title": "Privacy Policy",
  "content": "<h1>Privacy Policy</h1>...",
  "metaTitle": "Privacy Policy - Techniplast",
  "metaDescription": "Our privacy policy",
  "metaKeywords": "privacy, policy",
  "customScripts": "<script>...</script>",
  "ogTitle": "Privacy Policy",
  "ogDescription": "Read our privacy policy",
  "ogImage": "https://...",
  "status": "published"
}
```

#### Get All Pages (Admin)
**GET** `/admin/pages?page=1&limit=10&status=published`

#### Get Page by ID (Admin)
**GET** `/admin/pages/:id`

#### Update Page (Admin)
**PUT** `/admin/pages/:id` (Same request body as create)

#### Delete Page (Admin)
**DELETE** `/admin/pages/:id`

#### Get Page by Slug (Public)
**GET** `/pages/:slug`

---

### Categories Management

#### Create Category (Admin)
**POST** `/admin/categories` (Admin Auth Required)

Request:
```json
{
  "name": "HDPE Jars",
  "description": "High-density polyethylene jars...",
  "imageUrl": "/uploads/hdpe-jars.jpg",
  "metaTitle": "HDPE Jars - Techniplast",
  "metaDescription": "Premium HDPE jars...",
  "metaKeywords": "hdpe, jars, packaging",
  "customScripts": "<script>...</script>"
}
```

#### Get All Categories (Admin)
**GET** `/admin/categories?page=1&limit=10&status=active`

#### Get All Categories (Public)
**GET** `/categories`

Returns:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "HDPE Jars",
      "slug": "hdpe-jars",
      "product_count": 42,
      "status": "active"
    }
  ]
}
```

#### Get Category by Slug (Public)
**GET** `/categories/:slug`

---

### Products Management

#### Create Product (Admin)
**POST** `/admin/products` (Admin Auth Required)

Request:
```json
{
  "categoryId": 1,
  "name": "HDPE Jar 500ml",
  "shortDescription": "500ml HDPE jar",
  "fullDescription": "Detailed description...",
  "sku": "HDPE-500ML-001",
  "metaTitle": "HDPE Jar 500ml",
  "metaDescription": "Premium 500ml HDPE jar",
  "metaKeywords": "hdpe, jar, 500ml",
  "customScripts": "",
  "status": "active"
}
```

#### Get Product (Admin)
**GET** `/admin/products/:id`

Returns Product with:
- Basic Info
- Images Array
- Videos Array
- Specifications Array

#### Get Products by Category (Public)
**GET** `/products/category/:slug?page=1&limit=12`

#### Get Product by Slug (Public)
**GET** `/products/:slug`

#### Search Products (Public)
**GET** `/products/search?q=jar&limit=10`

---

### Blog Management

#### Create Blog Post (Admin)
**POST** `/admin/blogs` (Admin Auth Required)

Request:
```json
{
  "blogCategoryId": 1,
  "title": "New Packaging Solutions",
  "content": "<h1>Blog content...</h1>",
  "excerpt": "Short excerpt",
  "featuredImage": "/uploads/blog1.jpg",
  "metaTitle": "New Packaging Solutions",
  "metaDescription": "Learn about our new solutions",
  "metaKeywords": "packaging, solutions",
  "customScripts": "",
  "status": "published",
  "tags": ["packaging", "innovation"]
}
```

#### Get Blog Post (Admin)
**GET** `/admin/blogs/:id`

#### Get Published Blogs (Public)
**GET** `/blogs?page=1&limit=10`

#### Get Blog by Slug (Public)
**GET** `/blogs/:slug`

Increments view count and returns post with tags.

#### Get Blogs by Category (Public)
**GET** `/blogs/category/:slug?page=1&limit=10`

#### Search Blogs (Public)
**GET** `/blogs/search?q=packaging`

---

### Events Management

#### Create Event (Admin)
**POST** `/admin/events` (Admin Auth Required)

Request:
```json
{
  "title": "Annual Packaging Summit 2024",
  "description": "Join us for the largest packaging event...",
  "featuredImage": "/uploads/event1.jpg",
  "eventDate": "2024-06-15",
  "eventTime": "09:00:00",
  "location": "Convention Center, New Delhi",
  "metaTitle": "Annual Packaging Summit 2024",
  "metaDescription": "Join our annual summit",
  "metaKeywords": "event, packaging, summit",
  "customScripts": "",
  "status": "upcoming"
}
```

#### Get All Events (Admin)
**GET** `/admin/events?page=1&limit=10&status=upcoming`

#### Get Events (Public)
**GET** `/events?page=1&limit=10`

#### Get Upcoming Events (Public)
**GET** `/events/upcoming?limit=5`

#### Get Event by Slug (Public)
**GET** `/events/:slug`

---

### FAQ Management

#### Create FAQ Category (Admin)
**POST** `/admin/faq-categories` (Admin Auth Required)

Request:
```json
{
  "name": "General Questions",
  "pageType": "homepage",
  "displayOrder": 1
}
```

#### Create FAQ Item (Admin)
**POST** `/admin/faq` (Admin Auth Required)

Request:
```json
{
  "faqCategoryId": 1,
  "question": "What is your return policy?",
  "answer": "We offer 30-day returns...",
  "displayOrder": 1
}
```

#### Get All FAQ (Admin)
**GET** `/admin/faq?page=1&limit=10`

#### Update FAQ Item (Admin)
**PUT** `/admin/faq/:id`

#### Get FAQ by Category (Public)
**GET** `/faq/category/:slug`

#### Get FAQ for Page (Public)
**GET** `/faq/homepage`

---

### Leads Management

#### Submit Lead Form (Public)
**POST** `/leads`

Request:
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "phone": "+91-98765-43210",
  "company": "ABC Corp",
  "message": "Interested in your products"
}
```

#### Get All Leads (Admin)
**GET** `/admin/leads?page=1&limit=10&status=new`

#### Get Lead (Admin)
**GET** `/admin/leads/:id`

#### Update Lead (Admin)
**PUT** `/admin/leads/:id`

Request:
```json
{
  "status": "contacted",
  "assignedTo": 1,
  "notes": "Called customer"
}
```

#### Get Lead Statistics (Admin)
**GET** `/admin/leads/statistics`

Returns:
```json
{
  "success": true,
  "data": {
    "total": 150,
    "new": 45,
    "contacted": 30,
    "qualified": 40,
    "converted": 30,
    "rejected": 5
  }
}
```

---

### Contact Messages

#### Submit Contact Form (Public)
**POST** `/contact`

Request:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+91-98765-43210",
  "subject": "Product Inquiry",
  "message": "I have a question about your products"
}
```

#### Get All Messages (Admin)
**GET** `/admin/contact-messages?page=1&limit=10&status=unread`

#### Get Message (Admin)
**GET** `/admin/contact-messages/:id`

Marks as read automatically.

#### Reply to Message (Admin)
**PUT** `/admin/contact-messages/:id`

Request:
```json
{
  "replyMessage": "Thank you for your inquiry..."
}
```

---

### Settings Management

#### Get All Settings (Admin)
**GET** `/admin/settings` (Admin Auth Required)

#### Get Public Settings
**GET** `/settings`

Returns: site_title, site_description, site_logo, company info, and tracking IDs.

#### Update Settings (Admin)
**PUT** `/admin/settings` (Admin Auth Required)

Request:
```json
{
  "site_title": "Techniplast - Premium Packaging",
  "site_description": "Leading packaging solutions provider",
  "company_phone": "+91-1234-567890",
  "company_email": "info@techniplast.com",
  "company_address": "Office Address",
  "google_analytics_id": "UA-XXXXX",
  "google_tag_manager_id": "GTM-XXXXX",
  "meta_pixel_id": "XX1234XXXX",
  "popup_form_enabled": true
}
```

#### Upload Logo (Admin)
**POST** `/admin/settings/logo` (Admin Auth Required, Multipart Form)

Form Data:
- `file`: Image file (PNG, JPG, WebP, GIF - Max 5MB)

#### Get SEO Settings (Admin)
**GET** `/admin/settings/seo` (Admin Auth Required)

#### Update SEO Settings (Admin)
**PUT** `/admin/settings/seo` (Admin Auth Required)

Request:
```json
{
  "googleAnalytics": "UA-XXXXX",
  "googleTagManager": "GTM-XXXXX",
  "metaPixel": "XX1234XXXX",
  "searchConsole": "verification-code",
  "robotsContent": "User-agent: *\nDisallow:"
}
```

---

## Error Codes

| Code | Message |
|------|---------|
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Invalid/expired token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource not found |
| 422 | Unprocessable Entity - Validation failed |
| 429 | Too Many Requests - Rate limit exceeded |
| 500 | Internal Server Error |

---

## Rate Limiting

- **Login**: 5 attempts per 15 minutes
- **API**: 100 requests per 15 minutes
- **File Upload**: 20 uploads per hour

---

## File Upload

### Supported Formats
- **Images**: JPEG, PNG, WebP, GIF
- **Max Size**: 5MB per file

### Upload Endpoints
- `POST /upload/product` - Upload product images
- `POST /upload/blog` - Upload blog images
- `POST /upload/page` - Upload page images

### Request Format (Multipart)
```
POST /upload/product
Content-Type: multipart/form-data

file: [binary image data]
altText: "Product image description"
titleTag: "Product Name"
```

### Response
```json
{
  "success": true,
  "data": {
    "id": 1,
    "imageUrl": "/uploads/products/uuid-filename.jpg",
    "altText": "...",
    "titleTag": "..."
  }
}
```

---

## Pagination

All list endpoints support pagination:

Query Parameters:
- `page` (default: 1) - Page number
- `limit` (default: 10, max: 100) - Items per page
- `status` (optional) - Filter by status

Example:
```
GET /admin/pages?page=2&limit=20&status=published
```

---

## Sorting & Filtering

### Supported Filters
- `status` - Filter by status (active, draft, published, etc.)
- `category` - Filter by category ID

### Default Sorting
- Most endpoints sort by `created_at DESC`
- Ordered lists sort by `display_order ASC`

---

## Best Practices

1. **Always include Content-Type header**
   ```
   Content-Type: application/json
   ```

2. **Handle rate limiting**
   - Check `X-RateLimit-Remaining` header
   - Implement exponential backoff

3. **Use pagination for large datasets**
   - Don't fetch all records at once
   - Limit to 10-50 items per request

4. **Validate inputs client-side**
   - Reduces server load
   - Better UX with instant feedback

5. **Cache static data**
   - Categories don't change frequently
   - Settings can be cached for 1 hour

6. **Handle errors gracefully**
   - Always check `success` field
   - Parse error messages for users

---

## Example: Complete Product Flow

### 1. Get Categories
```bash
curl http://localhost:5000/api/categories
```

### 2. Get Products in Category
```bash
curl http://localhost:5000/api/products/category/hdpe-jars
```

### 3. Get Product Details
```bash
curl http://localhost:5000/api/products/hdpe-jar-500ml
```

### 4. Submit Lead Form
```bash
curl -X POST http://localhost:5000/api/leads \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "email": "john@example.com",
    "phone": "+91-9876543210",
    "message": "Interested in bulk orders"
  }'
```

---

## Support

For API issues or questions:
1. Check SETUP_GUIDE.md for configuration
2. Review database.sql for schema
3. Check server logs for errors
4. Ensure all required environment variables are set
