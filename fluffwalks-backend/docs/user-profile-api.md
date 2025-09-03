# User Profile API Documentation

## Overview
The User Profile API provides endpoints to retrieve and update profile information for the currently authenticated user.

## Endpoints

### Get Current User Profile
Retrieves the profile information of the currently authenticated user.

**Endpoint:** `GET /users/profile`

**Authentication:** Required (JWT Token)

**Headers:**
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

**Response Format:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "phoneNumber": "+1 (555) 123-4567",
  "address": "123 Main Street, City, State 12345",
  "gender": "MALE",
  "adminApprovalStatus": "APPROVED"
}
```

**Response Fields:**
- `firstName` (String): User's first name
- `lastName` (String): User's last name
- `email` (String): User's email address
- `phoneNumber` (String): User's phone number (nullable)
- `address` (String): User's residential address (nullable)
- `gender` (String): User's gender (MALE, FEMALE, OTHER, PREFER_NOT_TO_SAY)
- `adminApprovalStatus` (String): User's admin approval status (PENDING, APPROVED, REJECTED, UNDER_REVIEW)

**HTTP Status Codes:**
- `200 OK`: Profile retrieved successfully
- `401 Unauthorized`: Invalid or missing authentication token
- `404 Not Found`: User not found
- `500 Internal Server Error`: Server error

**Example Usage:**

```bash
curl -X GET "http://localhost:8080/users/profile" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

**Error Response Example:**
```json
{
  "error": "Unauthorized",
  "message": "Invalid or missing authentication token",
  "status": 401
}
```

### Update Current User Profile
Updates the profile information of the currently authenticated user.

**Endpoint:** `PUT /users/profile`

**Authentication:** Required (JWT Token)

**Headers:**
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "phoneNumber": "+1 (555) 123-4567",
  "address": "123 Main Street, City, State 12345",
  "gender": "MALE"
}
```

**Request Fields:**
- `firstName` (String, required): User's first name (2-50 characters)
- `lastName` (String, required): User's last name (2-50 characters)
- `email` (String, required): User's email address (must be valid email format)
- `phoneNumber` (String, optional): User's phone number (10-15 digits with optional formatting)
- `address` (String, optional): User's residential address (max 500 characters)
- `gender` (String, optional): User's gender (MALE, FEMALE, TRANSGENDER)

**Response Format:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "phoneNumber": "+1 (555) 123-4567",
  "address": "123 Main Street, City, State 12345",
  "gender": "MALE",
  "adminApprovalStatus": "APPROVED"
}
```

**HTTP Status Codes:**
- `200 OK`: Profile updated successfully
- `400 Bad Request`: Invalid request data or validation errors
- `401 Unauthorized`: Invalid or missing authentication token
- `404 Not Found`: User not found
- `500 Internal Server Error`: Server error

**Example Usage:**

```bash
curl -X PUT "http://localhost:8080/users/profile" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "phoneNumber": "+1 (555) 123-4567",
    "address": "123 Main Street, City, State 12345",
    "gender": "MALE"
  }'
```

**Validation Error Response Example:**
```json
{
  "error": "Bad Request",
  "message": "Validation failed",
  "status": 400,
  "details": [
    {
      "field": "firstName",
      "message": "First name must be between 2 and 50 characters"
    },
    {
      "field": "email",
      "message": "Email must be valid"
    }
  ]
}
```

**Business Logic Error Response Example:**
```json
{
  "error": "Bad Request",
  "message": "Email is already taken by another user",
  "status": 400
}
```

## Security Considerations

1. **Authentication Required**: This endpoint requires a valid JWT token in the Authorization header
2. **User Isolation**: Users can only access their own profile information
3. **Token Validation**: The JWT token is validated on each request
4. **Rate Limiting**: Subject to the same rate limiting as other authenticated endpoints

## Database Schema

The profile information is retrieved from the `users` table with the following relevant fields:

```sql
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone_number VARCHAR(20),
    address TEXT,
    gender VARCHAR(20) NOT NULL DEFAULT 'PREFER_NOT_TO_SAY',
    admin_approval_status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    -- ... other fields
);
```

## Implementation Details

- **Controller**: `UserController.getCurrentUserProfile()` and `UserController.updateCurrentUserProfile()`
- **DTOs**: `UserProfileResponse` and `UserProfileUpdateRequest`
- **Service**: `UserService.updateCurrentUserProfile()` and `UserService.getCurrentUser()`
- **Repository**: `UserRepository.findByUsername()` and `UserRepository.findByEmail()`
- **Security**: JWT-based authentication via Spring Security
- **Validation**: Comprehensive input validation using Bean Validation annotations
- **Error Handling**: Comprehensive error handling with appropriate HTTP status codes
- **Logging**: Detailed logging for debugging and monitoring
- **Transaction Management**: Profile updates are wrapped in database transactions

## Related Endpoints

- `POST /auth/register` - User registration
- `POST /auth/login` - User authentication
- `POST /auth/refresh` - Token refresh
- `GET /api/users/{id}` - Get user by ID (admin only)
