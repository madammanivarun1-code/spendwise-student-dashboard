# SpendWise Student Dashboard

A responsive expense tracker for students, built with HTML, CSS and JavaScript. Its charcoal and lime theme, subtle pixel pattern and budget status colours are shared by the web and Android versions.

## Features

- Set a separate budget for each month
- Add, edit and delete expenses
- See spending totals, remaining budget and budget usage
- Explore a category breakdown and filter expense history
- Try optional sample expenses
- Save data locally in your browser

## Run locally

Open `index.html` in a modern browser, or serve this folder with:

```sh
python -m http.server 8000
```

Then visit http://localhost:8000.

## Privacy

Expenses are stored in the browser's local storage on the current device. Clearing browser data also removes the saved expenses. Data does not sync between devices.

## Android

The Android project uses Capacitor 9 and is in `android/`. Install Node.js, Android Studio 2026.1.4 or newer and the Android SDK platform used by `android/variables.gradle` (API 37).

```sh
npm ci
npm run android:sync
npm run android:open
```

Run the app on an Android device or emulator in Android Studio. For a Play Store release, build an Android App Bundle using Android Studio's release workflow, then complete the Play Console review and testing requirements. No release bundle has been built or published yet.

The Play Store icon is `store-assets/icon-512.png`. The app is designed to work offline with locally stored expenses.

## Author

Medam Manivarun · B.Tech AI & Data Science student
