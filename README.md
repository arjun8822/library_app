# MyLibrary Management System

A full-stack library management application built with **Django (REST Framework)** and **Next.js**.

## Docker Orchestration

The project is fully containerized using Docker Compose. The stack consists of three main services:

1.  **`db`**: A PostgreSQL 15 database to store book, member, and borrowing records.
2.  **`backend`**: A Django REST API that handles business logic, authentication, and data management.
3.  **`frontend`**: A Next.js web application providing a premium user interface for librarians.

## How to Get Started

### 1. Prerequisites
Ensure you have **Docker Desktop** installed and running on your machine.

### 2. Launch the Stack
Run the following command in the project root:

```bash
docker-compose up --build
```

> **Note**: On first run, this will build the images, migrate the database, and seed sample data. This may take 2-4 minutes depending on your internet connection.

### 3. Access the Applications
Once the containers are healthy, you can access the system at:

*   **Frontend UI**: [http://localhost:3000](http://localhost:3000)
*   **Django Admin**: [http://localhost:8000/admin/](http://localhost:8000/admin/)
*   **Swagger API Docs**: [http://localhost:8000/api/docs/](http://localhost:8000/api/docs/)

---

## Troubleshooting

### Docker Daemon Issues
If you see an error like `Cannot connect to the Docker daemon`, ensure that **Docker Desktop** is open and the service status is "Running". You can start it via applications or by running `open -a Docker`.

### Build Progress
To see detailed logs during the image build (helpful if `pip install` or `npm build` seems stuck), use the plain progress flag:
```bash
docker-compose build --progress=plain
```

### Clearing Stuck Builds
If a build fails and you want to ensure a completely clean start:
```bash
docker builder prune -f
docker-compose down --rmi all
docker-compose up --build
```

---

## Technical Details

- **Backend**: Python 3.12 (Slim), Django 6.0, PostgreSQL 15.
- **Frontend**: Node 20 (Alpine), Next.js 16 (React 19).
- **Optimization**: `.dockerignore` files are used in both applications to exclude large directories (like `node_modules` and `venv`) from the build context, ensuring fast and efficient builds.

---

## Admin Credentials

The system automatically creates a superuser account on startup:

*   **Username**: `admin`
*   **Password**: `Password#1`

---

## Data Population

By default, the system runs a management command on startup to populate the database with ~50 books, ~20 members, and ~100 borrowing records for testing purposes.

### How to Disable Data Population
If you want to start with a fresh, empty database, you can disable the auto-population:

1.  Open `library_service/docker-entrypoint.sh`.
2.  Comment out or remove the following line (around line 30):
    ```bash
    # python manage.py populate_data
    ```
3.  Rebuild and restart the containers:
    ```bash
    docker-compose up --build
    ```

---

## Project Structure

*   `/library_service`: Django backend application and Docker configuration.
*   `/library-frontend`: Next.js frontend application and Docker configuration.
*   `docker-compose.yml`: Root orchestration file.
