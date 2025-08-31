# API Reference

## 🌐 FluffWalks Backend API

This document provides comprehensive information about the FluffWalks backend REST API endpoints, request/response formats, and usage examples.

## 📋 Base Information

- **Base URL**: `http://192.168.1.5:8080` (Development)
- **Content Type**: `application/json`
- **Authentication**: JWT Bearer Token (IMPLEMENTED)
- **API Version**: v1

## 🔐 Authentication

### Current Status ✅ IMPLEMENTED
- **Authentication**: JWT token-based authentication
- **Authorization**: Role-based access control
- **CORS**: Configured for mobile app integration
- **User Isolation**: Users can only access their own data

### Authentication Flow ✅ IMPLEMENTED
```
1. User Login → JWT Token with user ID
2. Token in Authorization Header: "Bearer <token>"
3. Role-based endpoint access
4. Token refresh mechanism
5. Automatic token inclusion in requests
```

### Authentication Endpoints ✅ IMPLEMENTED

#### POST /auth/register
User registration endpoint.

**Request Body:**
```json
{
  "username": "testuser6",
  "email": "testuser6@gmail.com",
  "password": "password123",
  "firstName": "test",
  "lastName": "user6",
  "role": "PET_OWNER"
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiJ9...",
  "user": {
    "id": 10,
    "username": "testuser6",
    "email": "testuser6@gmail.com",
    "firstName": "test",
    "lastName": "user6",
    "role": "PET_OWNER"
  }
}
```

#### POST /auth/login
User login endpoint.

**Request Body:**
```json
{
  "username": "testuser6",
  "password": "password123"
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiJ9...",
  "user": {
    "id": 10,
    "username": "testuser6",
    "email": "testuser6@gmail.com",
    "firstName": "test",
    "lastName": "user6",
    "role": "PET_OWNER"
  }
}
```

#### POST /auth/refresh
Refresh JWT token.

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiJ9..."
}
```

#### GET /auth/me
Get current user profile.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "id": 10,
  "username": "testuser6",
  "email": "testuser6@gmail.com",
  "firstName": "test",
  "lastName": "user6",
  "role": "PET_OWNER",
  "isActive": true
}
```

## 📊 API Endpoints

### 1. Health Check

#### GET /health
Check application health status.

**Response:**
```json
{
  "status": "UP",
  "timestamp": "2025-08-31T14:20:08.0565699",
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
    "role": "PET_OWNER",
    "createdAt": "2025-08-31T10:30:00Z",
    "updatedAt": "2025-08-31T10:30:00Z"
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
  "role": "PET_OWNER",
  "createdAt": "2025-08-31T10:30:00Z",
  "updatedAt": "2025-08-31T10:30:00Z"
}
```

**Error Response (404):**
```json
{
  "error": "User not found",
  "timestamp": "2025-08-31T14:20:08.0565699",
  "path": "/users/999"
}
```

---

### 3. Pet Management ✅ IMPLEMENTED

#### GET /pets/my-pets
Retrieve current user's pets.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
[
  {
    "id": 9,
    "name": "Test6",
    "breed": "Husky",
    "species": "DOG",
    "age": 3,
    "gender": "MALE",
    "size": "MEDIUM",
    "description": "",
    "isActive": true,
    "owner": {
      "id": 10,
      "username": "testuser6",
      "email": "testuser6@gmail.com",
      "firstName": "test",
      "lastName": "user6",
      "role": "PET_OWNER"
    },
    "healthInfo": {
      "vaccinations": [],
      "medicalConditions": [],
      "medications": [],
      "allergies": [],
      "healthCertificates": []
    },
    "physicalIdentification": {
      "hasGpsTracker": false,
      "distinctiveMarkings": []
    },
    "preferences": {
      "walking": {
        "energyLevel": 3,
        "pace": "MODERATE",
        "socialBehavior": "FRIENDLY"
      }
    },
    "verification": {
      "verificationStatus": "PENDING",
      "submittedAt": "2025-08-31T14:56:19.8599378",
      "requiredDocuments": [],
      "completedDocuments": [],
      "pendingDocuments": [],
      "verificationHistory": []
    },
    "photos": [],
    "emergencyContacts": [],
    "createdAt": "2025-08-31T14:56:19.859938",
    "updatedAt": "2025-08-31T14:56:19.859938"
  }
]
```

#### POST /pets
Create a new pet.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "name": "Buddy",
  "breed": "Golden Retriever",
  "species": "DOG",
  "age": 3,
  "gender": "MALE",
  "size": "MEDIUM",
  "description": "Friendly and energetic dog",
  "healthInfo": {
    "vaccinations": [],
    "medicalConditions": [],
    "medications": [],
    "allergies": [],
    "healthCertificates": []
  },
  "physicalIdentification": {
    "hasGpsTracker": false,
    "distinctiveMarkings": []
  },
  "preferences": {
    "walking": {
      "energyLevel": 4,
      "pace": "MODERATE",
      "socialBehavior": "FRIENDLY"
    }
  },
  "verification": {
    "verificationStatus": "PENDING",
    "requiredDocuments": [],
    "completedDocuments": [],
    "pendingDocuments": [],
    "verificationHistory": []
  }
}
```

**Response:**
```json
{
  "id": 10,
  "name": "Buddy",
  "breed": "Golden Retriever",
  "species": "DOG",
  "age": 3,
  "gender": "MALE",
  "size": "MEDIUM",
  "description": "Friendly and energetic dog",
  "isActive": true,
  "owner": {
    "id": 10,
    "username": "testuser6",
    "email": "testuser6@gmail.com",
    "firstName": "test",
    "lastName": "user6",
    "role": "PET_OWNER"
  },
  "createdAt": "2025-08-31T15:00:00Z",
  "updatedAt": "2025-08-31T15:00:00Z"
}
```

#### GET /pets/{id}
Retrieve pet by ID.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Parameters:**
- `id` (path): Pet ID (Long)

**Response:**
```json
{
  "id": 9,
  "name": "Test6",
  "breed": "Husky",
  "species": "DOG",
  "age": 3,
  "gender": "MALE",
  "size": "MEDIUM",
  "description": "",
  "isActive": true,
  "owner": {
    "id": 10,
    "username": "testuser6",
    "email": "testuser6@gmail.com",
    "firstName": "test",
    "lastName": "user6",
    "role": "PET_OWNER"
  },
  "healthInfo": {
    "vaccinations": [],
    "medicalConditions": [],
    "medications": [],
    "allergies": [],
    "healthCertificates": []
  },
  "physicalIdentification": {
    "hasGpsTracker": false,
    "distinctiveMarkings": []
  },
  "preferences": {
    "walking": {
      "energyLevel": 3,
      "pace": "MODERATE",
      "socialBehavior": "FRIENDLY"
    }
  },
  "verification": {
    "verificationStatus": "PENDING",
    "submittedAt": "2025-08-31T14:56:19.8599378",
    "requiredDocuments": [],
    "completedDocuments": [],
    "pendingDocuments": [],
    "verificationHistory": []
  },
  "photos": [],
  "emergencyContacts": [],
  "createdAt": "2025-08-31T14:56:19.859938",
  "updatedAt": "2025-08-31T14:56:19.859938"
}
```

#### PUT /pets/{id}
Update pet information.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Parameters:**
- `id` (path): Pet ID (Long)

**Request Body:** Same as POST /pets

#### DELETE /pets/{id}
Delete a pet.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Parameters:**
- `id` (path): Pet ID (Long)

**Response:** 204 No Content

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
    "scheduledTime": "2025-08-20T08:00:00Z",
    "duration": 30,
    "status": "SCHEDULED",
    "petId": 1,
    "walkerId": 2,
    "createdAt": "2025-08-31T10:30:00Z",
    "updatedAt": "2025-08-31T10:30:00Z"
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
  "scheduledTime": "2025-08-20T08:00:00Z",
  "duration": 30,
  "status": "SCHEDULED",
  "petId": 1,
  "walkerId": 2,
  "createdAt": "2025-08-31T10:30:00Z",
  "updatedAt": "2025-08-31T10:30:00Z"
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
    "createdAt": "2025-08-31T10:30:00Z",
    "updatedAt": "2025-08-31T10:30:00Z"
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
  "createdAt": "2025-08-31T10:30:00Z",
  "updatedAt": "2025-08-31T10:30:00Z"
}
```

---

## 🏗️ Data Models

### User Entity ✅ IMPLEMENTED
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
    
    @Column(unique = true, nullable = false)
    private String username;
    
    @Column(nullable = false)
    private String password;
    
    @Enumerated(EnumType.STRING)
    private UserRole role;
    
    @Column(name = "phone_number")
    private String phoneNumber;
    
    @Column(name = "is_active")
    private Boolean isActive;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
```

### Pet Entity ✅ IMPLEMENTED (Enhanced)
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
    
    @Enumerated(EnumType.STRING)
    private PetGender gender;
    
    @Enumerated(EnumType.STRING)
    private PetSize size;
    
    private String description;
    
    @Column(name = "special_instructions")
    private String specialInstructions;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;
    
    @Type(JsonType.class)
    @Column(name = "health_info", columnDefinition = "jsonb")
    private PetHealthInfo healthInfo;
    
    @Type(JsonType.class)
    @Column(name = "physical_identification", columnDefinition = "jsonb")
    private PhysicalIdentification physicalIdentification;
    
    @Type(JsonType.class)
    @Column(name = "preferences", columnDefinition = "jsonb")
    private Preferences preferences;
    
    @Type(JsonType.class)
    @Column(name = "verification", columnDefinition = "jsonb")
    private Verification verification;
    
    @Type(JsonType.class)
    @Column(name = "photos", columnDefinition = "jsonb")
    private List<Photo> photos;
    
    @Type(JsonType.class)
    @Column(name = "emergency_contacts", columnDefinition = "jsonb")
    private List<EmergencyContact> emergencyContacts;
    
    @Column(name = "is_active")
    private Boolean isActive;
    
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

### UserRole ✅ IMPLEMENTED
```java
public enum UserRole {
    PET_OWNER,   // Pet owner
    PET_WALKER   // Pet walker
}
```

### PetSpecies ✅ IMPLEMENTED
```java
public enum PetSpecies {
    DOG,         // Dog
    CAT,         // Cat
    BIRD,        // Bird
    FISH,        // Fish
    OTHER        // Other pets
}
```

### PetGender ✅ IMPLEMENTED
```java
public enum PetGender {
    MALE,        // Male
    FEMALE,      // Female
    UNKNOWN      // Unknown/Not specified
}
```

### PetSize ✅ IMPLEMENTED
```java
public enum PetSize {
    SMALL,       // Small pets
    MEDIUM,      // Medium pets
    LARGE,       // Large pets
    EXTRA_LARGE  // Extra large pets
}
```

### WalkStatus
```java
public enum WalkStatus {
    SCHEDULED,   // Walk is scheduled
    IN_PROGRESS, // Walk is currently happening
    COMPLETED,   // Walk is finished
    CANCELLED    // Walk was cancelled
}
```

### PaymentStatus
```java
public enum PaymentStatus {
    PENDING,     // Payment is pending
    COMPLETED,   // Payment is successful
    FAILED,      // Payment failed
    REFUNDED     // Payment was refunded
}
```

### Currency
```java
public enum Currency {
    USD,         // US Dollar
    EUR,         // Euro
    GBP,         // British Pound
    CAD          // Canadian Dollar
}
```

## 🔄 JSONB Data Structures ✅ IMPLEMENTED

### PetHealthInfo
```json
{
  "vaccinations": [
    {
      "name": "Rabies",
      "date": "2025-01-15",
      "expiryDate": "2026-01-15",
      "certificateUrl": "https://example.com/cert1.pdf"
    }
  ],
  "medicalConditions": [
    {
      "condition": "Arthritis",
      "severity": "MILD",
      "notes": "Occasional stiffness in back legs"
    }
  ],
  "medications": [
    {
      "name": "Glucosamine",
      "dosage": "500mg daily",
      "notes": "For joint health"
    }
  ],
  "allergies": [
    {
      "allergen": "Chicken",
      "reaction": "Skin irritation",
      "severity": "MODERATE"
    }
  ],
  "healthCertificates": [
    {
      "type": "Health Certificate",
      "issueDate": "2025-01-10",
      "expiryDate": "2025-07-10",
      "issuer": "Dr. Smith Veterinary Clinic"
    }
  ]
}
```

### PhysicalIdentification
```json
{
  "hasGpsTracker": false,
  "microchipNumber": "123456789012345",
  "distinctiveMarkings": [
    {
      "type": "COLOR_PATCH",
      "location": "Left ear",
      "description": "White patch on left ear"
    }
  ],
  "tattoo": null,
  "otherIdentifiers": []
}
```

### Preferences
```json
{
  "walking": {
    "energyLevel": 4,
    "pace": "MODERATE",
    "socialBehavior": "FRIENDLY",
    "preferredDuration": 30,
    "specialNeeds": []
  },
  "feeding": {
    "dietaryRestrictions": [],
    "feedingSchedule": "Twice daily",
    "specialInstructions": "No table scraps"
  },
  "behavioral": {
    "quirks": ["Loves water", "Chases shadows"],
    "trainingLevel": "INTERMEDIATE",
    "commands": ["Sit", "Stay", "Come"]
  }
}
```

### Verification
```json
{
  "verificationStatus": "PENDING",
  "submittedAt": "2025-08-31T14:56:19.8599378",
  "verifiedAt": null,
  "verifiedBy": null,
  "requiredDocuments": [
    "Vaccination Records",
    "Health Certificate",
    "Microchip Registration"
  ],
  "completedDocuments": [],
  "pendingDocuments": [
    "Vaccination Records",
    "Health Certificate",
    "Microchip Registration"
  ],
  "verificationHistory": [
    {
      "action": "SUBMITTED",
      "timestamp": "2025-08-31T14:56:19.8599378",
      "notes": "Initial submission"
    }
  ]
}
```

## 🧪 Testing Examples

### Using curl

```bash
# Login to get JWT token
curl -X POST http://192.168.1.5:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser6","password":"password123"}'

# Use token to get user's pets
curl -X GET http://192.168.1.5:8080/pets/my-pets \
  -H "Authorization: Bearer <your_jwt_token>"

# Create a new pet
curl -X POST http://192.168.1.5:8080/pets \
  -H "Authorization: Bearer <your_jwt_token>" \
  -H "Content-Type: application/json" \
  -d '{"name":"Buddy","breed":"Golden Retriever","species":"DOG","age":3}'

# Get current user profile
curl -X GET http://192.168.1.5:8080/auth/me \
  -H "Authorization: Bearer <your_jwt_token>"
```

### Using Postman

1. **Import Collection**: Create a new collection in Postman
2. **Set Base URL**: `http://192.168.1.5:8080`
3. **Add Authentication**: Set Authorization type to "Bearer Token"
4. **Add Requests**: Create requests for each endpoint
5. **Test Responses**: Verify response format and status codes

## 📊 Response Status Codes

- **200 OK**: Request successful
- **201 Created**: Resource created successfully
- **204 No Content**: Resource deleted successfully
- **400 Bad Request**: Invalid request data
- **401 Unauthorized**: Authentication required
- **403 Forbidden**: Access denied
- **404 Not Found**: Resource not found
- **500 Internal Server Error**: Server error

## 🔒 Security Considerations

### Current Implementation ✅ IMPLEMENTED
- JWT token authentication
- Role-based access control
- User data isolation
- CORS configured for mobile app
- Input validation and sanitization

### Security Features ✅ IMPLEMENTED
- JWT token generation with user ID claims
- Automatic token refresh mechanism
- Secure token storage in mobile app
- User-specific data access
- Comprehensive error handling

### Planned Security Features
- API rate limiting
- Request/response logging
- HTTPS enforcement
- Two-factor authentication
- Advanced audit logging

## 📈 Performance Considerations

### Current Implementation ✅ IMPLEMENTED
- Optimized JPA repositories
- JSONB indexing for complex queries
- Database connection pooling
- Efficient JWT validation
- Optimized mobile app state management

### Performance Optimizations ✅ IMPLEMENTED
- JSONB columns for flexible data storage
- Proper database indexing
- Efficient JWT token handling
- Optimized mobile app rendering
- State management optimization

### Planned Optimizations
- Response caching
- Pagination for large datasets
- Performance monitoring
- Database query optimization
- CDN integration

## 🚨 Error Handling

### Standard Error Response ✅ IMPLEMENTED
```json
{
  "timestamp": "2025-08-31T14:20:08.0565699",
  "status": 500,
  "error": "Internal Server Error",
  "message": "An unexpected error occurred"
}
```

### Common Error Scenarios ✅ HANDLED
- **Validation Errors**: Invalid input data
- **Not Found**: Requested resource doesn't exist
- **Database Errors**: Connection or query issues
- **Authentication Errors**: Invalid or expired tokens
- **Authorization Errors**: Insufficient permissions

## 📚 Additional Resources

- [Spring Boot REST Documentation](https://spring.io/guides/gs/rest-service/)
- [Spring Data JPA Reference](https://docs.spring.io/spring-data/jpa/docs/current/reference/html/)
- [PostgreSQL JSONB Documentation](https://www.postgresql.org/docs/current/datatype-json.html)
- [JWT.io](https://jwt.io/) - JWT token debugging
- [HTTP Status Codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status)
- [REST API Best Practices](https://restfulapi.net/)

## 🔄 API Versioning

### Current Version: v1 ✅ IMPLEMENTED
- Base path: `/` (no context path)
- All endpoints are v1 compatible
- Future versions will use `/api/v2` pattern

### Versioning Strategy
- **Backward Compatibility**: New versions maintain compatibility
- **Deprecation Policy**: Clear deprecation timeline
- **Migration Guide**: Step-by-step upgrade instructions

---

**Next Steps**: After understanding the API, proceed to the [Features Overview](./features-overview.md) to learn about the implemented and planned features.

**Last Updated**: August 31, 2025  
**Current Version**: 1.0.0-beta (JWT + Pet Management Complete)
