# User Verification API Documentation

## Overview
This document describes the user verification API endpoints that allow users to submit their Aadhar card details for verification and check their verification status.

## Endpoints

### 1. Get Verification Status

**Endpoint:** `GET /users/verification/status`

**Description:** Retrieves the current verification status of the authenticated user.

**Authentication:** Required (JWT token)

**Headers:**
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

**Response Format:**
```json
{
  "verificationStatus": "PENDING",
  "aadharNumber": "123456789012",
  "submittedAt": "2024-01-15T10:30:00",
  "approvedAt": null,
  "canSubmit": true
}
```

**Response Fields:**
- `verificationStatus` (String): Current verification status (PENDING, SUBMITTED, APPROVED, REJECTED, UNDER_REVIEW)
- `aadharNumber` (String, optional): User's Aadhar number if submitted
- `submittedAt` (String, optional): ISO timestamp when verification was submitted
- `approvedAt` (String, optional): ISO timestamp when verification was approved
- `canSubmit` (Boolean): Whether the user can submit verification (true for PENDING/REJECTED status)

**HTTP Status Codes:**
- `200 OK`: Successfully retrieved verification status
- `401 Unauthorized`: Invalid or missing authentication token
- `404 Not Found`: User not found
- `500 Internal Server Error`: Server error

### 2. Submit Verification

**Endpoint:** `POST /users/verification/submit`

**Description:** Submits verification documents (Aadhar card details) for admin review.

**Authentication:** Required (JWT token)

**Headers:**
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "aadharNumber": "123456789012",
  "documentPath": "placeholder_path"
}
```

**Request Fields:**
- `aadharNumber` (String, required): 12-digit Aadhar card number
- `documentPath` (String, optional): Path to uploaded document (placeholder for future implementation)

**Response Format:**
```json
{
  "message": "Verification submitted successfully. It will be reviewed by our admin team.",
  "success": true
}
```

**HTTP Status Codes:**
- `200 OK`: Verification submitted successfully
- `400 Bad Request`: Invalid request data or verification already submitted
- `401 Unauthorized`: Invalid or missing authentication token
- `404 Not Found`: User not found
- `500 Internal Server Error`: Server error

## Verification Status Flow

### Status Transitions:
1. **PENDING** → **SUBMITTED**: User submits verification documents
2. **SUBMITTED** → **UNDER_REVIEW**: Admin starts reviewing documents
3. **UNDER_REVIEW** → **APPROVED**: Admin approves verification
4. **UNDER_REVIEW** → **REJECTED**: Admin rejects verification
5. **REJECTED** → **SUBMITTED**: User resubmits after rejection

### Status Descriptions:
- **PENDING**: User has not submitted verification documents yet
- **SUBMITTED**: User has submitted documents, waiting for admin review
- **UNDER_REVIEW**: Admin is currently reviewing the submitted documents
- **APPROVED**: Verification has been approved by admin
- **REJECTED**: Verification has been rejected by admin

## Validation Rules

### Aadhar Number Validation:
- Must be exactly 12 digits
- Must contain only numeric characters
- Required field for submission

## Error Handling

### Common Error Responses:

**Invalid Aadhar Number:**
```json
{
  "error": "Aadhar number must be exactly 12 digits"
}
```

**Verification Already Submitted:**
```json
{
  "error": "Verification already submitted or approved"
}
```

**User Not Found:**
```json
{
  "error": "User not found"
}
```

## Example Usage

### Submit Verification:
```bash
curl -X POST "http://localhost:8080/users/verification/submit" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "aadharNumber": "123456789012",
    "documentPath": "placeholder_path"
  }'
```

### Get Verification Status:
```bash
curl -X GET "http://localhost:8080/users/verification/status" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

## Implementation Details

### Backend Components:
- **Controller**: `UserController` - Handles HTTP requests
- **Service**: `UserService` - Business logic for verification
- **Entity**: `User` - Database entity with verification fields
- **DTOs**: `VerificationSubmissionRequest`, `VerificationStatusResponse`

### Database Schema:
```sql
ALTER TABLE users 
ADD COLUMN verification_status VARCHAR(20) DEFAULT 'PENDING',
ADD COLUMN verification_submitted_at TIMESTAMP,
ADD COLUMN verification_approved_at TIMESTAMP,
ADD COLUMN verification_notes TEXT;
```

### Security Considerations:
- All endpoints require JWT authentication
- Users can only access their own verification data
- Input validation prevents malicious data submission
- Aadhar numbers are validated for format compliance

## Future Enhancements

### Planned Features:
1. **File Upload**: Actual document upload functionality
2. **Admin Panel**: Interface for admins to review submissions
3. **Email Notifications**: Notify users of status changes
4. **Document Validation**: Automated document verification
5. **Audit Trail**: Track all verification activities

### File Upload Implementation:
The current implementation uses a placeholder for file uploads. Future versions will include:
- Secure file storage
- File type validation
- File size limits
- Image processing for document verification
