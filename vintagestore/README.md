# Vintage Store

An Expo/React Native vintage sneakers and streetwear store with local AsyncStorage persistence and optional Supabase products and orders.

## Get started

Install dependencies:

```bash
npm install
```

Start the app:

```bash
npm start
```

Start a platform-specific build:

```bash
npm run android
npm run ios
npm run web
```

## Supabase mode

The app uses local data by default. To enable Supabase:

1. Run `supabase/setup.sql` in the Supabase SQL Editor.
2. Copy `.env.example` to `.env.local`.
3. Set `EXPO_PUBLIC_STORE_BACKEND=supabase`, then add the project URL and publishable/anon key.
4. Restart Expo.

Only use the publishable/anon key in the app; never put a service-role key in client code. The included order policy is for a demo COD flow, not production checkout.

## Validation

```bash
npm run lint
npx tsc --noEmit
npx expo-doctor
```
