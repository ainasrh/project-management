# Mini Project Management System

A complete working full-stack project utilizing a **FastAPI** backend and a **Next.js** frontend. This application provides a streamlined workspace to manage projects, create tasks, assign roles, track task statuses, and filter workloads.

---

## 1. Architecture Overview

This project is built using a clean, layered architecture to decouple components and ensure simple, maintainable development:

```
                    +-----------------------------+
                    |      Next.js Frontend       |
                    |   (Port 3000, App Router)   |
                    +--------------+--------------+
                                   | HTTP / JSON (JWT Authorization)
                                   v
                    +-----------------------------+
                    |       FastAPI Backend       |
                    |         (Port 8000)         |
                    +--------------+--------------+
                                   | SQL / ORM (SQLAlchemy)
                                   v
                    +-----------------------------+
                    |      PostgreSQL Database    |
                    |         (Port 5432)         |
                    +-----------------------------+
```

### Layer Breakdown
- **Presentation Layer (Frontend)**: Next.js components (`Sidebar`, `ProjectCard`, `TaskCard`, `CreateProjectModal`, `CreateTaskModal`) fetch resources from the backend API. User credentials and authorization JWT token are persisted in local storage.
- **API Routing (Routers)**: Thin FastAPI controllers (`auth`, `users`, `projects`, `tasks`) verifying path/query validation and dispatching requests to services.
- **Business Logic (Services)**: Dedicated services implementing operational logic, authorization assertions, and database transitions.
- **Data Access & Storage (Models & Database)**: SQLAlchemy ORM modeling entities and relationship maps, with migrations handled via Alembic.

---

## 2. Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    USERS {
        int id PK
        string name
        string email UK
        string password
        enum role "admin / developer"
    }
    PROJECTS {
        int id PK
        string name
        text description
        int created_by FK
        datetime created_at
        datetime updated_at
    }
    TASKS {
        int id PK
        string title
        text description
        enum status "todo / in_progress / done"
        int project_id FK
        int assigned_to FK
        date due_date
        datetime created_at
        datetime updated_at
    }

    USERS ||--o{ PROJECTS : "creates"
    USERS ||--o{ TASKS : "assigned to"
    PROJECTS ||--o{ TASKS : "contains"
```

---

## 3. Setup & Running Instructions

The easiest way to launch the entire ecosystem is through Docker Compose:

### Prerequisites
- [Docker](https://docs.docker.com/get-docker/)
- [Docker Compose](https://docs.docker.com/compose/install/)

### Running with Docker Compose
1. Clone or copy this workspace to your system.
2. In the root directory, execute:
   ```bash
   docker-compose up --build
   ```
3. Docker will build and run three containers:
   - **PostgreSQL**: Accessible at `localhost:5432`
   - **Backend (FastAPI)**: Accessible at `http://localhost:8000` (Swagger docs available at `http://localhost:8000/docs`)
   - **Frontend (Next.js)**: Accessible at `http://localhost:3000`

### Running Locally (Without Docker)

#### Database Setup
Create a PostgreSQL database named `project_management`.

#### Backend Setup
1. Navigate to `/backend`:
   ```bash
   cd backend
   ```
2. Create a virtual environment and activate it:
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Copy `.env.example` to `.env` and adjust variables (specifically `DATABASE_URL`):
   ```bash
   copy .env.example .env
   ```
5. Apply database migrations:
   ```bash
   alembic upgrade head
   ```
6. Create an initial admin user via the terminal script:
   ```bash
   python create_admin.py --name "Admin Name" --email "admin@example.com" --password "securepassword"
   ```
   Or run it interactively by omitting the arguments:
   ```bash
   python create_admin.py
   ```
7. Run the FastAPI development server:
   ```bash
   uvicorn app.main:app --reload
   ```

#### Frontend Setup
1. Navigate to `/frontend`:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Next.js development server:
   ```bash
   npm run dev
   ```
4. Access the dashboard at `http://localhost:3000`.

---

## 4. API Endpoints Reference

### Authentication
- `POST /api/auth/register`: Create a new user account.
- `POST /api/auth/login`: Authenticate and receive a JWT token.

### Projects
- `POST /api/projects/`: Create a new project.
- `GET /api/projects/`: List paginated projects.
- `PUT /api/projects/{project_id}`: Edit a project details.
- `DELETE /api/projects/{project_id}`: Remove a project and its tasks (Admins only).

### Tasks
- `POST /api/tasks/`: Create a new task.
- `GET /api/tasks/`: List and filter tasks (by project, status, assignee).
- `PUT /api/tasks/{task_id}/assign`: Assign task to a user.
- `PUT /api/tasks/{task_id}/status`: Set task status to `todo`, `in_progress`, or `done`.

### Users
- `POST /api/users/`: Create a user manually (Admins only).
- `GET /api/users/`: List users.
