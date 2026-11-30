# Features and Functions

Priority: **MVP** = required for launch. **P2** = add after launch.

## 1. Customer Storefront

### Browsing and search
- **MVP** Home page with banner, featured categories, best sellers, new arrivals
- **MVP** Category and sub-category pages (Churna, Vati/Tablets, Asava/Arishta, Taila/Oils, Herbs, Skin and Hair, Immunity, Digestive, Joint Care)
- **MVP** Search bar with suggestions (by name, ingredient, ailment)
- **MVP** Filters: category, price range, brand, dosha (Vata, Pitta, Kapha), form, in stock only
- **MVP** Sort: relevance, price low to high, price high to low, newest
- **MVP** Pagination or infinite scroll
- **P2** Shop by concern (stress, sleep, digestion, hair fall, immunity)
- **P2** Recently viewed products

### Product page
- **MVP** Image gallery with zoom
- **MVP** Name, brand, price, MRP, discount percentage, stock status
- **MVP** Description, ingredients, benefits, dosage and usage, precautions
- **MVP** Pack size selector (50 g, 100 g, 200 g and so on, as variants)
- **MVP** Quantity selector and Add to Cart / Buy Now
- **MVP** Medical disclaimer block
- **P2** Customer reviews and ratings
- **P2** Related products

### Cart and checkout
- **MVP** Cart drawer and cart page: change quantity, remove, see subtotal, GST, delivery charge, total
- **MVP** Coupon code field
- **MVP** Guest checkout or login
- **MVP** Address form with PIN code check
- **MVP** Payment: Razorpay (UPI, card, netbanking) and Cash on Delivery
- **MVP** Order confirmation page and email
- **MVP** Block checkout when stock is insufficient

### Account
- **MVP** Register, login, logout, forgot password
- **MVP** Profile and saved addresses
- **MVP** Order history with status tracking and invoice download
- **P2** Wishlist
- **P2** Reorder button

### Other pages
- **MVP** About, Contact (form plus store address and map link), FAQ, Shipping and Returns, Privacy Policy, Terms
- **P2** Blog on Ayurveda tips (SEO)
- **P2** WhatsApp chat button

## 2. Admin Panel

Access only for users with role **admin** (or **staff** with limited rights).

### Dashboard
- **MVP** Cards: today's sales, orders pending, low-stock items, items expiring in 60 days
- **MVP** Sales chart (last 7 and 30 days)
- **MVP** Recent orders table
- **P2** Top selling products, customer growth

### Product management
- **MVP** Add, edit, delete, activate or deactivate a product
- **MVP** Fields: name, SKU, category, brand, description, ingredients, benefits, dosage, precautions, price, MRP, GST rate, HSN code, form, dosha, prescription required, images
- **MVP** Variants (pack sizes) with their own SKU, price and stock
- **MVP** Bulk actions: activate, deactivate, delete, change category
- **MVP** Search and filter the product table

### Stock management (details in STOCK_MANAGEMENT.md)
- **MVP** Add stock manually with batch number, expiry date, quantity, purchase price
- **MVP** **Import stock from CSV or Excel** with preview and error report
- **MVP** Manual stock adjustment with reason (damage, expired, correction)
- **MVP** Stock ledger: every in/out movement is recorded
- **MVP** Low-stock threshold per product, alert on dashboard
- **MVP** Expiry tracking and expired-batch blocking
- **MVP** Export current stock to CSV
- **P2** Barcode scanning for stock entry
- **P2** Purchase orders and supplier management

### Order management
- **MVP** Order list with filters (status, date, payment)
- **MVP** Order detail: items, customer, address, payment
- **MVP** Update status: Placed, Confirmed, Packed, Shipped, Delivered, Cancelled, Returned
- **MVP** Enter courier name and tracking number
- **MVP** Print invoice and packing slip (PDF)
- **MVP** Cancel order and restore stock
- **P2** Refund handling, shipping label integration (Shiprocket)

### Customers
- **MVP** Customer list with order count and total spent
- **P2** Block customer, send offers

### Marketing and content
- **MVP** Banner manager for home page
- **MVP** Coupon manager (percentage or flat, minimum order, expiry, usage limit)
- **P2** Category and brand manager, blog manager

### Settings
- **MVP** Store name, logo, address, phone, GSTIN, drug licence number
- **MVP** Delivery charge rules and free-delivery threshold
- **MVP** Staff accounts and roles
- **P2** Email templates

### Reports
- **MVP** Sales by date range, by product, by category
- **MVP** Stock valuation report, expiry report, low-stock report
- **MVP** Export reports to CSV
- **P2** GST summary report

## 3. System Functions

- Password hashing, JWT sessions, role-based access control
- Input validation on every endpoint
- Atomic stock deduction at order placement (database transaction)
- Automatic stock restore on cancellation
- Nightly job: flag batches expiring within 60 days and expired batches
- Email and SMS notifications: order placed, shipped, delivered, low stock (to admin)
- Audit log for admin actions (who changed price or stock, and when)
- Rate limiting on login and import endpoints
- Daily database backup

## 4. Order Status Flow

```
Placed -> Confirmed -> Packed -> Shipped -> Delivered
   |          |
   +----------+--> Cancelled
Delivered -> Return Requested -> Returned -> Refunded
```

## 5. Non-Functional Requirements

- Mobile first; works from 360 px width upward
- Page load under 3 seconds on 4G
- Accessible: keyboard navigation, alt text, contrast ratio of at least 4.5:1
- HTTPS everywhere
- SEO: page titles, meta descriptions, clean URLs, sitemap.xml
