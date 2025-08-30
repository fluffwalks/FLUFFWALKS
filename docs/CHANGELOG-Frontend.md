# Frontend Change Log

2025-08-26 - Changed - Update dev API base URL to local backend
- File: `FluffWalksMobile/src/config/api.ts`
- Details:
  - `devConfig.baseUrl` updated to `http://192.168.1.7:8080/api`
  - `getCurrentIP()` updated to return `192.168.1.7`
- Rationale: Point the mobile app to the developer machine backend for LAN testing.
- Impact: All API calls in dev now target the specified backend IP.

2025-08-26 - Added - ProfileBlank screen and navigation from avatar
- Files: `FluffWalksMobile/src/screens/ProfileBlank.tsx`, `FluffWalksMobile/src/navigation/AppNavigator.tsx`, `FluffWalksMobile/src/screens/PetOwnerHomePage.tsx`
- Details:
  - New blank screen `ProfileBlank` created.
  - Registered `ProfileBlank` in root stack navigator.
  - Wired user avatar on home page to navigate to `ProfileBlank` on press.
- Rationale: Navigate to a blank page when the profile picture is clicked.
- Impact: Tapping the avatar on the home page now opens a blank screen.

2025-08-26 - Changed - Redesign ProfileBlank to Profile UI layout
- File: `FluffWalksMobile/src/screens/ProfileBlank.tsx`
- Details:
  - Implemented header with back button and title.
  - Added profile summary (role, name, verification, avatar).
  - Added details items (email, phone, location, skills) with icons.
  - Added primary/secondary actions, footer links, and logout button.
- Rationale: Match provided profile mockup for consistent UX.
- Impact: Avatar tap opens fully designed profile screen.

2025-08-26 - Changed - Fetch and render user profile from backend
- Files: `FluffWalksMobile/src/services/api.ts`, `FluffWalksMobile/src/screens/ProfileBlank.tsx`
- Details:
  - Added `location` and `gender` optional fields to `UserInfo`.
  - `getCurrentUser()` now calls `/profile/me` and caches the result.
  - Profile screen loads and displays live user data.
- Rationale: Display real user information instead of placeholders.
- Impact: Requires valid JWT; errors fallback to empty values.

2025-08-26 - Added - Profile edit functionality with backend persistence
- Files: `FluffWalksMobile/src/services/api.ts`, `FluffWalksMobile/src/screens/ProfileBlank.tsx`
- Details:
  - Added `updateProfile()` method calling `PATCH /profile/me`.
  - Edit mode toggles email, phone, and gender fields to TextInputs.
  - Save button persists changes to backend and updates local state.
- Rationale: Enable users to edit and save their profile information.
- Impact: Profile changes are now persisted to the database.

2025-08-26 - Changed - Profile: Make email uneditable and gender a dropdown
- Files: `FluffWalksMobile/src/screens/ProfileBlank.tsx`, `FluffWalksMobile/src/services/api.ts`
- Details:
  - Email field is now always read-only (no longer editable).
  - Gender field converted to dropdown with "Male", "Female", "Other" options.
  - Added modal for gender selection with visual feedback.
  - Removed email from UpdateProfileRequest interface.
- Rationale: Email should not be changeable for security, and gender should have standardized options.
- Impact: Email remains static; gender selection is now constrained to predefined options.

2025-08-26 - Changed - Profile: Make address field editable
- Files: `FluffWalksMobile/src/screens/ProfileBlank.tsx`, `FluffWalksMobile/src/services/api.ts`
- Details:
  - Address field now becomes editable TextInput when in edit mode.
  - Added address to UpdateProfileRequest interface.
  - Address changes are saved to backend along with phone and gender.
- Rationale: Allow users to update their address information.
- Impact: Users can now edit and save their address in the profile.
