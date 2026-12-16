# Oromo Health Android APK

This repository packages the existing static Oromo Health website in a native Android shell using Capacitor. The existing Supabase browser integration remains in the website files.

## Requirements

- Node.js LTS (20 or newer recommended)
- Android Studio with the Android SDK installed
- Android Studio's bundled JDK 17 (or another supported JDK 17)
- Internet access for the website's Supabase features and remote resources

## Build the Android project (Windows PowerShell)

Run these commands from the repository root:

```powershell
npm install
npm run prepare:web
npm run android:add
npm run android:open
```

The first `android:add` command creates the native `android/` project. Do not run it again after the Android folder exists.

After changing website HTML, CSS, JavaScript, images, or other public assets, run:

```powershell
npm run android:sync
npm run android:open
```

## Build a test APK

1. Open the Android project in Android Studio.
2. Wait for Gradle sync to finish.
3. Select **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
4. The debug APK is normally created at:

   `android/app/build/outputs/apk/debug/app-debug.apk`

Copy that APK to an Android phone and install it for testing. Android may ask you to allow installation from that source.

## Important notes

- The Android app uses the website files copied into `www/`; the preparation script rebuilds that folder from the repository's public website files.
- Supabase remains the backend. Never add a Supabase service-role key to this app; only the existing publishable/anon key belongs in browser code.
- This first build is a debug/test APK. A signed release APK or Play Store AAB should be generated later with **Build > Generate Signed Bundle / APK**.
- Test sign-up, email confirmation, login, password reset, profile-photo upload, professional registration/approval, directory, chat, and logout on a real Android device before release. Authentication redirects may need Android app deep-link configuration in Supabase.
- The packaged website still needs internet for Supabase and remote web resources. Offline content caching is a separate later task.
