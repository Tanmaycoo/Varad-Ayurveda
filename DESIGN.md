# Design Specification

## 1. Design Direction

A calm, trustworthy, clean look that suggests natural healing without clutter. Generous white space, real product photography, clear typography and obvious buttons.

### Design tokens

| Token | Suggested value | Use |
|-------|-----------------|-----|
| **primary** | #2F5D3A (deep herbal green) | Buttons, links, highlights |
| **primary-dark** | #1F4129 | Hover states, header |
| **accent** | #C8963E (turmeric gold) | Badges, offers, rating stars |
| **background** | #FAFAF7 | Page background |
| **surface** | #FFFFFF | Cards, panels |
| **text** | #1F2A24 | Body text |
| **muted** | #6B756F | Secondary text |
| **border** | #E3E6E0 | Dividers, inputs |
| **success** | #2E7D32 | In stock, delivered |
| **warning** | #E08A00 | Low stock, expiring |
| **danger** | #C62828 | Out of stock, errors |

### Typography

- **Headings:** a serif such as Playfair Display or Cormorant Garamond (traditional feel)
- **Body and UI:** Inter or Poppins
- **Scale:** 12, 14, 16, 18, 24, 32, 44 px; body is 16 px, line height 1.6

### Spacing and shape

- 8 px spacing grid (8, 16, 24, 32, 48, 64)
- Border radius: 8 px for cards and inputs, 999 px for pills and badges
- Soft shadow only on cards on hover
- Max content width 1200 px, 16 px side padding on mobile

### Breakpoints

| Name | Width | Product grid columns |
|------|-------|----------------------|
| Mobile | under 640 px | 2 |
| Tablet | 640 to 1023 px | 3 |
| Desktop | 1024 px and above | 4 |

## 2. Sitemap

### Customer site
```
/                     Home
/shop                 All products (filters, sort)
/category/:slug       Category listing
/product/:slug        Product detail
/search?q=            Search results
/cart                 Cart
/checkout             Checkout
/order/:id/success    Order confirmation
/login  /register  /forgot-password
/account              Profile
/account/orders       Order history
/account/orders/:id   Order detail and invoice
/account/addresses    Saved addresses
/wishlist             (P2)
/about  /contact  /faq  /shipping-returns  /privacy  /terms
```

### Admin site
```
/admin                       Dashboard
/admin/products              Product list
/admin/products/new          Add product
/admin/products/:id          Edit product
/admin/stock                 Stock overview and batches
/admin/stock/add             Add stock manually
/admin/stock/import          Import CSV / Excel
/admin/stock/ledger          Stock movement history
/admin/orders                Order list
/admin/orders/:id            Order detail
/admin/customers             Customers
/admin/coupons               Coupons
/admin/banners               Banners
/admin/reports               Reports
/admin/settings              Store settings, staff
```

## 3. Page Layouts

### 3.1 Global header

```
+----------------------------------------------------------------------+
| Free delivery above Rs 499  |  Call: +91 XXXXX XXXXX                 |
+----------------------------------------------------------------------+
| [LOGO]   [ Search products, herbs, concerns...      ]  Account  Cart(2)|
+----------------------------------------------------------------------+
| Home | Shop | Churna | Tablets | Oils | Herbs | Immunity | Contact    |
+----------------------------------------------------------------------+
```

- Sticky on scroll; on mobile it collapses to a menu icon, logo, search icon and cart icon
- Cart icon shows item count badge

### 3.2 Home

```
+----------------------------------------------------------------------+
| HERO BANNER (image + headline + [Shop Now])                          |
+----------------------------------------------------------------------+
| Shop by Category:  [Churna] [Tablets] [Oils] [Herbs] [Skin] [Hair]   |
+----------------------------------------------------------------------+
| Best Sellers                                              View all > |
| [Card] [Card] [Card] [Card]                                          |
+----------------------------------------------------------------------+
| Shop by Concern:  Stress | Sleep | Digestion | Immunity | Joint Pain |
+----------------------------------------------------------------------+
| Why Choose Us:  Authentic | Lab tested | Fast delivery | Easy returns|
+----------------------------------------------------------------------+
| New Arrivals                                                         |
| [Card] [Card] [Card] [Card]                                          |
+----------------------------------------------------------------------+
| Customer Reviews carousel                                            |
+----------------------------------------------------------------------+
| Newsletter signup                                                    |
+----------------------------------------------------------------------+
| FOOTER: links, address, licence no., GSTIN, disclaimer, payment icons|
+----------------------------------------------------------------------+
```

### 3.3 Product listing

```
+------------------+---------------------------------------------------+
| FILTERS          | Results: 48 products           Sort: [Relevance v]|
| Category  [ ]... |---------------------------------------------------|
| Price  [--o--o-] | [Card] [Card] [Card] [Card]                       |
| Brand     [ ]... | [Card] [Card] [Card] [Card]                       |
| Dosha     [ ]V   | [Card] [Card] [Card] [Card]                       |
| Form      [ ]... |                                                   |
| In stock only [x]|            < 1 2 3 4 >                            |
| [Clear filters]  |                                                   |
+------------------+---------------------------------------------------+
```

On mobile the filter panel becomes a **Filter** button that opens a bottom sheet.

### 3.4 Product card

```
+----------------------+
| [ product image ]    |  <- badge: "20% OFF" / "Low stock" / "Out of stock"
|                      |
| Brand                |
| Ashwagandha Churna   |
| 100 g                |
| Rs 180   Rs 225      |  price and struck MRP
| [ Add to Cart ]      |
+----------------------+
```

### 3.5 Product detail

```
+--------------------------+-------------------------------------------+
| [Main image]             | Breadcrumb: Home > Churna > Ashwagandha   |
| [thumb][thumb][thumb]    | Ashwagandha Churna                        |
|                          | Brand | Rating 4.5 (120)                  |
|                          | Rs 180  Rs 225  20% off  (incl. GST)      |
|                          | Pack size: [50 g] [100 g] [200 g]         |
|                          | Qty: [-] 1 [+]                            |
|                          | [ Add to Cart ]  [ Buy Now ]              |
|                          | PIN code check: [______] [Check]          |
|                          | In stock | Prescription: not required     |
+--------------------------+-------------------------------------------+
| Tabs: Description | Ingredients | Benefits | How to Use | Precautions |
+----------------------------------------------------------------------+
| Disclaimer: not a substitute for medical advice                      |
+----------------------------------------------------------------------+
| Reviews   |   Related products                                       |
+----------------------------------------------------------------------+
```

### 3.6 Cart

```
+------------------------------------------+---------------------------+
| Item           Price    Qty     Total    | ORDER SUMMARY             |
| [img] Name     Rs 180  [-]1[+]  Rs 180 x| Subtotal         Rs 360   |
| [img] Name     Rs 120  [-]2[+]  Rs 240 x| Discount         - Rs 30  |
|                                          | GST included     Rs 38    |
| Coupon: [________] [Apply]               | Delivery         Rs 40    |
|                                          | Total            Rs 370   |
|                                          | [ Proceed to Checkout ]   |
+------------------------------------------+---------------------------+
```

### 3.7 Checkout (single page, 3 sections)

1. **Contact and address:** name, phone, email, address, PIN, city, state
2. **Delivery and payment:** delivery option, Razorpay or Cash on Delivery
3. **Review and place order:** items, total, [Place Order]

### 3.8 Login / Register

Centered card with email, password, [Login], links for Forgot password and Create account. Register adds name and phone.

## 4. Admin Layouts

### 4.1 Admin shell

```
+-----------+----------------------------------------------------------+
| LOGO      | Page title                         Search   Admin name v |
|-----------|----------------------------------------------------------|
| Dashboard |                                                          |
| Products  |                    PAGE CONTENT                          |
| Stock     |                                                          |
| Orders    |                                                          |
| Customers |                                                          |
| Coupons   |                                                          |
| Banners   |                                                          |
| Reports   |                                                          |
| Settings  |                                                          |
+-----------+----------------------------------------------------------+
```

### 4.2 Dashboard

```
+---------------+---------------+---------------+----------------------+
| Today's Sales | New Orders    | Low Stock     | Expiring (60 days)   |
| Rs 12,400     | 9             | 14            | 6                    |
+---------------+---------------+---------------+----------------------+
| Sales (last 30 days) line chart                                      |
+---------------------------------------+------------------------------+
| Recent Orders table                   | Low Stock list [Restock]     |
+---------------------------------------+------------------------------+
```

### 4.3 Product list (admin)

```
[ + Add Product ]  [ Import CSV ]  [ Export ]     Search [________]
Filters: Category [v]  Status [v]  Stock [v]
+--+------+-----------------+----------+--------+-------+--------+-----+
|[]| Img  | Name / SKU      | Category | Price  | Stock | Status | ... |
+--+------+-----------------+----------+--------+-------+--------+-----+
|[]| [img]| Triphala Churna | Churna   | Rs 150 | 42    | Active | Edit|
|[]| [img]| Brahmi Oil      | Oils     | Rs 220 | 3     | Low    | Edit|
+--+------+-----------------+----------+--------+-------+--------+-----+
Bulk: [Activate] [Deactivate] [Delete]                      < 1 2 3 >
```

### 4.4 Add / Edit product form

Sections (tabs or stacked cards):

1. **Basic info:** name, slug (auto), SKU, category, brand, form, dosha, prescription required
2. **Description:** short description, long description, ingredients, benefits, dosage, precautions
3. **Pricing:** MRP, selling price, GST rate, HSN code
4. **Variants:** table of pack size, SKU, price, stock
5. **Inventory:** opening stock, low-stock threshold, batch number, expiry date
6. **Images:** drag and drop, reorder, set main image
7. **SEO:** meta title, meta description

Buttons: **Save**, **Save and add another**, **Cancel**.

### 4.5 Stock overview

```
[ + Add Stock ]  [ Import CSV/Excel ]  [ Adjust ]  [ Export ]
Tabs: All | Low Stock | Expiring Soon | Expired
+---------+----------------+--------+---------+------------+----------+
| SKU     | Product        | Batch  | Qty     | Expiry     | Status   |
+---------+----------------+--------+---------+------------+----------+
| TRI-100 | Triphala 100 g | B2401  | 42      | 2027-08-31 | OK       |
| BRA-200 | Brahmi Oil     | B2398  | 3       | 2026-12-15 | Expiring |
+---------+----------------+--------+---------+------------+----------+
```

### 4.6 Import stock screen

```
Step 1  Upload       [ Drag a .csv / .xlsx file here ]  [Download template]
Step 2  Map columns  File column  ->  System field   (auto-matched)
Step 3  Preview      First 20 rows, errors highlighted
Step 4  Confirm      Mode: (o) Add to existing stock  ( ) Replace stock
                     [ Import 120 valid rows ]  [ Download error report ]
```

Full rules are in STOCK_MANAGEMENT.md.

### 4.7 Order detail

Header with order number, date and status dropdown; blocks for items, customer, shipping address, payment, timeline; buttons **Print Invoice**, **Print Packing Slip**, **Cancel Order**.

## 5. UI Elements Library

Build these once and reuse them.

| Element | Notes |
|---------|-------|
| **Button** | Primary, secondary, outline, danger, icon, loading state |
| **Input, select, textarea** | Label above, helper text, inline error |
| **Checkbox, radio, toggle** | Large touch targets |
| **Search bar** | With suggestion dropdown |
| **Product card** | Shown in 3.4 |
| **Badge / pill** | Discount, stock status, order status |
| **Rating stars** | Read-only and input |
| **Quantity stepper** | Minus, number, plus |
| **Breadcrumb** | On listing and detail pages |
| **Tabs** | Product detail and admin forms |
| **Accordion** | FAQ, mobile filters |
| **Modal and drawer** | Cart drawer, confirmations |
| **Toast** | Success and error messages |
| **Data table** | Sort, select rows, pagination, empty state |
| **Pagination** | Numbered |
| **Stat card** | Dashboard numbers |
| **Charts** | Line and bar (Chart.js or Recharts) |
| **File upload** | Drag and drop with progress |
| **Stepper** | Import wizard, checkout |
| **Skeleton loader** | For lists and detail pages |
| **Empty state** | Icon, message, action button |
| **Date picker** | Expiry and report ranges |

## 6. Status Colors

| Status | Color token |
|--------|-------------|
| In stock, Delivered | success |
| Low stock, Expiring, Pending | warning |
| Out of stock, Expired, Cancelled | danger |
| Shipped, Confirmed | primary |

Always pair color with text so meaning is not carried by color alone.

## 7. Accessibility Checklist

- Every image has alt text
- Visible focus outline on all interactive elements
- Form errors are announced and tied to their fields
- Contrast ratio at least 4.5:1
- Entire flow works with keyboard only
- Touch targets at least 44 by 44 px
