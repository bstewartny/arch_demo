# Architecture Demo - Microservices Application

A demonstration of a modern microservices architecture featuring React frontend, multiple backend services (Python FastAPI and .NET Core), PostgreSQL database, and Nginx API gateway.

## System Architecture

```
                            ┌─────────────────────────────────────────────────────┐
                            │                   INTERNET                          │
                            └──────────────────────┬──────────────────────────────┘
                                                   │
                                                   │ 
                                                   ▼
                            ┌─────────────────────────────────────────────────────┐
                            │                                                     │
                            │               NGINX API GATEWAY                     │
                            │                                                     │
                            │  Routes:                                            │
                            │  • /         → Frontend                             │
                            │  • /auth/*   → Auth Service                         │
                            │  • /api/*    → Profile Service                      │
                            │                                                     │
                            └──────┬───────────────┬──────────────┬───────────────┘
                                   │               │              │
                                   │               │              │
                 ┌─────────────────▼───┐  ┌────────▼─────┐  ┌─────▼──────────────┐
                 │                     │  │              │  │                    │
                 │   REACT FRONTEND    │  │ AUTH SERVICE │  │  PROFILE SERVICE   │
                 │                     │  │              │  │                    │
                 │  • TypeScript       │  │  • Python    │  │  • Python          │
                 │  • User Interface   │  │  • JWT Auth  │  │  • Profile Facade  │
                 │  • API Client       │  │  • BCrypt    │  │  • JWT Validation  │
                 │                     │  │              │  │                    │
                 └─────────────────────┘  └──────┬───────┘  └───────┬────────────┘
                                                 │                  │
                                                 │                  │ HTTP
                                                 │                  ▼
                                                 │         ┌────────────────────┐
                                                 │         │                    │
                                                 │         │   DATA SERVICE     │
                                                 │         │                    │
                                                 │         │  • ASP.NET Core C# │
                                                 │         │  • Entity Framework│
                                                 │         │                    │
                                                 │         └──────┬─────────────┘
                                                 │                │
                                                 ▼                ▼
                            ┌─────────────────────────────────────────────────────┐
                            │                                                     │
                            │                 POSTGRESQL DATABASE                 │
                            │                                                     │
                            │  Tables:                                            │
                            │  • users (authentication)                           │
                            │  • user_profiles (profile data)                     │
                            │                                                     │
                            │  Managed by: Flyway Migrations                      │
                            │                                                     │
                            └─────────────────────────────────────────────────────┘
```

## Service Descriptions

### Frontend (React)
- **Technology**: React with TypeScript
- **Purpose**: Web-based user interface for the application
- **Features**: User authentication, profile management, responsive design

### API Gateway (Nginx)
- **Technology**: Nginx reverse proxy
- **Purpose**: Central entry point for all client requests
- **Features**: Request routing, CORS handling

### Auth Service
- **Technology**: Python FastAPI
- **Purpose**: Handle user authentication and authorization
- **Features**: JWT token generation/validation, password hashing (BCrypt), user registration
- **Database**: Direct connection to PostgreSQL

### Profile Service
- **Technology**: Python FastAPI
- **Purpose**: Facade service for user profile management
- **Features**: Profile CRUD operations, JWT validation, service aggregation
- **Dependencies**: Communicates with Data Service

### Data Service
- **Technology**: ASP.NET Core C# with Entity Framework
- **Purpose**: Data access layer 
- **Features**: ORM-based data access, RESTful API, Swagger documentation
- **Database**: Direct connection to PostgreSQL

### Database (PostgreSQL)
- **Technology**: PostgreSQL
- **Purpose**: Persistent data storage
- **Features**: User accounts, profile information, transactional support
- **Migration Tool**: Flyway for version-controlled schema management

## Prerequisites

Before building and running the application, ensure you have the following installed:

- **Docker**: Version 20.10 or higher
- **Docker Compose**: Version 2.0 or higher
- **Git**: For cloning the repository
- **Operating System**: Linux, macOS, or Windows with WSL2

### Verify Installation
```bash
docker --version
docker-compose --version
```

## Building and Running

### 1. Clone the Repository
```bash
git clone <repository-url>
cd arch_demo
```

### 2. Build and Start All Services
```bash
# Build all Docker images and start services
docker-compose up --build

# Or run in detached mode (background)
docker-compose up -d --build
```

### 3. Verify Services are Running
```bash
# Check service status
docker-compose ps

# View logs
docker-compose logs -f
```

### 4. Access the Application

Once all services are running, you can access:

- **Frontend Application**: http://localhost:18090

### 5. Default Test Credentials

The system comes with pre-seeded test users:

| Username | Password | Role    |
|----------|----------|---------|
| demo     | demo123  | User    |
| admin    | demo123  | Admin   |
| user1    | demo123  | User    |
| user2    | demo123  | User    |

## Common Operations

### Stop All Services
```bash
docker-compose down
```

### Stop and Remove All Data
```bash
docker-compose down -v
```

### View Logs for a Specific Service
```bash
docker-compose logs -f <service-name>
```

## Architecture Highlights

- **Microservices Pattern**: Independent, loosely coupled services
- **API Gateway**: Centralized request routing and cross-cutting concerns
- **JWT Authentication**: Stateless authentication across all services
- **Database Migrations**: Version-controlled schema changes with Flyway
- **Multi-Language Stack**: Python (FastAPI) and .NET Core services
- **Container Orchestration**: Docker Compose for local development
- **Service Communication**: RESTful HTTP APIs with JSON

## Troubleshooting

### Services Won't Start
- Ensure ports 18090, 8080, 8000, 5000, and 5432 are not in use
- Check Docker daemon is running: `docker info`
- Review logs: `docker-compose logs`

### Database Connection Issues
- Wait for Flyway migrations to complete (check logs)
- Ensure PostgreSQL is fully initialized before services connect

### Frontend Can't Connect to Backend
- Verify Nginx is running: `docker-compose ps nginx`
- Check CORS configuration in Nginx config
- Ensure all backend services are healthy

## Development

### Adding New Services
1. Define service in `docker-compose.yml`
2. Add routing rules in `nginx/nginx.conf`
3. Implement JWT validation using shared libraries
4. Add health check endpoint

### Database Changes
1. Create new migration file in `flyway/sql/`
2. Follow naming convention: `V{version}__{description}.sql`
3. Restart Flyway service to apply migrations

