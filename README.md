# Kribb – Property Listing App

A React Native (CLI) app for browsing property listings. Users sign up and sign in with email and password, browse featured and recommended properties, and save the ones they like.

## Features

- Email and password sign up and sign in (Supabase Auth)
- Home screen with featured and recommended properties
- Save and unsave properties (heart button)
- Bottom tab navigation: Home, Add, Saved, Profile
- Stack navigation for the auth screens

## Tech Stack

- React Native CLI with TypeScript
- React Navigation (native stack and bottom tabs)
- Supabase (authentication and database)
- AsyncStorage (session persistence)
- react-native-vector-icons (Ionicons)
- react-native-safe-area-context and react-native-screens

## Project Structure

```
src/
  lib/
    supabase.ts        # Supabase client
  screen/
    Home.tsx           # Home screen
    Add.tsx
    Saved.tsx
    Profile.tsx
    auth/
      SignIn.tsx
      SignUp.tsx
    tabs/
      Tabs.tsx         # Bottom tab navigator
  components/
    features/          # Featured property card
    recommended/       # Recommended property card
  hooks/
    useSavedProperty.ts
  types/
    index.ts
App.tsx                # NavigationContainer and Stack navigator
index.js               # App entry (polyfill import must be first)
```

Folder names may differ slightly in your project. Adjust as needed.

## Prerequisites

- Node.js 18 or newer
- JDK 17
- Android Studio with an emulator, or a physical Android device with USB debugging
- Android SDK and `ANDROID_HOME` configured

Follow the official React Native environment setup if anything is missing: https://reactnative.dev/docs/set-up-your-development-environment

## Installation

```bash
npm install
```

## Configuration

Open `src/lib/supabase.ts` and set your project values:

```ts
const SUPABASE_URL = 'https://YOUR-PROJECT.supabase.co';
const SUPABASE_ANON_KEY = 'YOUR-ANON-KEY';
```

- Use the **anon (public)** key only.
- Never put the **service role** key in the app.
- This is a plain React Native CLI project, so a `.env` file is not read automatically. Use a package such as `react-native-config` if you want environment variables later.

## Supabase Setup

Tables used: `properties` and `saved_properties`.

Row Level Security must allow logged-in users to read `properties` and manage their own rows in `saved_properties`. Example policy:

```sql
create policy "users manage own saves"
on saved_properties
for all
to authenticated
using (auth.uid()::text = user_clerk_id)
with check (auth.uid()::text = user_clerk_id);
```

For development, turn off email confirmation in the Supabase dashboard (Authentication, Providers, Email). Otherwise users must click the email link before they can sign in.

## Running the App

Start Metro:

```bash
npx react-native start
```

In a second terminal, build and install on the emulator or device:

```bash
npx react-native run-android
```

## When Do I Need to Rebuild?

| Change                                          | What to do                               |
| ----------------------------------------------- | ---------------------------------------- |
| Edited JS or TS files                           | Reload (press `R` twice)                 |
| Installed a pure JavaScript package             | Reload, or restart Metro                 |
| Installed or removed a package with native code | Run `npx react-native run-android` again |
| Edited anything inside `android/`               | Run `npx react-native run-android` again |

Packages with native code in this project: `react-native-screens`, `react-native-safe-area-context`, `@react-native-async-storage/async-storage`, `react-native-vector-icons`.

## Troubleshooting

**White screen with no error**
Check that `index.js` imports the app correctly, then restart Metro with a cleared cache:

```bash
npx react-native start --reset-cache
```

**`Cannot assign to property 'protocol' which has only a getter`**
The URL polyfill must load before Supabase. Make this the first line of both `index.js` and `src/lib/supabase.ts`:

```js
import 'react-native-url-polyfill/auto';
```

**`Couldn't find a navigation object` or `Duplicate screen name`**
Every screen must live inside the `NavigationContainer` in `App.tsx`, and every screen name in one navigator must be unique.

**Icons show as `?` or do not appear**
Make sure this line is at the very bottom of `android/app/build.gradle`, then rebuild:

```
apply from: file("../../node_modules/react-native-vector-icons/fonts.gradle")
```

**Metro connection lost on a physical device**

```bash
adb reverse tcp:8081 tcp:8081
```

**Lists are empty after login**
Check the Row Level Security policies on `properties` and `saved_properties`.

## Useful Commands

```bash
npx react-native start --reset-cache   # clear Metro cache
npx react-native run-android           # build and install on Android
cd android && gradlew clean            # clean the Android build (Windows)
```

## License

For learning and interview demo purposes.
