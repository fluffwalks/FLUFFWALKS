# 🐾 Pet Management System

## Overview

The Pet Management System is a comprehensive backend solution built with Spring Boot 3.x and PostgreSQL JSONB for flexible, scalable pet data management. This system supports all aspects of pet care including health records, walking preferences, verification workflows, and more.

## 🏗️ Architecture

### Technology Stack
- **Backend**: Spring Boot 3.2.0, Java 17
- **Database**: PostgreSQL with JSONB support
- **ORM**: Hibernate 6.x with Hibernate Types for JSONB
- **API**: RESTful with comprehensive validation
- **Security**: Spring Security with JWT authentication

### Database Strategy
- **PostgreSQL + JSONB**: Single database approach for MVP
- **Flexible Schema**: JSONB fields for complex, evolving data structures
- **Performance**: GIN indexes for fast JSONB queries
- **Migration Path**: Easy to migrate to hybrid PostgreSQL + MongoDB later

## 📊 Data Model

### Core Pet Entity
```java
@Entity
@Table(name = "pets")
public class Pet {
    // Basic fields
    private Long id;
    private String name;
    private String breed;
    private PetSize size;
    private PetGender gender;
    private Integer ageInMonths;
    
    // JSONB fields
    private List<PetPhoto> photos;
    private PetHealthInfo healthInfo;
    private PetPreferences preferences;
    private List<EmergencyContact> emergencyContacts;
    private PhysicalIdentification physicalIdentification;
    private PetVerification verification;
}
```

### JSONB Data Structures

#### 1. Pet Photos
```json
{
  "photos": [
    {
      "id": "photo_001",
      "url": "https://s3.amazonaws.com/fluffwalks/pets/pet_123/photo1.jpg",
      "description": "Front view of Buddy",
      "isPrimary": true,
      "storagePath": "pets/pet_123/photo1.jpg",
      "fileSize": 2500000,
      "dimensions": {"width": 800, "height": 600},
      "uploadedAt": "2024-01-15T10:30:00Z"
    }
  ]
}
```

#### 2. Health Information
```json
{
  "healthInfo": {
    "vaccinations": [
      {
        "id": "vax_001",
        "name": "Rabies",
        "dateGiven": "2024-01-15",
        "expiryDate": "2025-01-15",
        "administeredBy": "Dr. Smith",
        "certificateUrl": "https://s3.amazonaws.com/certificates/rabies.pdf",
        "isRequired": true
      }
    ],
    "medicalConditions": ["Allergic to chicken"],
    "medications": ["Daily vitamin supplement"],
    "allergies": ["Chicken", "Peanuts"],
    "lastVetVisit": "2024-01-15",
    "vetClinic": "Happy Paws Clinic",
    "vetPhone": "+1-555-0123"
  }
}
```

#### 3. Walking Preferences
```json
{
  "preferences": {
    "walking": {
      "durationMinutes": 45,
      "pace": "MODERATE",
      "energyLevel": 4,
      "socialBehavior": "FRIENDLY",
      "specialNeeds": ["High energy"],
      "preferredTerrain": ["PAVEMENT", "PARK"],
      "weatherPreferences": ["SUNNY", "CLOUDY"],
      "avoidOtherDogs": false,
      "leashRequired": true
    }
  }
}
```

#### 4. Physical Identification
```json
{
  "physicalIdentification": {
    "microchipNumber": "985141000000000",
    "microchipCompany": "HomeAgain",
    "distinctiveMarkings": ["White patch on chest", "Scar on left ear"],
    "collarColor": "Red",
    "collarSize": "Large",
    "idTagNumber": "FL-2024-001",
    "hasGpsTracker": false
  }
}
```

#### 5. Verification System
```json
{
  "verification": {
    "verificationStatus": "IN_PROGRESS",
    "submittedAt": "2024-01-15T10:00:00Z",
    "requiredDocuments": ["clear_photos", "vaccination_records", "health_certificate"],
    "completedDocuments": ["clear_photos"],
    "pendingDocuments": ["vaccination_records", "health_certificate"],
    "verificationHistory": [
      {
        "action": "SUBMITTED",
        "date": "2024-01-15T10:00:00Z",
        "notes": "Initial submission"
      }
    ]
  }
}
```

## 🚀 API Endpoints

### Core Pet Operations
```
POST   /api/pets                    - Create a new pet
GET    /api/pets/{petId}           - Get pet by ID
GET    /api/pets/my-pets           - Get current user's pets
PUT    /api/pets/{petId}           - Update pet
DELETE /api/pets/{petId}           - Delete pet (soft delete)
```

### Verification & Health
```
GET    /api/pets/verification-status/{status}  - Get pets by verification status
GET    /api/pets/verification/needed           - Get pets needing verification
GET    /api/pets/verification/due              - Get pets with verification due
GET    /api/pets/verification/stats            - Get verification statistics
GET    /api/pets/health/expired-vaccinations   - Get pets with expired vaccinations
```

### Preferences & Behavior
```
GET    /api/pets/preferences/energy-level      - Get pets by energy level range
GET    /api/pets/preferences/size-energy       - Get pets by size and energy
GET    /api/pets/preferences/walking-pace/{pace} - Get pets by walking pace
GET    /api/pets/preferences/social-behavior/{behavior} - Get pets by social behavior
GET    /api/pets/preferences/terrain/{terrain} - Get pets by preferred terrain
GET    /api/pets/preferences/weather/{weather} - Get pets by weather preference
GET    /api/pets/preferences/special-needs/{need} - Get pets with special needs
```

### Search & Filtering
```
GET    /api/pets/breed/{breed}     - Get pets by breed
GET    /api/pets/age-range         - Get pets by age range
GET    /api/pets/search            - Advanced search with multiple criteria
```

## 🔍 JSONB Query Capabilities

### Complex Queries
```sql
-- Find pets with expired vaccinations
SELECT * FROM pets 
WHERE (health_info->>'vaccinations')::jsonb @> 
  '[{"expiryDate": "2024-01-01"}]';

-- Find pets by microchip company
SELECT * FROM pets 
WHERE physical_identification->'microchip'->>'company' = 'HomeAgain';

-- Find pets with specific allergies
SELECT * FROM pets 
WHERE health_info->'allergies' ? 'Chicken';

-- Find pets needing verification
SELECT * FROM pets 
WHERE verification->>'verificationStatus' = 'PENDING';

-- Find pets by energy level
SELECT * FROM pets 
WHERE (preferences->'walking'->>'energyLevel')::int > 3;
```

### Performance Indexes
```sql
-- GIN indexes for JSONB fields
CREATE INDEX idx_pets_photos ON pets USING GIN (photos);
CREATE INDEX idx_pets_health_info ON pets USING GIN (health_info);
CREATE INDEX idx_pets_preferences ON pets USING GIN (preferences);

-- Specific indexes for common queries
CREATE INDEX idx_pets_verification_status ON pets USING GIN ((verification->>'verificationStatus'));
CREATE INDEX idx_pets_energy_level ON pets USING GIN ((preferences->'walking'->>'energyLevel'));
```

## 📁 File Storage Strategy

### What's Stored in PostgreSQL (JSONB)
- **File metadata**: URLs, sizes, descriptions, upload dates
- **File relationships**: Which files belong to which pets
- **File properties**: Dimensions, file types, storage paths

### What's Stored in S3/Cloud Storage
- **Actual file content**: Images, PDFs, documents
- **File versions**: If needed
- **Backup copies**

### File Upload Flow
1. **Frontend**: User selects file
2. **Backend**: Generate presigned S3 URL
3. **Frontend**: Upload directly to S3
4. **Backend**: Update pet record with file metadata

## 🔐 Security & Authorization

### Access Control
- **Pet Owners**: Can only access their own pets
- **Walkers**: Can view pet details for assigned walks
- **Admins**: Can access all pets and verification data

### Data Validation
- **Input Validation**: Comprehensive validation using Bean Validation
- **JSONB Validation**: Schema validation for complex JSON structures
- **File Validation**: File type, size, and content validation

## 🧪 Testing

### Test Coverage
- **Unit Tests**: Service layer with mocked dependencies
- **Integration Tests**: Repository layer with test database
- **API Tests**: Controller endpoints with test data

### Test Data
```java
@BeforeEach
void setUp() {
    createPetRequest = CreatePetRequest.builder()
        .name("Buddy")
        .breed("Golden Retriever")
        .size(Pet.PetSize.LARGE)
        .gender(Pet.PetGender.MALE)
        .ageInMonths(24)
        .build();
}
```

## 🚀 Deployment

### Database Migration
```bash
# Run Flyway migrations
./mvnw flyway:migrate

# Or manually
psql -d fluffwalks -f src/main/resources/db/migration/V3__Enhance_pets_table_with_JSONB.sql
```

### Environment Variables
```properties
# Database
spring.datasource.url=jdbc:postgresql://localhost:5432/fluffwalks
spring.datasource.username=fluffwalks_user
spring.datasource.password=secure_password

# S3 Configuration (for file uploads)
aws.s3.bucket=fluffwalks-pets
aws.s3.region=us-east-1
```

## 📈 Performance & Scalability

### Current Performance
- **JSONB Queries**: Sub-100ms for complex queries
- **Photo Storage**: Up to 10MB per photo
- **Database Size**: Efficient storage with JSONB compression

### Scalability Considerations
- **Horizontal Scaling**: Read replicas for query-heavy workloads
- **Caching**: Redis for frequently accessed pet data
- **CDN**: CloudFront for photo delivery

## 🔄 Migration Path to Hybrid

### Phase 1: PostgreSQL + JSONB (Current)
- ✅ Fast development and deployment
- ✅ Single database management
- ✅ Full functionality with JSONB

### Phase 2: Hybrid Migration (Future)
```java
// Easy to migrate specific fields later
@Entity
public class Pet {
    // Keep structured data in PostgreSQL
    private Long id;
    private String name;
    
    // Move complex data to MongoDB when needed
    @Transient
    private PetHealthInfo healthInfo; // Will move to MongoDB
    
    // Keep simple JSONB for now
    private String preferences; // Simple preferences stay
}
```

## 🎯 Next Steps

### Immediate (Phase 1)
1. ✅ **Backend Implementation**: Complete pet management system
2. 🔄 **File Upload**: Implement S3 integration
3. 🔄 **API Testing**: Comprehensive endpoint testing
4. 🔄 **Frontend Integration**: Connect mobile app to backend

### Future (Phase 2)
1. **MongoDB Integration**: When scale requires it
2. **Advanced Analytics**: Complex health and behavior analysis
3. **Machine Learning**: Pet behavior prediction
4. **Real-time Updates**: WebSocket integration for live updates

## 📚 Additional Resources

### Documentation
- [PostgreSQL JSONB Documentation](https://www.postgresql.org/docs/current/datatype-json.html)
- [Hibernate Types Documentation](https://vladmihalcea.com/hibernate-types/)
- [Spring Boot Reference](https://docs.spring.io/spring-boot/docs/current/reference/html/)

### Code Examples
- [Pet Management Examples](src/main/java/com/fluffwalks/backend/features/pets/)
- [Test Cases](src/test/java/com/fluffwalks/backend/features/pets/)
- [Database Migrations](src/main/resources/db/migration/)

---

**This system provides a solid foundation for comprehensive pet management while maintaining flexibility for future enhancements!** 🐾

