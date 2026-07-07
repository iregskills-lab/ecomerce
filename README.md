# Ecommerce Business Project

## Backend (Django)

### Setup
```bash
cd Backend/Ecom
python manage.py runserver
```

### Auth API
| Endpoint | Method | Description |
|---|---|---|
| `/api/v1/accounts/register/` | POST | Register a new user |
| `/api/v1/accounts/login/` | POST | Login with credentials |
| `/api/v1/accounts/logout/` | POST | Logout current user |

### Models
- **User** — Custom user model extending `AbstractUser` with `username`, `email`, `password`, `first_name`, `last_name`

### Tech Stack
- Django 6.0
- Django REST Framework
