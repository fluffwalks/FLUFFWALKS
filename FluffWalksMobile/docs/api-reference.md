# API Reference

## 🌐 FluffWalks Backend API

This document provides comprehensive information about the FluffWalks backend REST API endpoints, request/response formats, and usage examples.

## 📋 Base Information

- **Base URL**: `http://localhost:8080/api`
- **Content Type**: `application/json`
- **Authentication**: JWT Bearer Token (planned)
- **API Version**: v1

## 🔐 Authentication

### Current Status
- **Authentication**: Basic implementation (planned: JWT)
- **Authorization**: Role-based access control (planned)
- **CORS**: Configured for frontend integration

### Planned Authentication Flow
```
1. User Login → JWT Token
2. Token in Authorization Header
3. Role-based endpoint access
4. Token refresh mechanism
```

## 📊 API Endpoints

### 1. Health Check

#### GET /health
Check application health status.

**Response:**
```json
{
  "status": "UP",
  "timestamp": "2024-12-19T10:30:00Z",
  "version": "1.0.0"
}
```

---

### 2. User Management

#### GET /users
Retrieve all users.

**Response:**
```json
[
  {
    "id": 1,
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "OWNER",
    "createdAt": "2024-12-19T10:30:00Z",
    "updatedAt": "2024-12-19T10:30:00Z"
  }
]
```

#### GET /users/{id}
Retrieve user by ID.

**Parameters:**
- `id` (path): User ID (Long)

**Response:**
```json
{
  "id": 1,
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "role": "OWNER",
  "createdAt": "2024-12-19T10:30:00Z",
  "updatedAt": "2024-12-19T10:30:00Z"
}
```

**Error Response (404):**
```json
{
  "error": "User not found",
  "timestamp": "2024-12-19T10:30:00Z",
  "path": "/api/users/999"
}
```

---

### 3. Pet Management

#### GET /pets
Retrieve all pets.

**Response:**
```json
[
  {
    "id": 1,
    "name": "Buddy",
    "species": "DOG",
    "breed": "Golden Retriever",
    "age": 3,
    "ownerId": 1,
    "createdAt": "2024-12-19T10:30:00Z",
    "updatedAt": "2024-12-19T10:30:00Z"
  }
]
```

#### GET /pets/{id}
Retrieve pet by ID.

**Parameters:**
- `id` (path): Pet ID (Long)

**Response:**
```json
{
  "id": 1,
  "name": "Buddy",
  "species": "DOG",
  "breed": "Golden Retriever",
  "age": 3,
  "ownerId": 1,
  "createdAt": "2024-12-19T10:30:00Z",
  "updatedAt": "2024-12-19T10:30:00Z"
}
```

---

### 4. Walk Management

#### GET /walks
Retrieve all walks.

**Response:**
```json
[
  {
    "id": 1,
    "description": "Morning walk in the park",
    "scheduledTime": "2024-12-20T08:00:00Z",
    "duration": 30,
    "status": "SCHEDULED",
    "petId": 1,
    "walkerId": 2,
    "createdAt": "2024-12-19T10:30:00Z",
    "updatedAt": "2024-12-19T10:30:00Z"
  }
]
```

#### GET /walks/{id}
Retrieve walk by ID.

**Parameters:**
- `id` (path): Walk ID (Long)

**Response:**
```json
{
  "id": 1,
  "description": "Morning walk in the park",
  "scheduledTime": "2024-12-20T08:00:00Z",
  "duration": 30,
  "status": "SCHEDULED",
  "petId": 1,
  "walkerId": 2,
  "createdAt": "2024-12-19T10:30:00Z",
  "updatedAt": "2024-12-19T10:30:00Z"
}
```

---

### 5. Payment Management

#### GET /payments
Retrieve all payments.

**Response:**
```json
[
  {
    "id": 1,
    "amount": 25.00,
    "currency": "USD",
    "status": "COMPLETED",
    "walkId": 1,
    "payerId": 1,
    "payeeId": 2,
    "createdAt": "2024-12-19T10:30:00Z",
    "updatedAt": "2024-12-19T10:30:00Z"
  }
]
```

#### GET /payments/{id}
Retrieve payment by ID.

**Parameters:**
- `id` (path): Payment ID (Long)

**Response:**
```json
{
  "id": 1,
  "amount": 25.00,
  "currency": "USD",
  "status": "COMPLETED",
  "walkId": 1,
  "payerId": 1,
  "payeeId": 2,
  "createdAt": "2024-12-19T10:30:00Z",
  "updatedAt": "2024-12-19T10:30:00Z"
}
```

---

## 🏗️ Data Models

### User Entity
```java
@Entity
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(unique = true, nullable = false)
    private String email;
    
    @Column(name = "first_name")
    private String firstName;
    
    @Column(name = "last_name")
    private String lastName;
    
    @Enumerated(EnumType.STRING)
    private UserRole role;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
```

### Pet Entity
```java
@Entity
@Table(name = "pets")
public class Pet {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String name;
    
    @Enumerated(EnumType.STRING)
    private PetSpecies species;
    
    private String breed;
    
    private Integer age;
    
    @Column(name = "owner_id")
    private Long ownerId;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
```

### Walk Entity
```java
@Entity
@Table(name = "walks")
public class Walk {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String description;
    
    @Column(name = "scheduled_time")
    private LocalDateTime scheduledTime;
    
    private Integer duration; // in minutes
    
    @Enumerated(EnumType.STRING)
    private WalkStatus status;
    
    @Column(name = "pet_id")
    private Long petId;
    
    @Column(name = "walker_id")
    private Long walkerId;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
```

### Payment Entity
```java
@Entity
@Table(name = "payments")
public class Payment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private BigDecimal amount;
    
    @Enumerated(EnumType.STRING)
    private Currency currency;
    
    @Enumerated(EnumType.STRING)
    private PaymentStatus status;
    
    @Column(name = "walk_id")
    private Long walkId;
    
    @Column(name = "payer_id")
    private Long payerId;
    
    @Column(name = "payee_id")
    private Long payeeId;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
```

## 📝 Enums

### UserRole
```java
public enum UserRole {
    OWNER,      // Pet owner
    WALKER      // Pet walker
}
```

### PetSpecies
```java
public enum PetSpecies {
    DOG,        // Dog
    CAT,        // Cat
    BIRD,       // Bird
    FISH,       // Fish
    OTHER       // Other pets
}
```

### WalkStatus
```java
public enum WalkStatus {
    SCHEDULED,  // Walk is scheduled
    IN_PROGRESS, // Walk is currently happening
    COMPLETED,  // Walk is finished
    CANCELLED   // Walk was cancelled
}
```

### PaymentStatus
```java
public enum PaymentStatus {
    PENDING,    // Payment is pending
    COMPLETED,  // Payment is successful
    FAILED,     // Payment failed
    REFUNDED    // Payment was refunded
}
```

### Currency
```java
public enum Currency {
    USD,        // US Dollar
    EUR,        // Euro
    GBP,        // British Pound
    CAD         // Canadian Dollar
}
```

## 🔄 Planned Endpoints

### Authentication
- `POST /auth/login` - User login
- `POST /auth/register` - User registration
- `POST /auth/refresh` - Refresh JWT token
- `POST /auth/logout` - User logout

### User Management
- `POST /users` - Create new user
- `PUT /users/{id}` - Update user
- `DELETE /users/{id}` - Delete user
- `GET /users/profile` - Get current user profile

### Pet Management
- `POST /pets` - Add new pet
- `PUT /pets/{id}` - Update pet
- `DELETE /pets/{id}` - Remove pet
- `GET /users/{userId}/pets` - Get user's pets

### Walk Management
- `POST /walks` - Schedule new walk
- `PUT /walks/{id}` - Update walk details
- `DELETE /walks/{id}` - Cancel walk
- `PUT /walks/{id}/status` - Update walk status
- `GET /walks/available` - Get available walks for walkers
- `GET /users/{userId}/walks` - Get user's walks

### Payment Management
- `POST /payments` - Create payment
- `PUT /payments/{id}/status` - Update payment status
- `GET /users/{userId}/payments` - Get user's payment history
- `POST /payments/{id}/refund` - Request refund

### Real-time Features (Planned)
- `GET /walks/{id}/location` - Get live walk location
- `POST /walks/{id}/location` - Update walk location
- `GET /walks/{id}/chat` - Get walk chat messages
- `POST /walks/{id}/chat` - Send chat message

## 🧪 Testing Examples

### Using curl

```bash
# Get all users
curl -X GET http://localhost:8080/api/users

# Get specific user
curl -X GET http://localhost:8080/api/users/1

# Get all pets
curl -X GET http://localhost:8080/api/pets

# Get all walks
curl -X GET http://localhost:8080/api/walks

# Get all payments
curl -X GET http://localhost:8080/api/payments
```

### Using Postman

1. **Import Collection**: Create a new collection in Postman
2. **Set Base URL**: `http://localhost:8080/api`
3. **Add Requests**: Create requests for each endpoint
4. **Test Responses**: Verify response format and status codes

## 📊 Response Status Codes

- **200 OK**: Request successful
- **201 Created**: Resource created successfully
- **400 Bad Request**: Invalid request data
- **401 Unauthorized**: Authentication required
- **403 Forbidden**: Access denied
- **404 Not Found**: Resource not found
- **500 Internal Server Error**: Server error

## 🔒 Security Considerations

### Current Implementation
- Basic REST endpoints
- No authentication required (development mode)
- CORS configured for frontend integration

### Planned Security Features
- JWT token authentication
- Role-based access control
- Input validation and sanitization
- Rate limiting
- API versioning
- Request/response logging

## 📈 Performance Considerations

### Current Implementation
- Basic JPA repositories
- No caching
- No pagination

### Planned Optimizations
- Database indexing
- Query optimization
- Response caching
- Pagination for large datasets
- Connection pooling
- Performance monitoring

## 🚨 Error Handling

### Standard Error Response
```json
{
  "error": "Error message description",
  "timestamp": "2024-12-19T10:30:00Z",
  "path": "/api/endpoint",
  "status": 400,
  "details": {
    "field": "Additional error details"
  }
}
```

### Common Error Scenarios
- **Validation Errors**: Invalid input data
- **Not Found**: Requested resource doesn't exist
- **Database Errors**: Connection or query issues
- **Authentication Errors**: Invalid or expired tokens

## 📚 Additional Resources

- [Spring Boot REST Documentation](https://spring.io/guides/gs/rest-service/)
- [Spring Data JPA Reference](https://docs.spring.io/spring-data/jpa/docs/current/reference/html/)
- [HTTP Status Codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status)
- [REST API Best Practices](https://restfulapi.net/)

## 🔄 API Versioning

### Current Version: v1
- Base path: `/api`
- All endpoints are v1 compatible
- Future versions will use `/api/v2` pattern

### Versioning Strategy
- **Backward Compatibility**: New versions maintain compatibility
- **Deprecation Policy**: Clear deprecation timeline
- **Migration Guide**: Step-by-step upgrade instructions

---

**Next Steps**: After understanding the API, proceed to the [Features Overview](./features-overview.md) to learn about the implemented and planned features.
