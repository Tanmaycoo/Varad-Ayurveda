# Database Design

PostgreSQL (MySQL compatible). All tables have `id` (primary key), `created_at` and `updated_at` unless noted. Money is stored as `NUMERIC(10,2)`.

## Entity Relationships

```
users 1---* addresses
users 1---* orders 1---* order_items *---1 product_variants
categories 1---* products 1---* product_variants 1---* stock_batches
product_variants 1---* stock_movements
products 1---* product_images
products 1---* reviews *---1 users
users 1---1 carts 1---* cart_items *---1 product_variants
coupons 1---* orders
import_jobs 1---* import_errors
```

## Tables

### users
| Column | Type | Notes |
|--------|------|-------|
| name | VARCHAR(100) | |
| email | VARCHAR(150) | unique |
| phone | VARCHAR(15) | |
| password_hash | VARCHAR(255) | bcrypt |
| role | ENUM | customer, staff, admin |
| is_active | BOOLEAN | default true |

### addresses
| Column | Type | Notes |
|--------|------|-------|
| user_id | FK users | |
| full_name, phone | VARCHAR | |
| line1, line2 | VARCHAR | |
| city, state | VARCHAR | |
| pincode | VARCHAR(6) | |
| is_default | BOOLEAN | |

### categories
| Column | Type | Notes |
|--------|------|-------|
| name | VARCHAR(100) | |
| slug | VARCHAR(120) | unique |
| parent_id | FK categories | nullable, for sub-categories |
| image_url | VARCHAR | |
| sort_order | INT | |
| is_active | BOOLEAN | |

### brands
| Column | Type | Notes |
|--------|------|-------|
| name | VARCHAR(100) | unique |
| slug | VARCHAR(120) | |

### products
| Column | Type | Notes |
|--------|------|-------|
| name | VARCHAR(200) | |
| slug | VARCHAR(220) | unique |
| category_id | FK categories | |
| brand_id | FK brands | |
| short_description | VARCHAR(300) | |
| description | TEXT | |
| ingredients | TEXT | |
| benefits | TEXT | |
| dosage_usage | TEXT | |
| precautions | TEXT | |
| form | ENUM | churna, vati, asava, arishta, taila, ghrita, kwath, bhasma, capsule, syrup, herb, other |
| dosha | SET | vata, pitta, kapha |
| prescription_required | BOOLEAN | default false |
| gst_rate | NUMERIC(4,2) | 5 or 12 typically |
| hsn_code | VARCHAR(10) | |
| is_active | BOOLEAN | |
| meta_title, meta_description | VARCHAR | |

### product_variants
One row per sellable pack size. A product with no sizes still has one variant.

| Column | Type | Notes |
|--------|------|-------|
| product_id | FK products | |
| sku | VARCHAR(50) | unique, used in CSV import |
| barcode | VARCHAR(50) | nullable |
| pack_size | VARCHAR(30) | for example 100 g, 200 ml |
| mrp | NUMERIC(10,2) | |
| price | NUMERIC(10,2) | selling price |
| weight_grams | INT | for shipping |
| low_stock_threshold | INT | default 10 |
| is_active | BOOLEAN | |

### product_images
| Column | Type | Notes |
|--------|------|-------|
| product_id | FK products | |
| url | VARCHAR | |
| alt_text | VARCHAR | |
| sort_order | INT | |
| is_main | BOOLEAN | |

### stock_batches
Current stock lives in batches so each lot has its own expiry.

| Column | Type | Notes |
|--------|------|-------|
| variant_id | FK product_variants | |
| batch_no | VARCHAR(50) | unique per variant |
| quantity | INT | current remaining quantity, never below 0 |
| mfg_date | DATE | nullable |
| expiry_date | DATE | |
| purchase_price | NUMERIC(10,2) | cost per unit |
| supplier | VARCHAR(150) | nullable |
| received_on | DATE | |

Unique constraint: (variant_id, batch_no).

**Available stock of a variant** = sum of `quantity` over its batches where `expiry_date > today`.

### stock_movements (ledger, append only)
| Column | Type | Notes |
|--------|------|-------|
| variant_id | FK | |
| batch_id | FK stock_batches | nullable |
| change_qty | INT | positive for in, negative for out |
| type | ENUM | purchase, import, sale, cancel_restore, adjustment, damage, expired, return |
| reference | VARCHAR | order number, import job id, or note |
| user_id | FK users | who did it |
| created_at | TIMESTAMP | |

### carts and cart_items
| Table | Columns |
|-------|---------|
| carts | user_id (nullable), session_id (for guests) |
| cart_items | cart_id, variant_id, quantity |

### orders
| Column | Type | Notes |
|--------|------|-------|
| order_no | VARCHAR(20) | unique, for example AYU-2026-000123 |
| user_id | FK users | nullable for guest |
| status | ENUM | placed, confirmed, packed, shipped, delivered, cancelled, return_requested, returned |
| payment_method | ENUM | razorpay, cod |
| payment_status | ENUM | pending, paid, failed, refunded |
| razorpay_order_id, razorpay_payment_id | VARCHAR | |
| subtotal, discount, gst_amount, delivery_charge, total | NUMERIC | |
| coupon_id | FK coupons | nullable |
| shipping_name, shipping_phone, shipping_line1, shipping_line2, shipping_city, shipping_state, shipping_pincode | VARCHAR | copied at order time |
| courier, tracking_no | VARCHAR | |

### order_items
| Column | Type | Notes |
|--------|------|-------|
| order_id | FK | |
| variant_id | FK | |
| batch_id | FK stock_batches | batch the item was taken from |
| product_name, pack_size, sku | VARCHAR | snapshot |
| unit_price, gst_rate | NUMERIC | snapshot |
| quantity | INT | |

### order_status_history
order_id, status, note, changed_by, created_at.

### coupons
| Column | Type | Notes |
|--------|------|-------|
| code | VARCHAR(30) | unique |
| type | ENUM | percent, flat |
| value | NUMERIC | |
| min_order | NUMERIC | |
| max_discount | NUMERIC | nullable |
| usage_limit | INT | nullable |
| used_count | INT | |
| starts_at, expires_at | TIMESTAMP | |
| is_active | BOOLEAN | |

### reviews
product_id, user_id, rating (1 to 5), title, comment, is_approved.

### banners
title, image_url, link_url, sort_order, is_active.

### import_jobs
| Column | Type | Notes |
|--------|------|-------|
| user_id | FK | admin who ran it |
| file_name | VARCHAR | |
| mode | ENUM | add, replace |
| total_rows, success_rows, failed_rows | INT | |
| status | ENUM | uploaded, previewed, completed, failed |
| created_at | TIMESTAMP | |

### import_errors
import_job_id, row_number, field, message, raw_row (JSON).

### settings
Key-value rows: store_name, address, phone, gstin, drug_licence_no, free_delivery_above, delivery_charge, low_stock_default.

### audit_logs
user_id, action, entity, entity_id, old_value (JSON), new_value (JSON), created_at.

## Important Indexes

- products(slug), products(category_id), products(is_active)
- product_variants(sku)
- stock_batches(variant_id, expiry_date)
- orders(user_id), orders(status), orders(created_at)
- Full-text index on products(name, ingredients, short_description) for search

## Rules Enforced in the Database or Service Layer

1. `stock_batches.quantity` can never be negative (CHECK constraint)
2. Selling picks the **earliest-expiry non-expired batch first** (FEFO)
3. Order creation, stock deduction and ledger insert happen in **one transaction**
4. Prices and product names are **copied into order_items** so old orders never change
5. Deleting a product with order history is blocked; deactivate it instead
