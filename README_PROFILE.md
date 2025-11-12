# Profile & Avatar Flow

This project includes a simple local user store and profile editing features.

What it does
- User signs up or logs in (stored in `app/user/userStore.tsx`).
- Profile screen (`app/nav/profile.tsx`) reads the signed-in user via `UserContext` and shows name, username, studentId, course, and password.
- User can edit fields and save — changes persist to AsyncStorage via `setCurrentUser` and update the global `UserContext` so other screens reactively update.
- Avatar: tap the avatar circle to pick an image from the gallery (requires `expo-image-picker`), URI is stored in AsyncStorage under `avatar_<studentId>` and displayed across the app.

Manual test checklist
1. Start Metro: `npm start`
2. Signup a new account or login with an existing sample.
3. Open Profile: verify fields are pre-filled.
4. Tap "Edit Profile" → change name, username, studentId (avoid collisions) → Save; confirm "Profile updated!" message.
5. Tap avatar → pick image → confirm avatar updates immediately.
6. Logout and login again -> confirm avatar and profile persist.

Notes
- Avatar URIs are local file URIs; to support cross-device avatars, integrate a cloud upload.
- Prefer reading current user from `useUser()` for reactive updates.
