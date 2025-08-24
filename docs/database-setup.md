# Database Setup Guide

## 🗄️ Overview

FluffWalks uses PostgreSQL as the primary database with automatic schema management through Flyway migrations.

## 📋 Prerequisites

- PostgreSQL 12+ installed and running
- pgAdmin or psql command line tool
- Java 17+ and Maven

## 🚀 Quick Setup

### 1. Create Database

```sql
-- Connect to PostgreSQL as superuser
psql -U postgres

-- Create database and user
CREATE DATABASE fluffwalks_dev;
CREATE USER fluffwalks_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE fluffwalks_dev TO fluffwalks_user;
GRANT ALL PRIVILEGES ON SCHEMA public TO fluffwalks_user;
```

### 2. Update Configuration

Edit `fluffwalks-backend/src/main/resources/application-dev.properties`:

```properties
# Database Configuration
spring.datasource.url=jdbc:postgresql://localhost:5432/fluffwalks_dev
spring.datasource.username=fluffwalks_user
spring.datasource.password=your_secure_password
```

### 3. Run Application

The application will automatically:
- Connect to the database
- Run Flyway migrations (V1__Create_initial_schema.sql, V2__Seed_sample_data.sql)
- Create all tables, indexes, and sample data

## 📁 Migration Files

### V1__Create_initial_schema.sql
- Creates all core tables (users, pets, walks, payments)
- Sets up indexes for performance
- Creates triggers for automatic `updated_at` timestamps
- Inserts default admin user

### V2__Seed_sample_data.sql
- Adds sample users (owners and walkers)
- Creates sample pets
- Sets up sample walks and payments
- All sample users have password: `password123`

## 🔐 Default Users

| Username | Email | Role | Password |
|----------|-------|------|----------|
| admin | admin@fluffwalks.com | ADMIN | admin123 |
| john_owner | john.owner@example.com | PET_OWNER | password123 |
| sarah_walker | sarah.walker@example.com | WALKER | password123 |
| mike_owner | mike.owner@example.com | PET_OWNER | password123 |
| emma_walker | emma.walker@example.com | WALKER | password123 |

## 🛠️ Manual Database Operations

### Reset Database
```sql
-- Drop and recreate (WARNING: This will delete all data)
DROP DATABASE IF EXISTS fluffwalks_dev;
CREATE DATABASE fluffwalks_dev;
```

### View Migration History
```sql
-- Check Flyway schema version
SELECT * FROM flyway_schema_history;
```

### Manual Migration
```bash
# Run specific migration
mvn flyway:migrate -Dflyway.target=2

# Reset to specific version
mvn flyway:migrate -Dflyway.target=1
```

## 🔍 Troubleshooting

### Common Issues

1. **Connection Refused**
   - Ensure PostgreSQL is running
   - Check port (default: 5432)
   - Verify firewall settings

2. **Authentication Failed**
   - Check username/password in properties
   - Verify user has proper permissions
   - Check pg_hba.conf configuration

3. **Migration Errors**
   - Check Flyway logs in application startup
   - Verify migration files are in correct location
   - Ensure database user has CREATE privileges

### Logs and Debugging

Enable debug logging in `application-dev.properties`:
```properties
logging.level.org.flywaydb=DEBUG
logging.level.org.springframework.jdbc=DEBUG
```

## 📊 Database Schema

### Users Table
- Primary user information
- Role-based access control
- Email verification status

### Pets Table
- Pet profiles linked to owners
- Species, breed, age information
- Profile images

### Walks Table
- Walk scheduling and management
- Location tracking (lat/lng)
- Status management (SCHEDULED, IN_PROGRESS, COMPLETED)

### Payments Table
- Payment processing and tracking
- Multiple payment methods
- Transaction history

## 🔄 Adding New Migrations

1. Create new file: `V3__Description.sql`
2. Place in `src/main/resources/db/migration/`
3. Use incremental version numbers
4. Test with `mvn flyway:validate`

## 📚 Additional Resources

- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Flyway Documentation](https://flywaydb.org/documentation/)
- [Spring Boot Database Configuration](https://docs.spring.io/spring-boot/docs/current/reference/html/spring-boot-features.html#boot-features-sql)

---

**Note**: Always backup your database before running migrations in production!

