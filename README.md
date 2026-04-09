# dotnet-docker-compose — Full Stack Boilerplate

**Stack:** React (Vite + TypeScript) · ASP.NET Web API (.NET 9) · SQL Server (Docker)

Follows the Development Plan. A minimal Users CRUD example wired end-to-end.

## Project Structure

```
dotnet-docker-compose/
├── docker-compose.yml
├── docker-compose.override.yml
├── .env
├── .gitignore
├── backend/
│   ├── DotnetDockerCompose.sln
│   └── DotnetDockerCompose.Api/
│       ├── DotnetDockerCompose.Api.csproj
│       ├── Dockerfile
│       ├── Program.cs
│       ├── appsettings.json
│       ├── appsettings.Development.json
│       ├── Controllers/UsersController.cs
│       ├── Data/AppDbContext.cs
│       ├── Models/User.cs
│       └── Migrations/
└── frontend/
    ├── Dockerfile
    ├── package.json
    ├── vite.config.ts
    ├── tsconfig.json
    ├── index.html
    └── src/
        ├── main.tsx
        ├── App.tsx
        ├── index.css
        └── features/users/
            ├── UserList.tsx
            └── userApi.ts
```

## Prerequisites

- Docker Desktop
- .NET 9 SDK (only if running backend from IDE)
- Node.js 20+ (only if running frontend locally)

## Initial Setup

1. Copy / verify `.env`. Password: `YourStrong!Passw0rd`
2. Restore and create the initial EF migration (one-time):

   ```bash
   # From backend/
   dotnet restore DotnetDockerCompose.sln

   # From backend/DotnetDockerCompose.Api/
   cd DotnetDockerCompose.Api
   dotnet ef migrations add InitialCreate
   ```

   The migration is applied automatically on API startup via `db.Database.Migrate()`.
   Open `backend/DotnetDockerCompose.sln` in Visual Studio or Rider to work on the backend.

## Mode A — IDE Debug (DB in Docker, API in Visual Studio/Rider)

```bash
# 1. Start only the database
docker compose up -d db

# 2. Open backend/DotnetDockerCompose.sln in your IDE
#    Press F5 — uses appsettings.Development.json (localhost:1433)

# 3. Run frontend separately
cd frontend
npm install
npm run dev

# 4. End of day
docker compose down
```

## Mode B — Full Docker (hot reload)

```bash
# 1. Start everything
docker compose up -d

# 2. Edit any .cs file → dotnet watch reloads API
#    Edit any .tsx file → Vite hot reloads frontend

# 3. Watch API logs
docker compose logs -f api

# 4. Add a new EF migration
docker compose exec api dotnet ef migrations add MigrationName --project DotnetDockerCompose.Api

# 5. End of day
docker compose down
```

## URLs

| Service  | URL                            |
|----------|--------------------------------|
| Frontend | http://localhost:5173          |
| API      | http://localhost:5000          |
| Swagger  | http://localhost:5000/swagger  |
| SQL      | localhost,1433 (sa / password) |

## API Endpoints

| Method | Path              | Description        |
|--------|-------------------|--------------------|
| GET    | /api/users        | List all users     |
| GET    | /api/users/{id}   | Get user by ID     |
| POST   | /api/users        | Create user        |
| PUT    | /api/users/{id}   | Update user        |
| DELETE | /api/users/{id}   | Delete user        |

## Quick Reference

| Command | What it does |
|---|---|
| `docker compose up -d db` | Start DB only (IDE mode) |
| `docker compose up -d` | Start DB + API + Frontend |
| `docker compose down` | Stop all, keep data |
| `docker compose down -v` | Stop all, delete DB data |
| `docker compose logs -f api` | Watch API logs live |
| `docker compose exec api bash` | Shell into API container |
| `dotnet ef migrations add <Name>` | Create new migration |
| `dotnet ef database update` | Apply migrations manually |
