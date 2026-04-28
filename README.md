# Lapshapp

Private React Native (Expo) app for a small friend group. UI is ported from
the Stitch mockups in [`ui/`](ui/); data lives in Firebase (Auth + Firestore +
Storage).

## Stack

- Expo / React Native + TypeScript
- React Navigation bottom tabs
- Firebase JS SDK (`firebase` v11) — Auth, Firestore, Storage
- AsyncStorage-backed Auth persistence on native

## Project layout

```
src/
├── firebase/config.ts           # init + env validation
├── types/models.ts              # TS interfaces for every collection
├── services/                    # one CRUD module per collection
│   ├── firestoreCrud.ts         # generic create/get/update/remove/subscribe
│   ├── authService.ts
│   ├── userService.ts
│   ├── profileService.ts
│   ├── placeService.ts
│   ├── memoryService.ts
│   ├── predictionService.ts
│   └── storageService.ts
├── context/AuthContext.tsx      # AuthProvider + useAuth()
├── hooks/useCollection.ts       # subscribe → React state w/ loading + error
├── components/                  # TopAppBar, BottomTabBar, AsyncStates, ScreenContainer
├── screens/
│   ├── auth/                    # LoginScreen, RegisterScreen, AuthGate
│   ├── MembersScreen.tsx        # → profiles
│   ├── PlacesScreen.tsx         # → places
│   ├── MemoriesScreen.tsx       # → memories
│   └── PredictionsScreen.tsx    # → predictions
├── seed/seedData.ts             # one-shot seed helpers
└── theme.ts
firestore.rules
storage.rules
firebase.json
```

## Setup

1. **Create a Firebase project** at https://console.firebase.google.com.
   - Enable Authentication → Sign-in method → **Email/Password**.
   - Create a Firestore database (production mode is fine; rules are below).
   - Enable Storage.
2. **Add a Web app** in Project Settings → copy the config keys.
3. `cp .env.example .env` and paste the values:
   ```
   EXPO_PUBLIC_FIREBASE_API_KEY=...
   EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=...
   EXPO_PUBLIC_FIREBASE_PROJECT_ID=...
   EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=...
   EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
   EXPO_PUBLIC_FIREBASE_APP_ID=...
   ```
4. Install + run:
   ```bash
   npm install
   npm run start
   ```

## Deploying security rules

Install the Firebase CLI once: `npm i -g firebase-tools`, then:

```bash
firebase login
firebase use --add        # link to your project
firebase deploy --only firestore:rules,storage
```

`firebase.json` already points at [`firestore.rules`](firestore.rules) and
[`storage.rules`](storage.rules).

## Auth model

- Anyone can register with email/password while `ALLOW_REGISTRATION` is `true`
  in [`src/services/authService.ts`](src/services/authService.ts). Flip it to
  `false` once your group is on board to lock down sign-ups.
- Registration creates `users/{uid}` with `role: 'member'`.
- Firestore rules require that `users/{uid}` doc to exist for any read or
  write — deleting the doc effectively revokes a user.
- Promote someone to admin by editing their `users/{uid}.role` to `'admin'`
  from the Firebase console (a member cannot self-promote — the rules block
  it).

## Seeding

Once you've signed in at least once:

```ts
import { seedAll } from './src/seed/seedData';
await seedAll(); // creates sample profiles, places, memories, current-year prediction
```

You can wire it to a hidden admin button while developing, then remove the
call. The seed runs as the currently signed-in user, which satisfies the
`createdBy` ownership fields.

## Known TODOs

- The "+" FAB on Places and the "הוספת תחזית" button are wired into the UI but
  currently do nothing. Add a form modal that calls `placeService.create` /
  `predictionService.create`.
- Memory image upload uses `memoryService.uploadImages` + `storageService` but
  there is no picker UI yet — drop in `expo-image-picker` and pass the URIs
  through `uploadImages(memoryId, uris)`.
- Custom fonts (Amatic SC / Caveat / Varela Round) aren't loaded — sizes
  match the mockups so adding `expo-font` later won't break layout.
