# Library Management Frontend

This is a simple React-based frontend built with Next.js to connect to the Library Service API.

## Core Technology
- **Next.js (App Router)**: The framework used to organize pages and routes.
- **Axios**: Used for making HTTP requests to the Django backend.
- **React Hooks**: `useState` and `useEffect` are used for managing data and lifecycle.

## Project Structure
- `src/app/`: Contains your pages.
  - `page.js`: The home page (Book List).
  - `login/page.js`: The login screen.
- `src/lib/api.js`: The Axios configuration that adds the "Token" header automatically.

## How it works (For Beginners)

### 1. The API Helper (`src/lib/api.js`)
We use an "interceptor". Every time you call `api.get()` or `api.post()`, it checks if a token exists in your browser's `localStorage`. If it finds one, it adds `Authorization: Token <key>` to the request headers so Django knows who you are.

### 2. Login Flow
- User enters credentials.
- Frontend sends them to Django's `/api/core/token/`.
- Django returns a token string.
- Frontend saves it in `localStorage.setItem('token', ...)`.

### 3. Displaying Books
- The home page uses `useEffect` to trigger a fetch once the page loads.
- It calls `api.get('/library/books/')`.
- The data is saved in a React variable called `books` using `useState`.

## How to Run
1. Navigate to this folder: `cd library-frontend`.
2. Install dependencies: `npm install`.
3. Start the project: `npm run dev`.
4. Open your browser at [http://localhost:3000](http://localhost:3000).

**Note:** Ensure your backend application is running on `http://127.0.0.1:8000` for the connection to work.
