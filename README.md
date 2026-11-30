# Ayurvedic Medical Store Website: Development Guide

This folder holds the complete specification for building an online Ayurvedic medical store with a customer storefront and an admin panel. Hand these files to a developer (or build from them yourself) in the order listed below.

## Files

| File | Purpose |
|------|---------|
| **README.md** | Overview, tech stack, folder structure, build order |
| **FEATURES.md** | Every function for customers, admin and the system |
| **DESIGN.md** | Sitemap, page layouts, UI elements, design system |
| **DATABASE.md** | Tables, columns, relationships |
| **API.md** | Backend endpoints |
| **STOCK_MANAGEMENT.md** | Adding stock manually, by CSV/Excel import, and stock rules |

## Goal

An online store where customers can browse Ayurvedic medicines, herbs, oils and wellness products, add them to a cart and place orders. The shop owner (admin) manages products, stock, orders and customers from a protected dashboard.

## Recommended Tech Stack

Pick one stack and keep it simple. Suggested:

- **Frontend:** Next.js (React) with Tailwind CSS
- **Backend:** Node.js with Express (or Next.js API routes)
- **Database:** PostgreSQL (MySQL also works)
- **ORM:** Prisma
- **Auth:** JWT in HTTP-only cookies, passwords hashed with bcrypt
- **File upload and parsing:** multer, papaparse (CSV), SheetJS/xlsx (Excel)
- **Images:** Cloudinary or local /uploads folder
- **Payments (India):** Razorpay, plus Cash on Delivery
- **Email/SMS:** Nodemailer, Twilio or MSG91 for order updates

A lighter option for a student project: React + Node/Express + MySQL.

## Folder Structure

```
ayurveda-store/
  client/
    src/
      pages/            home, shop, product, cart, checkout, account, admin/*
      components/       Navbar, ProductCard, FilterPanel, CartDrawer, DataTable, Modal
      context/          AuthContext, CartContext
      services/         api.js (all fetch calls)
      styles/
  server/
    src/
      routes/           auth, products, categories, cart, orders, admin, stock, import
      controllers/
      middleware/       auth.js, adminOnly.js, upload.js, validate.js
      services/         csvImport.js, stockService.js, emailService.js
      prisma/           schema.prisma, seed.js
  docs/                 these md files
  .env.example
```

## Build Order

1. **Setup:** repo, database, auth (register, login, roles)
2. **Catalog:** categories, products, product images, search and filters
3. **Admin products:** add, edit, delete, image upload
4. **Stock:** batches, quantity, expiry, manual adjustment
5. **CSV/Excel import:** upload, preview, validate, commit
6. **Cart and checkout:** cart, address, order creation, stock deduction
7. **Payments:** Razorpay and Cash on Delivery
8. **Orders:** status flow, invoice PDF, customer order history
9. **Admin dashboard:** sales, low stock, expiring items, reports
10. **Polish:** emails, SEO, responsive checks, security review, deployment

## Environment Variables (.env.example)

```
DATABASE_URL=postgresql://user:pass@localhost:5432/ayurveda
JWT_SECRET=change_me
CLIENT_URL=http://localhost:3000
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
SMTP_HOST=
SMTP_USER=
SMTP_PASS=
CLOUDINARY_URL=
```

## Notes Specific to an Ayurvedic Store

- Show **batch number, manufacture date and expiry date** on stock records; never sell expired batches.
- Keep a **prescription required** flag for products that need a practitioner's advice.
- Record **GST rate and HSN code** per product so invoices are correct.
- Add a medical disclaimer in the footer and on product pages: products are not a substitute for professional medical advice.
- Store your **AYUSH / drug licence number** and GSTIN in settings and print them on invoices.
- Confirm local licensing and online-sale rules for your area before launch.
