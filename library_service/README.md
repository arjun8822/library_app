# Library Service

A Django-based library management system with API support.

## Features
- **Core App**: Handles authentication and shared utilities.
- **Library App**: Logic for books, members, and borrowing.
- **PostgreSQL**: Production-ready database configuration.
- **Custom Token Authentication**: Expiring tokens (default: 24 hours).
- **API Documentation**: OpenAPI 3.0 schema with Swagger UI and ReDoc.

---

## Setup Instructions

### 1. Environment Configuration
Create a `.env` file in the root directory (copy from `.env.example`):
```bash
DEBUG=True
SECRET_KEY=your-secret-key
DB_NAME=library_db
DB_USER=library_user
DB_PASSWORD=library_password
DB_HOST=localhost
DB_PORT=5432
```

### 2. Install Dependencies
```bash
pip install -r requirements.txt
```

### 3. Database & Superuser
```bash
python manage.py migrate
python manage.py createsuperuser
```

---

## Authentication

The API uses **Token Authentication** with custom expiration.

### Obtain a Token
Send a POST request with your credentials:
- **Endpoint**: `/api/core/token/`
- **Method**: `POST`
- **Body**: `{"username": "...", "password": "..."}`

**Example using curl:**
```bash
curl -X POST http://127.0.0.1:8000/api/core/token/ \
     -d "username=admin" \
     -d "password=password123"
```

### Use a Token
Include the token in the `Authorization` header for all requests:
`Authorization: Token <your_token_here>`

---

## API Endpoints

### Books
- `GET /api/library/books/` - List all books
- `POST /api/library/books/` - Create a new book
- `GET /api/library/books/{id}/` - Retrieve a book
- `PUT /api/library/books/{id}/` - Update a book
- `DELETE /api/library/books/{id}/` - Delete a book

### Members
- `GET /api/library/members/` - List all members
- `POST /api/library/members/` - Create a new member
- `GET /api/library/members/{id}/` - Retrieve a member
- `PUT /api/library/members/{id}/` - Update a member
- `DELETE /api/library/members/{id}/` - Delete a member

### Borrowing Operations
- `GET /api/library/borrowings/` - List all borrowings (Filter: `?member=<id>`, `?book=<id>`, `?returned_at=null`)
- `POST /api/library/borrowings/borrow/` - Borrow a book
    - Body: `{"book_id": 1, "member_id": 1, "due_date": "2024-12-31T23:59:59Z"}`
- `POST /api/library/borrowings/return/` - Return a book
    - Body: `{"borrowing_id": 1}`

---

## Token Expiration
Tokens are valid for **24 hours** by default. This can be configured in `settings.py` via:
`TOKEN_EXPIRED_AFTER_SECONDS = 86400`

---
 
## API Documentation

The project includes auto-generated API documentation:
- **Swagger UI**: [http://127.0.0.1:8000/api/docs/](http://127.0.0.1:8000/api/docs/)
- **OpenAPI Schema**: [http://127.0.0.1:8000/api/schema/](http://127.0.0.1:8000/api/schema/)

---

## Error Handling

The API uses a standardized error format:
```json
{
    "error": {
        "code": "ERROR_CODE",
        "message": "Human readable message",
        "details": {}
    }
}
```
**Common Error Codes:**
- `BOOK_ALREADY_BORROWED`: The book is currently out.
- `BORROWING_NOT_FOUND`: The borrowing ID provided is invalid.
- `BOOK_ALREADY_RETURNED`: The book has already been returned.
- `UNAUTHORIZED`: Invalid or missing token.
- `VALIDATION_ERROR`: Missing fields or invalid data formats.

---

## Testing

To run the test suite (uses a separate SQLite test database):
```bash
python manage.py test library --settings=library_service.test_settings
```

---

## Project Structure
- `core/`: Auth views and custom authentication logic.
- `library/`: Main business logic (Books, Borrowing).
- `library_service/`: Global settings and URL configuration.
