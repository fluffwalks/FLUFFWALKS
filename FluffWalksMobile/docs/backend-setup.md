# Backend Setup Guide

## 🖥️ FluffWalks Backend Setup

This guide will help you set up the FluffWalks Spring Boot backend application with PostgreSQL database.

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
spring.jpa.hibernate.ddl-auto=update
spring.jpa.database-platform=org.hibernate.dialect.PostgreSQLDialect
spring.jpa.properties.hibernate.format_sql=true
spring.jpa.properties.hibernate.show_sql=true

# Server Configuration
server.port=8080
server.servlet.context-path=/api

# Logging
logging.level.com.fluffwalks=DEBUG
logging.level.org.springframework.web=DEBUG
```

#### Update Production Configuration

Edit `src/main/resources/application-prod.properties`:

```properties
# Production Database Configuration
spring.datasource.url=jdbc:postgresql://localhost:5432/fluffwalks_prod
spring.datasource.username=fluffwalks_user
spring.datasource.password=your_secure_password
spring.datasource.driver-class-name=org.postgresql.Driver

# JPA/Hibernate Configuration
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.database-platform=org.hibernate.dialect.PostgreSQLDialect
spring.jpa.properties.hibernate.format_sql=false
spring.jpa.properties.hibernate.show_sql=false

# Server Configuration
server.port=8080
server.servlet.context-path=/api

# Logging
logging.level.com.fluffwalks=INFO
logging.level.org.springframework.web=WARN
```

### 4. Build and Run

#### Build the Project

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

# Or using Java directly
java -jar target/fluffwalks-backend-1.0.0.jar --spring.profiles.active=dev
```

## 🏗️ Project Structure

```
fluffwalks-backend/
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── com/fluffwalks/backend/
│   │   │       ├── config/              # Configuration classes
│   │   │       │   ├── DatabaseConfig.java
│   │   │       │   ├── SecurityConfig.java
│   │   │       │   └── WebConfig.java
│   │   │       ├── features/            # Feature modules
│   │   │       │   ├── auth/            # Authentication
│   │   │       │   ├── users/           # User management
│   │   │       │   ├── pets/            # Pet management
│   │   │       │   ├── walks/           # Walk management
│   │   │       │   └── payments/        # Payment processing
│   │   │       ├── security/            # Security components
│   │   │       └── shared/              # Shared utilities
│   │   └── resources/
│   │       ├── application.properties
│   │       ├── application-dev.properties
│   │       └── application-prod.properties
│   └── test/                            # Test files
├── pom.xml                              # Maven configuration
└── README.md
```

## 🔧 Configuration Details

### Maven Configuration (pom.xml)

The project uses Spring Boot 3.x with the following key dependencies:

```xml
<parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>3.2.0</version>
</parent>

<dependencies>
    <!-- Spring Boot Starters -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-data-jpa</artifactId>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-security</artifactId>
    </dependency>
    
    <!-- Database -->
    <dependency>
        <groupId>org.postgresql</groupId>
        <artifactId>postgresql</artifactId>
        <scope>runtime</scope>
    </dependency>
    
    <!-- Utilities -->
    <dependency>
        <groupId>org.projectlombok</groupId>
        <artifactId>lombok</artifactId>
        <optional>true</optional>
    </dependency>
</dependencies>
```

### Database Configuration

The application supports multiple database profiles:

- **dev**: Development environment with detailed logging
- **prod**: Production environment with minimal logging
- **test**: Test environment with H2 in-memory database

## 🚀 Running the Application

### Development Mode

```bash
# Start with development profile
mvn spring-boot:run -Dspring-boot.run.profiles=dev

# Or set environment variable
export SPRING_PROFILES_ACTIVE=dev
mvn spring-boot:run
```

### Production Mode

```bash
# Build and run production jar
mvn clean package
java -jar target/fluffwalks-backend-1.0.0.jar --spring.profiles.active=prod
```

### Using IDE

1. **IntelliJ IDEA**:
   - Open project
   - Set VM options: `-Dspring.profiles.active=dev`
   - Run `FluffWalksBackendApplication.java`

2. **Eclipse**:
   - Import Maven project
   - Set VM arguments: `-Dspring.profiles.active=dev`
   - Run as Spring Boot App

## 🧪 Testing

### Unit Tests

```bash
# Run all tests
mvn test

# Run specific test class
mvn test -Dtest=UserControllerTest

# Run tests with coverage
mvn test jacoco:report
```

### Integration Tests

```bash
# Run integration tests
mvn verify

# Run with specific profile
mvn verify -Dspring.profiles.active=test
```

### API Testing

Use Postman or curl to test endpoints:

```bash
# Test health check
curl http://localhost:8080/api/health

# Test users endpoint
curl http://localhost:8080/api/users

# Test with authentication
curl -H "Authorization: Bearer <token>" http://localhost:8080/api/users
```

## 📊 Database Management

### Using pgAdmin

1. **Open pgAdmin** and connect to your PostgreSQL server
2. **Navigate to Databases** → `fluffwalks_dev`
3. **View tables** created by JPA/Hibernate
4. **Execute queries** for data inspection

### Using psql

```bash
# Connect to database
psql -h localhost -U fluffwalks_user -d fluffwalks_dev

# List tables
\dt

# View table structure
\d+ users

# Execute queries
SELECT * FROM users LIMIT 10;
```

## 🔒 Security Configuration

The application includes basic security setup:

- **CORS configuration** for frontend integration
- **JWT token authentication** (planned)
- **Role-based access control** (planned)
- **Input validation** and sanitization

## 📈 Monitoring and Logging

### Logging Configuration

```properties
# Logging levels
logging.level.root=INFO
logging.level.com.fluffwalks=DEBUG
logging.level.org.springframework.web=DEBUG
logging.level.org.hibernate.SQL=DEBUG
logging.level.org.hibernate.type.descriptor.sql.BasicBinder=TRACE
```

### Health Checks

```bash
# Health endpoint
GET /api/health

# Actuator endpoints (if enabled)
GET /api/actuator/health
GET /api/actuator/info
GET /api/actuator/metrics
```

## 🚨 Common Issues & Solutions

### Issue: Database Connection Failed
**Solution**: Check PostgreSQL service and credentials
```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Test connection
psql -h localhost -U fluffwalks_user -d fluffwalks_dev
```

### Issue: Port Already in Use
**Solution**: Change port or kill existing process
```bash
# Change port in application.properties
server.port=8081

# Or kill process using port 8080
lsof -ti:8080 | xargs kill -9
```

### Issue: Maven Build Fails
**Solution**: Clean and rebuild
```bash
mvn clean
mvn compile
mvn package
```

### Issue: JPA/Hibernate Errors
**Solution**: Check database schema and entities
```bash
# Drop and recreate database
DROP DATABASE fluffwalks_dev;
CREATE DATABASE fluffwalks_dev;

# Set ddl-auto to create-drop temporarily
spring.jpa.hibernate.ddl-auto=create-drop
```

## 🔄 Development Workflow

1. **Start PostgreSQL** service
2. **Update configuration** files with your database credentials
3. **Build project**: `mvn clean compile`
4. **Run application**: `mvn spring-boot:run -Dspring-boot.run.profiles=dev`
5. **Test endpoints** using Postman or curl
6. **Make changes** and restart application
7. **Run tests**: `mvn test`

## 📚 Additional Resources

- [Spring Boot Documentation](https://spring.io/projects/spring-boot)
- [Spring Data JPA Reference](https://docs.spring.io/spring-data/jpa/docs/current/reference/html/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Maven Documentation](https://maven.apache.org/guides/)

## 🆘 Getting Help

If you encounter issues:

1. **Check this documentation** first
2. **Verify database connection** and credentials
3. **Check application logs** for error details
4. **Search existing issues** in the repository
5. **Create a new issue** with:
   - Error message and stack trace
   - Steps to reproduce
   - Environment details (OS, Java version, etc.)
   - Configuration files (with sensitive data removed)

---

**Next Steps**: After setting up the backend, proceed to the [API Reference](./api-reference.md) to understand the available endpoints and their usage.
