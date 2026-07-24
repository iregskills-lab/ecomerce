# NovaCart — Ecommerce Business Platform

A full-stack ecommerce platform built with Django REST Framework and Next.js. Provides role-based admin and user interfaces for managing products, categories, and orders.

## Problem

Small to medium ecommerce businesses need a simple, self-hosted platform to manage product catalogs with role-based access — admin users to manage inventory and regular users to browse/purchase. Most solutions are either too complex (full CMS) or lack structured product organization (categories, SKU tracking, stock management).

## Features

- **Role-based access** — Admin (product/category management) and User (browse products)
- **Product CRUD** — Create, read, update, delete products with name, price, SKU, stock, description, and image
- **Category management** — Create, edit, delete categories with auto-generated slugs
- **Category-based filtering** — Browse/filter products by category via query parameter
- **JWT authentication** — Token-based auth with refresh, auto-logout on expiry
- **Image upload** — Product image support with media serving
- **Admin dashboard** — Overview page with recent orders and top products
- **Responsive UI** — Tailwind CSS with grid/list view toggle, search, and sort

## Tech Stack

| Layer | Technology |
|---|---|
| **Backend** | Django 6.0, Django REST Framework 3.17 |
| **Frontend** | Next.js 14, React 18, TypeScript |
| **Database** | SQLite (development), Django ORM |
| **Auth** | JWT (djangorestframework-simplejwt) |
| **Styling** | Tailwind CSS 3, lucide-react icons |
| **Image processing** | Pillow |

## Getting Started

### Backend

```bash
cd Backend/Ecom
python -m venv venv
source venv/bin/activate
pip install -r ../requirements.txt
python manage.py migrate
python manage.py runserver
```

### Frontend

```bash
cd Frontend
npm install
npm run dev
```

## API Endpoints

### Auth
| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/v1/accounts/register/` | Public |
| POST | `/api/v1/accounts/login/` | Public |
| POST | `/api/v1/token/refresh/` | Public |

### Products
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/v1/products/` | Public | List all (optional `?category=<slug>`) |
| POST | `/api/v1/products/create/` | Admin | Create product |
| PUT | `/api/v1/products/<id>/` | Admin | Update product |
| DELETE | `/api/v1/products/<id>/` | Admin | Delete product |

### Categories
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/v1/categories/` | Public | List all categories |
| POST | `/api/v1/categories/create/` | Admin | Create category |
| GET | `/api/v1/categories/<id>/` | Admin | Get category detail |
| PUT | `/api/v1/categories/<id>/` | Admin | Update category |
| DELETE | `/api/v1/categories/<id>/` | Admin | Delete category |