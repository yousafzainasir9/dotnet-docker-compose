# dotnet-docker-compose — Full Stack Boilerplate

**Stack:** React (Vite + TypeScript) · ASP.NET Web API (.NET 9) · SQL Server (Docker)

Follows the Development Plan. A minimal Users CRUD example wired end-to-end.

## Project Structure

```
dotnet-docker-compose/
├── docker-compose.yml              # dev
├── docker-compose.override.yml     # dev (DB-only for IDE mode)
├── docker-compose.prod.yml         # prod
├── .env                            # dev secrets
├── .env.prod.example               # prod secrets template
├── .gitignore
├── backend/
│   ├── DotnetDockerCompose.sln
│   └── DotnetDockerCompose.Api/
│       ├── DotnetDockerCompose.Api.csproj
│       ├── Dockerfile              # dev (dotnet watch)
│       ├── Dockerfile.prod         # prod (non-root aspnet:alpine)
│       ├── Program.cs
│       ├── appsettings.json
│       ├── appsettings.Development.json
│       ├── Controllers/UsersController.cs
│       ├── Data/AppDbContext.cs
│       ├── Models/User.cs
│       └── Migrations/
└── frontend/
    ├── Dockerfile                  # dev (vite dev server)
    ├── Dockerfile.prod             # prod (nginx serving built assets)
    ├── nginx.conf                  # prod nginx config (SPA + /api proxy)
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

## Mode C — Production (hardened images)

Production uses separate files: `Dockerfile.prod` for each service and `docker-compose.prod.yml`. The key differences from dev:

- Backend runs on `aspnet:9.0-alpine` (runtime only, no SDK), as a **non-root user**, with a read-only filesystem and `no-new-privileges`.
- Frontend is built once with `npm run build` and served by **nginx** from static files. nginx proxies `/api/*` to the backend on the internal Docker network.
- **No bind mounts** of source code — images are self-contained and reproducible.
- **No hot reload, no dotnet watch, no Vite dev server.**
- Swagger is **disabled** in `Production` (see `Program.cs`).
- DB port `1433` is **not published** to the host; access via `docker compose exec db`.
- Resource limits, restart policy `unless-stopped`, JSON log rotation, and proper healthchecks on all services.
- CORS origins are read from `Cors:AllowedOrigins` (env var `Cors__AllowedOrigins`).

```bash
# 1. Create production env file from the example and set strong secrets
cp .env.prod.example .env.prod
# Edit .env.prod — especially SA_PASSWORD and CORS_ALLOWED_ORIGINS

# 2. Build and start the production stack
docker compose --env-file .env.prod -f docker-compose.prod.yml up -d --build

# 3. Watch logs
docker compose --env-file .env.prod -f docker-compose.prod.yml logs -f

# 4. Check health
curl http://localhost/                  # frontend (nginx)
curl http://localhost/api/users         # API via nginx proxy
docker compose --env-file .env.prod -f docker-compose.prod.yml ps

# 5. Stop
docker compose --env-file .env.prod -f docker-compose.prod.yml down

# 6. Stop and wipe the database volume
docker compose --env-file .env.prod -f docker-compose.prod.yml down -v
```

In production, the app is reached at `http://<host>:${FRONTEND_PORT}` (default `80`). The browser only talks to nginx; nginx internally forwards `/api/*` to the API container. The API container is not published to the host.

> **Tip:** For a real deployment, terminate TLS in front of this stack (a reverse proxy like Caddy/Traefik, or a cloud load balancer), and run migrations as a separate one-shot job instead of on every API start.

## URLs

### Development
| Service  | URL                            |
|----------|--------------------------------|
| Frontend | http://localhost:5173          |
| API      | http://localhost:5000          |
| Swagger  | http://localhost:5000/swagger  |
| SQL      | localhost,1433 (sa / password) |

### Production
| Service  | URL                            |
|----------|--------------------------------|
| Frontend | http://localhost/              |
| API      | http://localhost/api/ (via nginx proxy) |
| Health   | http://localhost/api/../health (internal) |
| SQL      | internal only — `docker compose exec db` |

## API Endpoints

| Method | Path              | Description        |
|--------|-------------------|--------------------|
| GET    | /api/users        | List all users     |
| GET    | /api/users/{id}   | Get user by ID     |
| POST   | /api/users        | Create user        |
| PUT    | /api/users/{id}   | Update user        |
| DELETE | /api/users/{id}   | Delete user        |

## Quick Reference

### Dev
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

### Prod
| Command | What it does |
|---|---|
| `docker compose --env-file .env.prod -f docker-compose.prod.yml up -d --build` | Build & start prod stack |
| `docker compose --env-file .env.prod -f docker-compose.prod.yml logs -f` | Tail prod logs |
| `docker compose --env-file .env.prod -f docker-compose.prod.yml ps` | Show prod status + health |
| `docker compose --env-file .env.prod -f docker-compose.prod.yml down` | Stop prod, keep data |
| `docker compose --env-file .env.prod -f docker-compose.prod.yml down -v` | Stop prod, wipe DB |
