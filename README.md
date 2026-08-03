# NovaCart — Ecommerce Business Platform

A full-stack ecommerce platform built with **Django REST Framework** (backend) and **Next.js** (frontend). It ships with separate, role-based interfaces for **admins** (manage the store) and **customers** (browse, buy, and talk to support), plus dashboards, inventory, orders, reports, and analytics.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Roles](#roles)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Pages](#pages)
- [API Endpoints](#api-endpoints)
- [Deployment Notes](#deployment-notes)

---

## Overview

Small to medium ecommerce businesses need a simple, self-hosted platform to run their store — admins to manage the catalog/inventory and customers to browse, order, and get support. NovaCart provides all of it in one place with a clean, modern UI.

---

## Features

### Storefront (Customer side)
- **Homepage** — attractive landing page with a "Browse Products" CTA and contact details.
- **Product browsing** — search by name/SKU/category, category filtering, and sorting (newest, name, price).
- **Product detail** — image, price, stock status, quantity selector, and order placement.
- **Ask about a product** — start a support conversation about any product.
- **Messaging / Support chat** — conversation threads with the admin, read/unread counts, and delete chat.
- **My Orders** — list of placed orders with status badges.
- **Customer dashboard** — order summary (total orders, pending, delivered, total spent) and recent orders.
- **Auth** — register (email + phone required) and login with JWT.

### Admin side
- **Dashboard** — KPIs, recent orders, and top products.
- **Product management** — full CRUD with name, price, SKU, stock, description, and image.
- **Category management** — CRUD with auto-generated slugs.
- **Inventory management** — stock levels, adjustments, movement history, and low-stock alerts.
- **Order management** — view all orders and update status (pending/shipped/delivered/cancelled).
- **Customers** — list/detail views showing email and phone, order history, and spend metrics.
- **Reports** — sales, inventory, orders, and top products with CSV export.
- **Analytics** — KPIs, revenue trend line chart, status mix, category performance, and customer insights.
- **Messages** — all product-support conversations; reply to and delete chats.
- **Settings** — site-wide settings.

### Cross-cutting
- **Role-based access control** — customers and admins see only their own interfaces.
- **JWT authentication** — token auth with refresh and auto-logout on expiry.
- **Responsive UI** — Tailwind CSS + lucide-react icons.
- **Image upload** — product images served from media storage.
- **Env-based API URL** — backend base URL is configurable via `NEXT_PUBLIC_API_URL`.

---

## Roles

| Role | Access |
|---|---|
| **Admin** (`role = "admin"`) | Full admin panel: products, categories, inventory, orders, customers, reports, analytics, messages, settings. |
| **User** (`role = "user"`) | Storefront: browse products, place orders, view orders, message support, customer dashboard. |

> To create an admin, either set the role directly in the Django admin panel or via a shell command (see [Getting Started](#getting-started)).

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Backend** | Django 6.0, Django REST Framework |
| **Frontend** | Next.js 14, React 18, TypeScript |
| **Database** | SQLite (development), Django ORM |
| **Auth** | JWT (djangorestframework-simplejwt) |
| **Styling** | Tailwind CSS 3, lucide-react icons |
| **Image processing** | Pillow |

---

## Project Structure

```
.
├── Backend/
│   └── Ecom/                  # Django project
│       ├── config/            # settings, root urls
│       ├── accounts/          # auth (register/login), User model
│       ├── products_app/      # products & categories
│       ├── order_managment/   # orders & order items
│       ├── inventory_management/
│       ├── dashboard_app/
│       ├── customers_app/
│       ├── reports_app/
│       ├── analytics_app/
│       ├── messaging_app/     # support conversations
│       └── site_settings_app/
└── Frontend/                  # Next.js app
    └── src/
        ├── app/               # routes (storefront + admin + auth)
        ├── components/        # shared UI components
        └── lib/               # api config, fetch helpers
```

---

## Getting Started

### 1. Backend

```bash
cd Backend/Ecom
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r ../requirements.txt
python manage.py migrate
python manage.py runserver        # serves on http://127.0.0.1:8000
```

To create an admin user:

```bash
python manage.py shell -c "from django.contrib.auth import get_user_model; U=get_user_model(); u=U.objects.create_user(username='admin', email='admin@example.com', phone_number='+1234567890', password='yourpassword'); u.role='admin'; u.save()"
```

### 2. Frontend

```bash
cd Frontend
npm install
npm run dev                       # serves on http://localhost:3000
```

Then open **http://localhost:3000**.

---

## Environment Configuration

The frontend reads the backend base URL from an env file. Create `Frontend/.env.local`:

```
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

`.env*` files are gitignored, so your real URL is never committed. Set `NEXT_PUBLIC_API_URL` on your hosting platform before building in production.

---

## Pages

### Public / Storefront
| Route | Description |
|---|---|
| `/` | Homepage with Browse Products CTA and contact details |
| `/products` | Product listing with search, filter, and sort |
| `/products/[id]` | Product detail + order placement + "Ask about this product" |

### Customer (requires login)
| Route | Description |
|---|---|
| `/auth/login` · `/auth/register` | Sign in / create account |
| `/products/orders` | My orders |
| `/products/messages` | My support conversations |
| `/products/messages/[id]` | Individual chat thread |
| `/products/dashboard` | Customer dashboard summary |

### Admin (requires admin role)
| Route | Description |
|---|---|
| `/admin` | Dashboard |
| `/admin/products` | Product management |
| `/admin/categories` | Category management |
| `/admin/inventory` · `/admin/inventory/movements` | Inventory & movements |
| `/admin/orders` | Order management |
| `/admin/customers` · `/admin/customers/[id]` | Customer list & detail |
| `/admin/reports` | Reports |
| `/admin/analytics` | Analytics |
| `/admin/messages` · `/admin/messages/[id]` | Support conversations |
| `/admin/settings` | Settings |

---

## API Endpoints

All endpoints are under `/api/v1`.

### Auth
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/accounts/register/` | Public | Register (username, email, phone_number, password — email & phone required) |
| POST | `/accounts/login/` | Public | Login (username, password) |
| POST | `/token/refresh/` | Public | Refresh JWT access token |

### Products & Categories
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/products/` | Public | List products (`?category=<slug>`) |
| POST | `/products/create/` | Admin | Create product |
| GET/PUT/DELETE | `/products/<id>/` | Admin | Read/update/delete product |
| GET | `/categories/` | Public | List categories |
| POST | `/categories/create/` | Admin | Create category |
| GET/PUT/DELETE | `/categories/<id>/` | Admin | Read/update/delete category |

### Orders
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/orders/create/` | User | Place an order `{items:[{product_id, quantity}]}` |
| GET | `/orders/` | User | List own orders |
| GET | `/orders/<id>/` | User | Own order detail |
| GET | `/orders/admin/` | Admin | List all orders |
| GET | `/orders/admin/<id>/` | Admin | Order detail |
| PUT | `/orders/<id>/status/` | Admin | Update order status |

### Inventory
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/inventory/` | Admin | List inventory |
| GET | `/inventory/movements/` | Admin | Movement history |
| POST | `/inventory/adjust/` | Admin | Adjust stock |
| GET | `/inventory/low-stock/` | Admin | Low-stock items |
| GET | `/inventory/summary/` | Admin | Inventory summary |

### Customers
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/customers/` | Admin | List customers (email, phone, metrics) |
| GET | `/customers/<id>/` | Admin | Customer detail + order history |

### Reports
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/reports/sales/` | Admin | Sales report |
| GET | `/reports/sales/export.csv` | Admin | Export sales to CSV |
| GET | `/reports/inventory/` | Admin | Inventory report |
| GET | `/reports/orders/` | Admin | Orders report |
| GET | `/reports/top-products/` | Admin | Top products |

### Analytics
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/analytics/overview/` | Admin | KPIs, revenue trend, status mix, top products (`?days=N`) |
| GET | `/analytics/trend/` | Admin | Daily revenue/order trend |
| GET | `/analytics/status-mix/` | Admin | Order counts by status |
| GET | `/analytics/categories/` | Admin | Units/revenue per category |
| GET | `/analytics/customers/` | Admin | Customer insights |

### Messaging
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/messaging/start/` | User | Start a conversation about a product |
| GET | `/messaging/conversations/` | User/Admin | List conversations (own / all) |
| GET | `/messaging/conversations/<id>/` | Participant | Get messages |
| POST | `/messaging/conversations/<id>/` | Participant | Send a message |
| DELETE | `/messaging/conversations/<id>/` | Participant | Delete conversation |
| POST | `/messaging/conversations/<id>/read/` | Participant | Mark messages as read |

### Dashboard & Settings
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/dashboard/summary/` | Admin | Dashboard KPIs |
| GET | `/settings/` | Admin | Site settings |

---

## Deployment Notes

1. Set `NEXT_PUBLIC_API_URL` to your production backend URL **before** building the frontend.
2. Add your frontend origin to `CORS_ALLOWED_ORIGINS` in `Backend/Ecom/config/settings.py`.
3. Set `DEBUG = False`, `ALLOWED_HOSTS`, and a strong `SECRET_KEY` in production.
4. Use a production database (e.g. PostgreSQL) instead of SQLite for real deployments.
5. Serve Django static/media files via a web server (e.g. Nginx) in production.
