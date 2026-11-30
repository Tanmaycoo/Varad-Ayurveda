# API Reference

Base URL: `/api/v1`. All responses are JSON. Authenticated routes use a JWT in an HTTP-only cookie (or `Authorization: Bearer <token>`).

**Access levels:** Public, Customer (logged in), Admin (role admin or staff as noted).

**Standard error format**

```json
{ "success": false, "message": "Validation failed", "errors": [{ "field": "email", "message": "Invalid email" }] }
```

## 1. Auth

| Method | Endpoint | Access | Purpose |
|--------|----------|--------|---------|
| POST | /auth/register | Public | Create customer account |
| POST | /auth/login | Public | Login, set cookie |
| POST | /auth/logout | Customer | Clear cookie |
| GET | /auth/me | Customer | Current user |
| POST | /auth/forgot-password | Public | Send reset link |
| POST | /auth/reset-password | Public | Set new password with token |

## 2. Catalog (public)

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | /categories | Category tree |
| GET | /products | List with filters |
| GET | /products/:slug | Product detail with variants and images |
| GET | /products/search/suggest?q= | Search suggestions |
| GET | /products/:id/related | Related products |
| GET | /products/:id/reviews | Reviews |

**Query parameters for GET /products**

`q`, `category`, `brand`, `dosha`, `form`, `minPrice`, `maxPrice`, `inStock=true`, `sort` (relevance, price_asc, price_desc, newest), `page`, `limit`

**Sample response**

```json
{
  "success": true,
  "page": 1,
  "totalPages": 5,
  "total": 48,
  "products": [
    {
      "id": 12, "name": "Ashwagandha Churna", "slug": "ashwagandha-churna",
      "brand": "Vedic Herbs", "image": "/uploads/ash.jpg",
      "minPrice": 180, "maxMrp": 225, "inStock": true
    }
  ]
}
```

## 3. Cart

| Method | Endpoint | Access | Purpose |
|--------|----------|--------|---------|
| GET | /cart | Customer or guest | Get cart with totals |
| POST | /cart/items | Customer or guest | Body: `variantId`, `quantity` |
| PATCH | /cart/items/:id | Customer or guest | Change quantity |
| DELETE | /cart/items/:id | Customer or guest | Remove item |
| POST | /cart/coupon | Customer or guest | Apply coupon code |
| DELETE | /cart/coupon | Customer or guest | Remove coupon |

Adding or updating validates available (non-expired) stock and returns an error if insufficient.

## 4. Checkout and Orders

| Method | Endpoint | Access | Purpose |
|--------|----------|--------|---------|
| GET | /pincode/:pin | Public | Serviceability and delivery charge |
| POST | /orders | Customer | Create order from cart (address, payment method) |
| POST | /payments/razorpay/verify | Customer | Verify payment signature |
| POST | /payments/razorpay/webhook | Public (signed) | Payment events |
| GET | /orders | Customer | My orders |
| GET | /orders/:id | Customer | Order detail |
| GET | /orders/:id/invoice | Customer | Invoice PDF |
| POST | /orders/:id/cancel | Customer | Cancel before shipment |
| POST | /orders/:id/return | Customer | Request return |

## 5. Account

| Method | Endpoint | Access | Purpose |
|--------|----------|--------|---------|
| PATCH | /account/profile | Customer | Update name, phone |
| PATCH | /account/password | Customer | Change password |
| GET | /account/addresses | Customer | List |
| POST | /account/addresses | Customer | Add |
| PATCH | /account/addresses/:id | Customer | Edit |
| DELETE | /account/addresses/:id | Customer | Delete |
| POST | /products/:id/reviews | Customer | Add review |

## 6. Admin: Products

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | /admin/products | Table with search, filters, pagination |
| POST | /admin/products | Create product with variants |
| GET | /admin/products/:id | Full detail |
| PATCH | /admin/products/:id | Update |
| DELETE | /admin/products/:id | Delete (or deactivate if it has orders) |
| POST | /admin/products/bulk | Body: `ids`, `action` (activate, deactivate, delete) |
| POST | /admin/uploads/image | Upload product image (multipart) |
| CRUD | /admin/categories, /admin/brands | Manage |

**Sample create body**

```json
{
  "name": "Triphala Churna",
  "categoryId": 3, "brandId": 2,
  "form": "churna", "dosha": ["vata", "pitta", "kapha"],
  "prescriptionRequired": false,
  "gstRate": 5, "hsnCode": "30049011",
  "description": "...", "ingredients": "Amalaki, Bibhitaki, Haritaki",
  "variants": [
    { "sku": "TRI-100", "packSize": "100 g", "mrp": 160, "price": 150, "lowStockThreshold": 10 }
  ]
}
```

## 7. Admin: Stock

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | /admin/stock | Batches with filters: `status` (all, low, expiring, expired), `q` |
| POST | /admin/stock | Add stock manually (variant, batch, quantity, expiry, cost) |
| PATCH | /admin/stock/:batchId | Edit batch details |
| POST | /admin/stock/adjust | Adjust quantity with reason |
| GET | /admin/stock/ledger | Movement history with filters |
| GET | /admin/stock/export | Download current stock CSV |
| GET | /admin/stock/template | Download blank import template (CSV or XLSX) |
| POST | /admin/stock/import/preview | Upload file, return parsed rows and errors |
| POST | /admin/stock/import/commit | Commit a previewed job |
| GET | /admin/stock/import/:jobId | Job status and counts |
| GET | /admin/stock/import/:jobId/errors | Error report CSV |
| GET | /admin/stock/import | Past import jobs |

**Manual add body**

```json
{ "sku": "TRI-100", "batchNo": "B2401", "quantity": 100,
  "mfgDate": "2026-05-01", "expiryDate": "2028-04-30",
  "purchasePrice": 95, "supplier": "Vedic Herbs Pvt Ltd" }
```

**Adjust body**

```json
{ "batchId": 55, "changeQty": -3, "type": "damage", "note": "Broken bottles" }
```

**Import preview response**

```json
{
  "jobId": 17, "totalRows": 120, "validRows": 117, "invalidRows": 3,
  "preview": [ { "row": 2, "sku": "TRI-100", "batchNo": "B2401", "quantity": 100, "status": "valid" } ],
  "errors": [ { "row": 9, "field": "expiry_date", "message": "Date is in the past" } ]
}
```

## 8. Admin: Orders

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | /admin/orders | List with filters: status, payment, date range, search |
| GET | /admin/orders/:id | Detail |
| PATCH | /admin/orders/:id/status | Body: `status`, `note` |
| PATCH | /admin/orders/:id/shipping | Body: `courier`, `trackingNo` |
| POST | /admin/orders/:id/cancel | Cancel and restore stock |
| GET | /admin/orders/:id/invoice | Invoice PDF |
| GET | /admin/orders/:id/packing-slip | Packing slip PDF |

## 9. Admin: Others

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | /admin/dashboard | Summary numbers and chart data |
| GET | /admin/customers | List |
| GET | /admin/customers/:id | Detail with orders |
| CRUD | /admin/coupons | Manage coupons |
| CRUD | /admin/banners | Manage banners |
| GET | /admin/reports/sales | Params: from, to, groupBy |
| GET | /admin/reports/stock-valuation | |
| GET | /admin/reports/expiry | |
| GET | /admin/reports/low-stock | |
| GET / PATCH | /admin/settings | Store settings |
| CRUD | /admin/staff | Admin only |
| GET | /admin/audit-logs | Admin only |

## 10. Middleware

1. `authRequired`: verifies JWT
2. `roleRequired('admin')` or `roleRequired('admin','staff')`
3. `validate(schema)`: request validation (Zod or Joi)
4. `upload.single('file')`: multer, limit 5 MB for imports, 2 MB for images
5. `rateLimit`: stricter on /auth/login and /admin/stock/import

## 11. Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK |
| 201 | Created |
| 400 | Validation error |
| 401 | Not logged in |
| 403 | Not allowed |
| 404 | Not found |
| 409 | Conflict (duplicate SKU, insufficient stock) |
| 422 | File could not be parsed |
| 429 | Too many requests |
| 500 | Server error |
