# API Testing Guide

This guide walks you through testing all API endpoints for the Techniplast backend.

## Prerequisites

1. **Backend Running**: `npm run dev` (should be at `http://localhost:5000`)
2. **Database Initialized**: `npm run db:init` (then optionally `npm run db:seed`)
3. **Testing Tools**: cURL, Postman, or Insomnia
4. **JWT Token**: Generated from login endpoint

## Quick Setup for Testing

### 1. Login and Get Token

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@techniplast.com",
    "password": "Admin@123"
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "email": "admin@techniplast.com",
    "role": "super_admin",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

Save the token for authenticated requests.

### 2. Set Authorization Header

For all protected endpoints, include in request headers:
```
Authorization: Bearer {your_token_here}
```

---

## API Endpoints Testing

### Authentication Endpoints

#### 1. Login ✅
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@techniplast.com", "password": "Admin@123"}'
```

**Expected Status:** 200
**Expected Response:** Token + User info

---

#### 2. Get Profile 🔐
```bash
curl -X GET http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer {TOKEN}"
```

**Expected Status:** 200
**Expected Response:** Current user details

---

#### 3. Update Profile 🔐
```bash
curl -X PUT http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer {TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newemail@techniplast.com",
    "full_name": "New Name"
  }'
```

**Expected Status:** 200
**Expected Response:** Updated user profile

---

#### 4. Change Password 🔐
```bash
curl -X POST http://localhost:5000/api/auth/change-password \
  -H "Authorization: Bearer {TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "currentPassword": "Admin@123",
    "newPassword": "NewPassword@456"
  }'
```

**Expected Status:** 200
**Expected Response:** Success message

---

### Pages Management

#### 5. Get All Pages (Public)
```bash
curl -X GET "http://localhost:5000/api/pages?page=1&limit=10"
```

**Expected Status:** 200
**Expected Response:** Paginated list of pages

---

#### 6. Get Page by Slug (Public)
```bash
curl -X GET http://localhost:5000/api/pages/about-us
```

**Expected Status:** 200
**Expected Response:** Page details

---

#### 7. Search Pages (Public)
```bash
curl -X GET "http://localhost:5000/api/pages/search?keyword=about"
```

**Expected Status:** 200
**Expected Response:** Search results

---

#### 8. Create Page 🔐
```bash
curl -X POST http://localhost:5000/api/admin/pages \
  -H "Authorization: Bearer {TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Warranty",
    "content": "Our warranty policy...",
    "meta_title": "Product Warranty",
    "meta_description": "Learn about our warranty terms"
  }'
```

**Expected Status:** 201
**Expected Response:** Created page with ID

---

#### 9. Update Page 🔐
```bash
curl -X PUT http://localhost:5000/api/admin/pages/1 \
  -H "Authorization: Bearer {TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Title",
    "content": "Updated content..."
  }'
```

**Expected Status:** 200
**Expected Response:** Updated page

---

#### 10. Delete Page 🔐
```bash
curl -X DELETE http://localhost:5000/api/admin/pages/1 \
  -H "Authorization: Bearer {TOKEN}"
```

**Expected Status:** 200
**Expected Response:** Success message

---

### Product Categories

#### 11. Get All Categories (Public)
```bash
curl -X GET http://localhost:5000/api/categories
```

**Expected Status:** 200
**Expected Response:** List of categories

---

#### 12. Get Category by Slug (Public)
```bash
curl -X GET http://localhost:5000/api/categories/jars-containers
```

**Expected Status:** 200
**Expected Response:** Category details + product count

---

#### 13. Create Category 🔐
```bash
curl -X POST http://localhost:5000/api/admin/categories \
  -H "Authorization: Bearer {TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "New Category",
    "description": "Category description"
  }'
```

**Expected Status:** 201
**Expected Response:** Created category

---

#### 14. Update Category 🔐
```bash
curl -X PUT http://localhost:5000/api/admin/categories/1 \
  -H "Authorization: Bearer {TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated Category",
    "description": "Updated description"
  }'
```

**Expected Status:** 200
**Expected Response:** Updated category

---

#### 15. Delete Category 🔐
```bash
curl -X DELETE http://localhost:5000/api/admin/categories/1 \
  -H "Authorization: Bearer {TOKEN}"
```

**Expected Status:** 200
**Expected Response:** Success message

---

### Products

#### 16. Get All Products (Public, Paginated)
```bash
curl -X GET "http://localhost:5000/api/products?page=1&limit=10"
```

**Expected Status:** 200
**Expected Response:** Paginated products with images

---

#### 17. Get Products by Category (Public)
```bash
curl -X GET "http://localhost:5000/api/categories/jars-containers/products"
```

**Expected Status:** 200
**Expected Response:** Products in category

---

#### 18. Get Product by Slug (Public)
```bash
curl -X GET http://localhost:5000/api/products/hdpe-jar-500ml
```

**Expected Status:** 200
**Expected Response:** Complete product with images, videos, specs

---

#### 19. Search Products (Public)
```bash
curl -X GET "http://localhost:5000/api/products/search?keyword=jar"
```

**Expected Status:** 200
**Expected Response:** Search results

---

#### 20. Create Product 🔐
```bash
curl -X POST http://localhost:5000/api/admin/products \
  -H "Authorization: Bearer {TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "category_id": 1,
    "name": "New Jar",
    "short_description": "Short desc",
    "description": "Full description",
    "sku": "JAR-NEW-001",
    "price": 30.00,
    "discount_price": 25.00
  }'
```

**Expected Status:** 201
**Expected Response:** Created product

---

#### 21. Update Product 🔐
```bash
curl -X PUT http://localhost:5000/api/admin/products/1 \
  -H "Authorization: Bearer {TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated Jar",
    "price": 35.00
  }'
```

**Expected Status:** 200
**Expected Response:** Updated product

---

#### 22. Delete Product 🔐
```bash
curl -X DELETE http://localhost:5000/api/admin/products/1 \
  -H "Authorization: Bearer {TOKEN}"
```

**Expected Status:** 200
**Expected Response:** Success message

---

### Product Media (Images, Videos, Specifications)

#### 23. Upload Product Images 🔐
```bash
# Create a test image file or use an existing one
curl -X POST http://localhost:5000/api/admin/products/1/images \
  -H "Authorization: Bearer {TOKEN}" \
  -F "images=@/path/to/image1.jpg" \
  -F "images=@/path/to/image2.jpg"
```

**Expected Status:** 201
**Expected Response:** Array of uploaded images with URLs

---

#### 24. Get Product Images (Public)
```bash
curl -X GET http://localhost:5000/api/products/1/images
```

**Expected Status:** 200
**Expected Response:** List of product images

---

#### 25. Delete Product Image 🔐
```bash
curl -X DELETE http://localhost:5000/api/admin/products/1/images/1 \
  -H "Authorization: Bearer {TOKEN}"
```

**Expected Status:** 200
**Expected Response:** Success message

---

#### 26. Add Product Video 🔐
```bash
curl -X POST http://localhost:5000/api/admin/products/1/videos \
  -H "Authorization: Bearer {TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "video_url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "video_type": "youtube"
  }'
```

**Expected Status:** 201
**Expected Response:** Added video

---

#### 27. Get Product Videos (Public)
```bash
curl -X GET http://localhost:5000/api/products/1/videos
```

**Expected Status:** 200
**Expected Response:** List of videos

---

#### 28. Delete Product Video 🔐
```bash
curl -X DELETE http://localhost:5000/api/admin/products/1/videos/1 \
  -H "Authorization: Bearer {TOKEN}"
```

**Expected Status:** 200
**Expected Response:** Success message

---

#### 29. Add Product Specifications 🔐
```bash
curl -X POST http://localhost:5000/api/admin/products/1/specifications \
  -H "Authorization: Bearer {TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "specifications": [
      {"spec_name": "Weight", "spec_value": "100g"},
      {"spec_name": "Dimensions", "spec_value": "10cm x 5cm"}
    ]
  }'
```

**Expected Status:** 201
**Expected Response:** Added specifications

---

#### 30. Get Product Specifications (Public)
```bash
curl -X GET http://localhost:5000/api/products/1/specifications
```

**Expected Status:** 200
**Expected Response:** List of specifications

---

### Blogs

#### 31. Get All Blog Posts (Public)
```bash
curl -X GET "http://localhost:5000/api/blogs?page=1&limit=10"
```

**Expected Status:** 200
**Expected Response:** Published blog posts

---

#### 32. Get Blog by Slug (Public)
```bash
curl -X GET http://localhost:5000/api/blogs/the-future-of-plastic-recycling
```

**Expected Status:** 200
**Expected Response:** Blog post details

---

#### 33. Get Blogs by Category (Public)
```bash
curl -X GET "http://localhost:5000/api/blogs/category/1?page=1&limit=10"
```

**Expected Status:** 200
**Expected Response:** Category blog posts

---

#### 34. Search Blogs (Public)
```bash
curl -X GET "http://localhost:5000/api/blogs/search?keyword=recycling"
```

**Expected Status:** 200
**Expected Response:** Search results

---

#### 35. Create Blog Post 🔐
```bash
curl -X POST http://localhost:5000/api/admin/blogs \
  -H "Authorization: Bearer {TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "New Blog Post",
    "category_id": 1,
    "content": "Blog content here...",
    "meta_title": "Blog Title",
    "meta_description": "Blog description",
    "tags": [1, 2]
  }'
```

**Expected Status:** 201
**Expected Response:** Created blog post

---

#### 36. Update Blog Post 🔐
```bash
curl -X PUT http://localhost:5000/api/admin/blogs/1 \
  -H "Authorization: Bearer {TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Title",
    "content": "Updated content...",
    "status": 1
  }'
```

**Expected Status:** 200
**Expected Response:** Updated blog post

---

#### 37. Delete Blog Post 🔐
```bash
curl -X DELETE http://localhost:5000/api/admin/blogs/1 \
  -H "Authorization: Bearer {TOKEN}"
```

**Expected Status:** 200
**Expected Response:** Success message

---

#### 38. Get Blog Categories (Admin)
```bash
curl -X GET http://localhost:5000/api/admin/blog-categories \
  -H "Authorization: Bearer {TOKEN}"
```

**Expected Status:** 200
**Expected Response:** Blog categories

---

#### 39. Get Blog Tags (Admin)
```bash
curl -X GET http://localhost:5000/api/admin/blog-tags \
  -H "Authorization: Bearer {TOKEN}"
```

**Expected Status:** 200
**Expected Response:** Blog tags

---

### Events

#### 40. Get All Events (Public)
```bash
curl -X GET "http://localhost:5000/api/events?page=1&limit=10"
```

**Expected Status:** 200
**Expected Response:** List of events

---

#### 41. Get Upcoming Events (Public)
```bash
curl -X GET http://localhost:5000/api/events/upcoming
```

**Expected Status:** 200
**Expected Response:** Future events only

---

#### 42. Get Event by Slug (Public)
```bash
curl -X GET http://localhost:5000/api/events/trade-show-2024
```

**Expected Status:** 200
**Expected Response:** Event details

---

#### 43. Create Event 🔐
```bash
curl -X POST http://localhost:5000/api/admin/events \
  -H "Authorization: Bearer {TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "New Event",
    "description": "Event description",
    "event_date": "2024-07-15 10:00:00",
    "location": "Event location",
    "meta_title": "Event Title",
    "meta_description": "Event description"
  }'
```

**Expected Status:** 201
**Expected Response:** Created event

---

#### 44. Update Event 🔐
```bash
curl -X PUT http://localhost:5000/api/admin/events/1 \
  -H "Authorization: Bearer {TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Event",
    "status": 1
  }'
```

**Expected Status:** 200
**Expected Response:** Updated event

---

#### 45. Delete Event 🔐
```bash
curl -X DELETE http://localhost:5000/api/admin/events/1 \
  -H "Authorization: Bearer {TOKEN}"
```

**Expected Status:** 200
**Expected Response:** Success message

---

### FAQ

#### 46. Get All FAQs (Public)
```bash
curl -X GET "http://localhost:5000/api/faqs?page_type=all&page=1&limit=10"
```

**Expected Status:** 200
**Expected Response:** FAQ items

---

#### 47. Get FAQs by Category (Public)
```bash
curl -X GET "http://localhost:5000/api/faqs/category/1?page_type=all"
```

**Expected Status:** 200
**Expected Response:** Category FAQs

---

#### 48. Create FAQ Category 🔐
```bash
curl -X POST http://localhost:5000/api/admin/faq-categories \
  -H "Authorization: Bearer {TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Shipping",
    "description": "Shipping related questions"
  }'
```

**Expected Status:** 201
**Expected Response:** Created category

---

#### 49. Create FAQ Item 🔐
```bash
curl -X POST http://localhost:5000/api/admin/faq-items \
  -H "Authorization: Bearer {TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "category_id": 1,
    "question": "How long is shipping?",
    "answer": "Shipping takes 5-7 business days",
    "page_type": "all"
  }'
```

**Expected Status:** 201
**Expected Response:** Created FAQ item

---

#### 50. Update FAQ Item 🔐
```bash
curl -X PUT http://localhost:5000/api/admin/faq-items/1 \
  -H "Authorization: Bearer {TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "question": "Updated question",
    "answer": "Updated answer"
  }'
```

**Expected Status:** 200
**Expected Response:** Updated FAQ item

---

### Leads

#### 51. Submit Lead Form (Public)
```bash
curl -X POST http://localhost:5000/api/leads \
  -H "Content-Type: application/json" \
  -d '{
    "email": "client@example.com",
    "phone": "9876543210",
    "company_name": "Client Company",
    "message": "I'm interested in your products"
  }'
```

**Expected Status:** 201
**Expected Response:** Lead received message

---

#### 52. Get All Leads (Admin) 🔐
```bash
curl -X GET "http://localhost:5000/api/admin/leads?page=1&limit=10" \
  -H "Authorization: Bearer {TOKEN}"
```

**Expected Status:** 200
**Expected Response:** List of leads

---

#### 53. Get Lead Details 🔐
```bash
curl -X GET http://localhost:5000/api/admin/leads/1 \
  -H "Authorization: Bearer {TOKEN}"
```

**Expected Status:** 200
**Expected Response:** Lead details

---

#### 54. Update Lead Status 🔐
```bash
curl -X PUT http://localhost:5000/api/admin/leads/1 \
  -H "Authorization: Bearer {TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "qualified",
    "assigned_to": 1
  }'
```

**Expected Status:** 200
**Expected Response:** Updated lead

---

#### 55. Get Lead Statistics 🔐
```bash
curl -X GET http://localhost:5000/api/admin/leads/statistics \
  -H "Authorization: Bearer {TOKEN}"
```

**Expected Status:** 200
**Expected Response:** Lead count by status

---

### Contact Messages

#### 56. Submit Contact Form (Public)
```bash
curl -X POST http://localhost:5000/api/contact \
  -H "Content-Type: application/json" \
  -d '{
    "email": "inquirer@example.com",
    "name": "John Doe",
    "phone": "9876543210",
    "subject": "Product Inquiry",
    "message": "I have a question about your products"
  }'
```

**Expected Status:** 201
**Expected Response:** Message received confirmation

---

#### 57. Get All Contact Messages (Admin) 🔐
```bash
curl -X GET "http://localhost:5000/api/admin/contact-messages?page=1&limit=10" \
  -H "Authorization: Bearer {TOKEN}"
```

**Expected Status:** 200
**Expected Response:** List of contact messages

---

#### 58. Get Contact Message Details 🔐
```bash
curl -X GET http://localhost:5000/api/admin/contact-messages/1 \
  -H "Authorization: Bearer {TOKEN}"
```

**Expected Status:** 200
**Expected Response:** Message details

---

#### 59. Reply to Contact Message 🔐
```bash
curl -X POST http://localhost:5000/api/admin/contact-messages/1/reply \
  -H "Authorization: Bearer {TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "reply_message": "Thanks for your inquiry! We will get back to you soon."
  }'
```

**Expected Status:** 200
**Expected Response:** Reply sent confirmation

---

#### 60. Mark Message as Read 🔐
```bash
curl -X PATCH http://localhost:5000/api/admin/contact-messages/1/read \
  -H "Authorization: Bearer {TOKEN}"
```

**Expected Status:** 200
**Expected Response:** Message marked as read

---

### Settings

#### 61. Get Public Settings
```bash
curl -X GET http://localhost:5000/api/settings
```

**Expected Status:** 200
**Expected Response:** Public site settings

---

#### 62. Get All Settings (Admin) 🔐
```bash
curl -X GET http://localhost:5000/api/admin/settings \
  -H "Authorization: Bearer {TOKEN}"
```

**Expected Status:** 200
**Expected Response:** All settings

---

#### 63. Update Setting 🔐
```bash
curl -X PUT http://localhost:5000/api/admin/settings \
  -H "Authorization: Bearer {TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "site_title": "Techniplast - Quality Plastic Solutions",
    "site_description": "Leading plastic manufacturer"
  }'
```

**Expected Status:** 200
**Expected Response:** Updated settings

---

#### 64. Get SEO Settings (Admin) 🔐
```bash
curl -X GET http://localhost:5000/api/admin/seo-settings \
  -H "Authorization: Bearer {TOKEN}"
```

**Expected Status:** 200
**Expected Response:** SEO configuration

---

#### 65. Update SEO Settings 🔐
```bash
curl -X PUT http://localhost:5000/api/admin/seo-settings \
  -H "Authorization: Bearer {TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "google_analytics": "UA-123456789",
    "google_tag_manager": "GTM-XXXXXX",
    "meta_pixel_id": "123456789"
  }'
```

**Expected Status:** 200
**Expected Response:** Updated SEO settings

---

#### 66. Upload Logo 🔐
```bash
curl -X POST http://localhost:5000/api/admin/settings/logo \
  -H "Authorization: Bearer {TOKEN}" \
  -F "logo=@/path/to/logo.png"
```

**Expected Status:** 200
**Expected Response:** Logo uploaded with URL

---

#### 67. Health Check
```bash
curl -X GET http://localhost:5000/api/health
```

**Expected Status:** 200
**Expected Response:** 
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T12:00:00Z"
}
```

---

## Testing Checklist

Use this checklist to verify all endpoints work:

### Authentication
- [ ] Login with valid credentials
- [ ] Login with invalid credentials (should fail)
- [ ] Get profile (with token)
- [ ] Get profile (without token - should fail)
- [ ] Update profile
- [ ] Change password

### Content Management
- [ ] Create page
- [ ] Get all pages
- [ ] Get page by slug
- [ ] Search pages
- [ ] Update page
- [ ] Delete page

### Categories
- [ ] Get all categories
- [ ] Create category
- [ ] Update category
- [ ] Delete category

### Products
- [ ] Get all products
- [ ] Get products by category
- [ ] Get product by slug
- [ ] Create product
- [ ] Update product
- [ ] Delete product
- [ ] Upload images
- [ ] Add video
- [ ] Add specifications

### Blog
- [ ] Get all posts
- [ ] Get post by slug
- [ ] Create post
- [ ] Update post
- [ ] Delete post
- [ ] Manage categories
- [ ] Manage tags

### Events
- [ ] Get all events
- [ ] Get upcoming events
- [ ] Create event
- [ ] Update event
- [ ] Delete event

### FAQ
- [ ] Get FAQs
- [ ] Create FAQ category
- [ ] Create FAQ item

### Forms
- [ ] Submit lead form
- [ ] Get leads (admin)
- [ ] Submit contact form
- [ ] Reply to contact

### Settings
- [ ] Get settings
- [ ] Update settings
- [ ] Upload logo

---

## Common Issues & Fixes

| Issue | Fix |
|-------|-----|
| 401 Unauthorized | Make sure to include valid JWT token in Authorization header |
| 404 Not Found | Check endpoint URL and resource ID |
| 400 Bad Request | Validate JSON format and required fields |
| 413 Payload Too Large | File upload exceeds 5MB limit |
| 429 Too Many Requests | You've hit rate limiting - wait a few minutes |
| CORS Error | Backend CORS must be configured for your frontend origin |

---

## Performance Testing

### Test Large Pagination
```bash
curl -X GET "http://localhost:5000/api/products?page=1&limit=100"
```

### Test Search Performance
```bash
curl -X GET "http://localhost:5000/api/products/search?keyword=jar&page=1&limit=100"
```

### Test File Upload (Multiple)
```bash
curl -X POST http://localhost:5000/api/admin/products/1/images \
  -H "Authorization: Bearer {TOKEN}" \
  -F "images=@image1.jpg" \
  -F "images=@image2.jpg" \
  -F "images=@image3.jpg" \
  -F "images=@image4.jpg"
```

---

## Next Steps

1. Test all endpoints in this guide
2. Review API response formats in `API_DOCUMENTATION.md`
3. Update React frontend API calls to match these endpoints
4. Set up error handling for common HTTP status codes
5. Implement loading states and retry logic
6. Add request/response logging for debugging

---

## Support

For issues or questions:
1. Check `SETUP_GUIDE.md` for setup instructions
2. Review `API_DOCUMENTATION.md` for endpoint details
3. See `ARCHITECTURE.md` for system design overview
4. Check application logs: `npm run dev` console output
