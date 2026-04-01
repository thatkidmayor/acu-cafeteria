# ACU Cafeteria – Online Food Ordering System

A full-featured web-based food ordering platform for students of **Ajayi Crowther University (ACU)** to order meals from campus cafeterias online.

## 🌐 Live Demo
> Deployed via Cloudflare Pages

## ✅ Completed Features

### Student Side
- **Authentication** – Register with name, email, phone, matric number, hostel & password; Secure login/logout
- **Homepage** – Browse all campus cafeterias with search and category filtering
- **Restaurant Pages** – View full menu with images, categories, descriptions and prices
- **Cart System** – Add items, adjust quantities, add delivery location and special notes
- **Checkout** – View order summary, bank payment details, upload receipt photo
- **WhatsApp Integration** – Pre-filled WhatsApp message with order details sent to the cafeteria
- **Order Tracking** – Visual progress tracker (Pending → Confirmed → Preparing → Ready → Completed)
- **Receipt Upload** – Upload payment receipt image from order detail page

### Admin Panel
- **Dashboard** – Stats: total orders, pending orders, revenue, student count
- **Restaurant Management** – Add/edit/delete cafeterias with image upload
- **Menu Management** – Add/edit/delete menu items per restaurant with image upload, category, price, availability toggle
- **Order Management** – View all orders, update status via dropdown, view payment receipts
- **User Management** – View all registered students, block/unblock users

## 🏫 Campus Cafeterias
| Cafeteria | Specialty |
|-----------|-----------|
| Emeka Food Kabar | Shawarma, Chicken & Chips, Spaghetti |
| Green Corner | Rice varieties, Proteins |
| Bolbus Delight | Rice varieties, Proteins |
| Yellow Corner | Rice varieties, Proteins |
| Iya Debo | Nigerian home-style cooking |

## 🏠 Hostels Supported
**Female:** UFH, DLW, Premium Female  
**Male:** Ibadan, Lagos, Premium Male

## 🔑 Admin Login
- **Email:** `admin@acu.edu.ng`
- **Password:** `admin123`

## 📋 API Endpoints
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Register new student |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/restaurants` | List all cafeterias |
| GET | `/api/restaurants/:id` | Get restaurant + menu |
| POST | `/api/orders` | Place new order |
| GET | `/api/orders` | Get user orders |
| GET | `/api/orders/:id` | Order detail |
| PUT | `/api/orders/:id/receipt` | Upload receipt |
| POST | `/api/upload/receipt` | Upload receipt image |
| POST | `/api/upload/food-image` | Admin upload food/restaurant image |
| GET | `/api/admin/stats` | Dashboard stats |
| GET/POST/PUT/DELETE | `/api/admin/restaurants` | Manage restaurants |
| GET/POST/PUT/DELETE | `/api/admin/menu` | Manage menu items |
| GET | `/api/admin/orders` | All orders |
| PUT | `/api/admin/orders/:id/status` | Update order status |
| GET | `/api/admin/users` | All users |
| PUT | `/api/admin/users/:id/block` | Block/unblock user |

## 🗄️ Database Schema
- **users** – Student accounts (name, email, phone, matric, hostel, role)
- **restaurants** – Cafeteria info (name, description, WhatsApp, bank details)
- **menu_items** – Food items (name, price, category, image, availability)
- **orders** – Customer orders (user, restaurant, total, status, receipt)
- **order_items** – Line items per order
- **sessions** – Auth session tokens

## 🛠️ Tech Stack
- **Backend:** Hono (TypeScript) on Cloudflare Workers/Pages
- **Database:** Cloudflare D1 (SQLite)
- **Frontend:** Vanilla HTML/CSS/JavaScript with TailwindCSS CDN
- **Icons:** FontAwesome CDN
- **HTTP Client:** Axios CDN

## 🚀 Local Development
```bash
# Install dependencies
npm install

# Apply DB migrations
npm run db:migrate:local

# Seed with sample data
npm run db:seed

# Build
npm run build

# Start dev server
npm run dev:sandbox
```

## 📦 Deployment (Cloudflare Pages)
```bash
# Deploy to production
npm run deploy
```

## 🔮 Future Improvements
- Full payment gateway integration (Paystack / Flutterwave)
- Push notifications for order status updates
- Email receipts after order confirmation
- Vendor dashboard for each cafeteria owner
- Mobile app (React Native / Flutter)
- Live order tracking map
- Analytics dashboard (most ordered items, peak hours)
- Delivery scheduling system

## 📱 How to Use
1. **Register** an account as a student
2. **Browse** the homepage to find your cafeteria
3. **View the menu** and add items to cart
4. **Checkout** – review total and see bank account details
5. **Make payment** via bank transfer to the cafeteria account
6. **Upload receipt** as proof of payment
7. **Send via WhatsApp** – a pre-filled message is prepared for you
8. **Track your order** from the My Orders page

---
*Built for Ajayi Crowther University – CS Final Year Project Demo*
