# TeamForge

TeamForge helps people discover projects, share their skills, and find teammates.

## Current features

- Register and log in with Admin, Project Owner, or Member roles.
- Edit a profile with a bio, availability, and skills.
- Browse and search projects by title, description, or required skill.
- Project owners can create, edit, and delete their own projects. Admins can manage any project.
- Authenticated users can view project details.
- Members can send, withdraw, and reapply for join requests; owners and admins can accept or reject applicants.
- Responsive dashboard with navigation to projects and profiles.
- Skill-based teammate suggestions.
- Project Kanban boards with To Do, In Progress, and Done tasks.
- Admin dashboard for managing users and projects.
- Navbar notification count and read notifications for join-request decisions.
- Assign project team members to tasks and set task due dates.
- Move tasks between Kanban columns with drag-and-drop or move buttons.
- Team chat with automatic five-second refresh.
- Create, edit, complete, and delete project milestones.

## Requirements

- JDK 17 or newer
- Maven 3.9 or newer
- MySQL 8
- Node.js 18 or newer (npm is included)

Verify the tools in PowerShell:

```powershell
java -version
mvn -version
mysql --version
node --version
npm --version
```

## Setup on Windows

Run the following commands from the project root (`teamforge`).

### 1. Create the database

```powershell
cmd /c "mysql -u root -p < schema.sql"
```

Enter the MySQL root password when prompted. **This script drops and recreates the `teamforge` database**, then creates the tables and sample data. Back up any existing data first.

### 2. Start the backend

Open a PowerShell terminal:

```powershell
Set-Location .\backend
$env:DB_USER = "root"
$env:DB_PASSWORD = "your_mysql_password"

$bytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
$env:JWT_SECRET = [Convert]::ToBase64String($bytes)
$rng.Dispose()

mvn spring-boot:run
```

Keep this terminal open. The API runs at `http://localhost:8080`. If you restart the backend with a newly generated JWT secret, sign in again to get a token for that secret.

### 3. Start the frontend

Open a second PowerShell terminal:

```powershell
Set-Location .\frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Vite forwards `/api` requests to the backend on port `8080`; keep both servers running.

If PowerShell says `npm` is not recognized, install Node.js LTS, add its installation folder (usually `C:\Program Files\nodejs\`) to your Windows `Path`, then reopen PowerShell.

If `POST /api/projects` returns 404 after updating the source, restart the backend from the `backend` folder with `mvn spring-boot:run` so it loads the project API.

## Demo accounts

For local development only. All demo accounts use password `Password@123`.

| Role | Email |
|---|---|
| Admin | `admin@teamforge.dev` |
| Project Owner | `owner@teamforge.dev` |
| Member | `member@teamforge.dev` |

Project Owners can create projects and manage their own. Admins can manage any project. Members can browse and search projects.

## API

All endpoints except registration and login require `Authorization: Bearer <token>`.

| Method | Path | Access | Request body / query |
|---|---|---|---|
| POST | `/api/auth/register` | Public | `name`, `email`, `password`, `role` (`MEMBER` or `OWNER`) |
| POST | `/api/auth/login` | Public | `email`, `password` |
| POST | `/api/auth/logout` | Signed-in user | None; revokes the user's tokens |
| GET | `/api/auth/me` | Signed-in user | None; returns the current account |
| GET | `/api/profile` | Signed-in user | None; returns the current profile |
| PUT | `/api/profile` | Signed-in user | `name`, `bio`, `availability`, `skills` (list of names) |
| GET | `/api/projects` | Signed-in user | Optional `q` query; searches title, description, and required skills |
| GET | `/api/projects/{id}` | Signed-in user | None; returns project details |
| POST | `/api/projects` | Owner or Admin | `title`, `description`, `requiredSkills` (list of names) |
| PUT | `/api/projects/{id}` | Project owner or Admin | `title`, `description`, `requiredSkills` (list of names) |
| DELETE | `/api/projects/{id}` | Project owner or Admin | None |
| GET | `/api/join-requests/mine` | Signed-in user | None; returns the current user's join requests |
| POST | `/api/projects/{id}/join-requests` | Signed-in user | Optional `message` |
| DELETE | `/api/projects/{id}/join-requests/mine` | Signed-in user | Withdraw a pending request |
| GET | `/api/projects/{id}/join-requests` | Project owner or Admin | None; lists applicants |
| POST | `/api/projects/{id}/join-requests/{requestId}/accept` | Project owner or Admin | None |
| POST | `/api/projects/{id}/join-requests/{requestId}/reject` | Project owner or Admin | None |
| GET | `/api/notifications` | Signed-in user | Returns notification history and unread count |
| POST | `/api/notifications/read-all` | Signed-in user | Marks all notifications as read |
| POST | `/api/notifications/{id}/read` | Signed-in user | Marks one notification as read |
| GET | `/api/suggestions` | Signed-in user | Optional `projectId`; returns users ranked by matching skills |
| GET | `/api/projects/{id}/tasks` | Project team member, owner or Admin | Lists project tasks |
| POST | `/api/projects/{id}/tasks` | Project team member, owner or Admin | `title`, `description`, `status`, optional `assigneeId` |
| PUT | `/api/projects/{id}/tasks/{taskId}` | Project team member, owner or Admin | Updates title, description, status and assignee |
| DELETE | `/api/projects/{id}/tasks/{taskId}` | Project team member, owner or Admin | Deletes a task |
| GET | `/api/projects/{id}/members` | Signed-in user | Lists project owner and accepted team members |
| GET | `/api/projects/{id}/messages` | Project team member, owner or Admin | Lists project chat messages |
| POST | `/api/projects/{id}/messages` | Project team member, owner or Admin | `content` |
| GET | `/api/projects/{id}/milestones` | Project team member, owner or Admin | Lists project milestones |
| POST | `/api/projects/{id}/milestones` | Project team member, owner or Admin | `title`, `description`, `dueDate`, `status` |
| PUT | `/api/projects/{id}/milestones/{milestoneId}` | Project team member, owner or Admin | Updates milestone details and status |
| DELETE | `/api/projects/{id}/milestones/{milestoneId}` | Project team member, owner or Admin | Deletes a milestone |
| GET | `/api/admin/dashboard` | Admin | Returns user/project totals |
| GET | `/api/admin/users` | Admin | Lists all users |
| PUT | `/api/admin/users/{id}/enabled` | Admin | `enabled` boolean |
| DELETE | `/api/admin/users/{id}` | Admin | Deletes a non-admin user |
| GET | `/api/admin/projects` | Admin | Lists all projects |
| DELETE | `/api/admin/projects/{id}` | Admin | Deletes a project |
