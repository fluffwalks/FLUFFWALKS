# Backend Setup Guide

## 🖥️ FluffWalks Backend Setup

This guide will help you set up the FluffWalks Spring Boot backend application with PostgreSQL database and JWT authentication.

## 🎯 Prerequisites

Before starting, ensure you have the following installed:

### Required Software
- **Java JDK 17 or higher** - [Download here](https://adoptium.net/)
- **Maven 3.6+** - [Download here](https://maven.apache.org/download.cgi)
- **PostgreSQL 12+** - [Download here](https://www.postgresql.org/download/)
- **Git** - [Download here](https://git-scm.com/)

### Optional (Recommended)
- **IntelliJ IDEA** or **Eclipse** - Java IDE
- **PostgreSQL Admin Tool** (pgAdmin) - Database management
- **Postman** or **Insomnia** - API testing

## 🚀 Installation Steps

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd FluffWalks/fluffwalks-backend
```

### 2. Database Setup

#### Install PostgreSQL

**Windows:**
1. Download installer from [PostgreSQL website](https://www.postgresql.org/download/windows/)
2. Run installer and follow setup wizard
3. Note down the password you set for the `postgres` user
4. Install pgAdmin if prompted

**macOS:**
```bash
# Using Homebrew
brew install postgresql
brew services start postgresql

# Or download from website
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

#### Create Database

```bash
# Connect to PostgreSQL as postgres user
sudo -u postgres psql

# Create database and user
CREATE DATABASE fluffwalks_dev;
CREATE DATABASE fluffwalks_prod;
CREATE USER fluffwalks_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE fluffwalks_dev TO fluffwalks_user;
GRANT ALL PRIVILEGES ON DATABASE fluffwalks_prod TO fluffwalks_user;
\q
```

### 3. Configuration Setup

#### Update Database Configuration

Edit `src/main/resources/application-dev.properties`:

```properties
# Development Database Configuration (PostgreSQL)
spring.datasource.url=jdbc:postgresql://localhost:5432/fluffwalks_dev
spring.datasource.username=fluffwalks_user
spring.datasource.password=your_secure_password
spring.datasource.driver-class-name=org.postgresql.Driver

# JPA/Hibernate Configuration
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.database-platform=org.hibernate.dialect.PostgreSQLDialect
spring.jpa.properties.hibernate.format_sql=true
spring.jpa.properties.hibernate.show_sql=true

# Flyway Database Migrations
spring.flyway.enabled=true
spring.flyway.baseline-on-migrate=true
spring.flyway.locations=classpath:db/migration

# Server Configuration
server.port=8080
# Note: No context path for mobile app integration

# JWT Configuration
jwt.secret=your_jwt_secret_key_here_make_it_long_and_secure
jwt.expiration=86400000
jwt.refresh-expiration=604800000

# Logging
logging.level.com.fluffwalks=DEBUG
logging.level.org.springframework.web=DEBUG
logging.level.org.springframework.security=DEBUG
```

#### Production Configuration

Edit `src/main/resources/application-prod.properties`:

```properties
# Production Database Configuration
spring.datasource.url=jdbc:postgresql://localhost:5432/fluffwalks_prod
spring.datasource.username=fluffwalks_user
spring.datasource.password=${DB_PASSWORD}
spring.datasource.driver-class-name=org.postgresql.Driver

# JPA Configuration
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.database-platform=org.hibernate.dialect.PostgreSQLDialect
spring.jpa.properties.hibernate.format_sql=false
spring.jpa.properties.hibernate.show_sql=false

# Flyway Migrations
spring.flyway.enabled=true
spring.flyway.baseline-on-migrate=true

# Server Configuration
server.port=8080

# JWT Configuration
jwt.secret=${JWT_SECRET}
jwt.expiration=86400000
jwt.refresh-expiration=604800000

# Logging
logging.level.com.fluffwalks=INFO
logging.level.org.springframework.web=WARN
logging.level.org.springframework.security=WARN
```

### 4. JWT Secret Configuration

#### Generate JWT Secret

For production, generate a secure JWT secret:

```bash
# Generate a random 256-bit key
openssl rand -hex 32

# Or use an online generator (for development only)
# https://generate-secret.vercel.app/32
```

#### Set Environment Variables

**Windows:**
```cmd
set JWT_SECRET=your_generated_secret_here
set DB_PASSWORD=your_database_password
```

**macOS/Linux:**
```bash
export JWT_SECRET=your_generated_secret_here
export DB_PASSWORD=your_database_password
```

### 5. Database Schema Setup

The application uses Flyway for database migrations. The initial schema will be created automatically when you start the application.

#### Migration Files

The following migration files are included:

- **V1__Create_initial_schema.sql**: Basic user and pet tables
- **V2__Seed_sample_data.sql**: Sample users and pets for testing
- **V3__Enhance_pets_table_with_JSONB.sql**: Advanced pet data structures

#### Manual Database Setup (Optional)

If you prefer to set up the database manually:

```sql
-- Connect to your database
\c fluffwalks_dev

-- Create users table
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(50),
    last_name VARCHAR(50),
    role VARCHAR(20) NOT NULL,
    phone_number VARCHAR(20),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create pets table with JSONB columns
CREATE TABLE pets (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    species VARCHAR(20) NOT NULL,
    breed VARCHAR(100),
    age INTEGER,
    gender VARCHAR(10),
    size VARCHAR(20),
    description TEXT,
    special_instructions TEXT,
    owner_id BIGINT NOT NULL REFERENCES users(id),
    health_info JSONB NOT NULL DEFAULT '{}',
    physical_identification JSONB NOT NULL DEFAULT '{}',
    preferences JSONB NOT NULL DEFAULT '{}',
    verification JSONB NOT NULL DEFAULT '{}',
    photos JSONB NOT NULL DEFAULT '[]',
    emergency_contacts JSONB NOT NULL DEFAULT '[]',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for JSONB columns
CREATE INDEX idx_pets_health_info ON pets USING GIN (health_info);
CREATE INDEX idx_pets_preferences ON pets USING GIN (preferences);
CREATE INDEX idx_pets_verification ON pets USING GIN (verification);

-- Create other tables as needed
```

### 6. Build and Run

#### Build the Application

```bash
# Clean and compile
mvn clean compile

# Run tests
mvn test

# Package the application
mvn package
```

#### Run the Application

```bash
# Development mode
mvn spring-boot:run -Dspring-boot.run.profiles=dev

# Or run the JAR file
java -jar target/fluffwalks-backend-1.0.0.jar --spring.profiles.active=dev
```

### 7. Verify Installation

#### Health Check

```bash
curl http://localhost:8080/health
```

Expected response:
```json
{
  "status": "UP",
  "timestamp": "2025-08-31T14:20:08.0565699",
  "version": "1.0.0"
}
```

#### Test Authentication

```bash
# Register a new user
curl -X POST http://localhost:8080/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123",
    "firstName": "Test",
    "lastName": "User",
    "role": "PET_OWNER"
  }'

# Login
curl -X POST http://localhost:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "password123"
  }'
```

## 🔐 JWT Authentication Setup

### JWT Configuration

The application includes a complete JWT authentication system:

#### JWT Service

```java
@Service
public class JwtService {
    @Value("${jwt.secret}")
    private String secretKey;
    
    @Value("${jwt.expiration}")
    private long jwtExpiration;
    
    @Value("${jwt.refresh-expiration}")
    private long refreshExpiration;
    
    // Token generation and validation methods
}
```

#### Security Configuration

```java
@Configuration
@EnableWebSecurity
public class SecurityConfig {
    
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/auth/**").permitAll()
                .requestMatchers("/health").permitAll()
                .anyRequest().authenticated()
            )
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);
        
        return http.build();
    }
}
```

### JWT Token Structure

The JWT tokens include the following claims:

```json
{
  "sub": "username",
  "userId": 123,
  "role": "PET_OWNER",
  "iat": 1756626559,
  "exp": 1756712959
}
```

## 🗄️ Database Schema

### Current Tables

#### Users Table
```sql
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(50),
    last_name VARCHAR(50),
    role VARCHAR(20) NOT NULL,
    phone_number VARCHAR(20),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Pets Table
```sql
CREATE TABLE pets (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    species VARCHAR(20) NOT NULL,
    breed VARCHAR(100),
    age INTEGER,
    gender VARCHAR(10),
    size VARCHAR(20),
    description TEXT,
    special_instructions TEXT,
    owner_id BIGINT NOT NULL REFERENCES users(id),
    health_info JSONB NOT NULL DEFAULT '{}',
    physical_identification JSONB NOT NULL DEFAULT '{}',
    preferences JSONB NOT NULL DEFAULT '{}',
    verification JSONB NOT NULL DEFAULT '{}',
    photos JSONB NOT NULL DEFAULT '[]',
    emergency_contacts JSONB NOT NULL DEFAULT '[]',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### JSONB Data Structures

The application uses PostgreSQL JSONB columns for flexible data storage:

#### Health Info Structure
```json
{
  "vaccinations": [],
  "medicalConditions": [],
  "medications": [],
  "allergies": [],
  "healthCertificates": []
}
```

#### Preferences Structure
```json
{
  "walking": {
    "energyLevel": 3,
    "pace": "MODERATE",
    "socialBehavior": "FRIENDLY"
  }
}
```

## 🧪 Testing the Backend

### API Testing with Postman

1. **Import Collection**: Create a new collection in Postman
2. **Set Base URL**: `http://localhost:8080`
3. **Test Authentication**:
   - Register a new user
   - Login to get JWT token
   - Use token in Authorization header
4. **Test Pet Management**:
   - Create a new pet
   - Retrieve user's pets
   - Update pet information
   - Delete a pet

### Testing with curl

```bash
# Health check
curl http://localhost:8080/health

# Register user
curl -X POST http://localhost:8080/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"test","email":"test@example.com","password":"password123","firstName":"Test","lastName":"User","role":"PET_OWNER"}'

# Login
curl -X POST http://localhost:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"password123"}'

# Get user's pets (use token from login response)
curl -X GET http://localhost:8080/pets/my-pets \
  -H "Authorization: Bearer <your_jwt_token>"
```

## 🚨 Troubleshooting

### Common Issues

#### Database Connection Issues
```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Check if port 5432 is listening
netstat -an | grep 5432

# Test connection
psql -h localhost -U fluffwalks_user -d fluffwalks_dev
```

#### JWT Issues
```bash
# Check JWT secret configuration
echo $JWT_SECRET

# Verify JWT token at jwt.io
# Copy your token and paste it at https://jwt.io
```

#### Port Conflicts
```bash
# Check if port 8080 is in use
netstat -an | grep 8080

# Kill process using port 8080
lsof -ti:8080 | xargs kill -9
```

### Logs

Check application logs for detailed error information:

```bash
# View application logs
tail -f logs/application.log

# Check Spring Boot logs
tail -f logs/spring.log
```

## 🔒 Security Considerations

### Production Deployment

1. **Change Default Passwords**: Update all default passwords
2. **Use Environment Variables**: Store sensitive data in environment variables
3. **Enable HTTPS**: Use SSL/TLS certificates
4. **Database Security**: Restrict database access to application only
5. **JWT Secret**: Use a strong, randomly generated JWT secret
6. **Rate Limiting**: Implement API rate limiting
7. **Input Validation**: Validate all input data
8. **Logging**: Implement comprehensive security logging

### Environment Variables

```bash
# Required environment variables
export JWT_SECRET=your_secure_jwt_secret
export DB_PASSWORD=your_database_password
export SPRING_PROFILES_ACTIVE=prod
```

## 📚 Additional Resources

- [Spring Boot Documentation](https://spring.io/projects/spring-boot)
- [Spring Security Reference](https://docs.spring.io/spring-security/site/docs/current/reference/html5/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [JWT.io](https://jwt.io/) - JWT token debugging
- [Flyway Documentation](https://flywaydb.org/documentation/)

---

**Next Steps**: After setting up the backend, proceed to the [Mobile Setup Guide](../mobile-setup.md) to set up the React Native mobile application.

**Last Updated**: August 31, 2025  
**Current Version**: 1.0.0-beta (JWT + Pet Management Complete)
