# Backend Change Log

2025-08-26 - Docs - Add change logging policy and initial entry
- Policy: Document each backend change with date, type, files, rationale, and impact.
- Initial Entry: No backend code changes in this commit; policy established.

2025-08-26 - Added - Users: /api/users/me profile endpoint
- Files: `features/users/controller/UserController.java`, `features/users/dto/UserProfileResponse.java`
- Details:
  - Added `GET /api/users/me` to return current authenticated user's profile.
  - New DTO `UserProfileResponse` for consistent frontend shape.
- Rationale: Enable mobile app to fetch and display real user details on profile screen.
- Impact: Requires Authorization header with Bearer token; used by mobile app.

2025-08-26 - Added - Profile: /api/profile/me dedicated endpoint
- Files: `features/users/controller/ProfileController.java`
- Details:
  - New controller providing `GET /api/profile/me` for retrieving current user's profile.
  - Mirrors fields in `UserProfileResponse`.
- Rationale: Separate concerns; keep profile retrieval independent from generic users controller.
- Impact: Preferred endpoint for mobile app profile screen.

2025-08-26 - Added - DB: users.address column via V3 migration
- Files: `src/main/resources/db/migration/V3__Add_address_to_users.sql`, `features/users/entity/User.java`, `features/users/controller/ProfileController.java`, `features/users/controller/UserController.java`
- Details:
  - Added nullable `address` column to `users` table.
  - Exposed as `location` in profile responses for now.
- Rationale: Store and return user address for profile display.
- Impact: Non-breaking migration; null-safe.

2025-08-26 - Added - DB: users.gender column via V4 migration
- Files: `src/main/resources/db/migration/V4__Add_gender_to_users.sql`, `features/users/entity/User.java`, `features/users/dto/UserProfileResponse.java`, `features/users/controller/*Controller.java`
- Details:
  - Added nullable `gender` column and exposed in profile responses.
- Rationale: Support gender capture/editing from profile screen.
- Impact: Non-breaking migration; null-safe.

2025-08-26 - Added - Profile: PATCH /api/profile/me update endpoint
- Files: `features/users/controller/ProfileController.java`, `features/users/dto/UpdateProfileRequest.java`
- Details:
  - Added `PATCH /api/profile/me` to update email, phone, and gender.
  - New DTO `UpdateProfileRequest` for update payload.
- Rationale: Enable mobile app to save profile edits to backend.
- Impact: Requires Authorization header; updates user data in database.

2025-08-26 - Changed - Profile: Remove email from update endpoint
- Files: `features/users/controller/ProfileController.java`, `features/users/dto/UpdateProfileRequest.java`
- Details:
  - Removed email field from `UpdateProfileRequest` DTO.
  - Removed email update logic from PATCH endpoint.
- Rationale: Email should not be changeable for security reasons.
- Impact: Email field is now read-only in profile updates.

2025-08-26 - Changed - Profile: Add address to update endpoint
- Files: `features/users/controller/ProfileController.java`, `features/users/dto/UpdateProfileRequest.java`
- Details:
  - Added address field to `UpdateProfileRequest` DTO.
  - Added address update logic to PATCH endpoint.
- Rationale: Allow users to update their address information.
- Impact: Address field is now editable in profile updates.