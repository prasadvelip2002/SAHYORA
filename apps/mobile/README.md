# SAHYORA Mobile App (`apps/mobile`)

Native iOS & Android Traveler app built with **Expo (SDK 58)**, **React Native**, **Expo Router**, and **TypeScript**, backed by the ASP.NET Core REST API (`services/api`).

## Included Traveler Features

- **Home (`/`):** SAHYORA Forest/Ivory UI, bilingual **English & Kannada (ಕನ್ನಡ)** switcher, Karnataka Nature Hubs carousel (Joida, Dandeli, Sirsi, Gokarna, Karwar), stay styles, and featured sanctuaries.
- **Explore & Map (`/explore`):** Search by destination or Karnataka PIN code (`581186`, `581325`, `581401`, etc.), GPS **"Near Me"** distance sorting (`expo-location`), category/sort filters, and toggleable **Native Map View** (`react-native-maps`).
- **Stay Details & Booking (`/stay/[slug]`):** Photo gallery, unit selection, check-in/nights/guests steppers, live GST quote breakdown, Razorpay-style checkout sheet, instant digital Travel Voucher, host enquiry messaging, and reviews.
- **My Trips & Voucher (`/trips`, `/booking/[reference]`):** Reservation list, shareable itinerary voucher, cancellation, and stay review submission.
- **Saved Wishlist (`/saved`):** Persistent favorites synced with `AsyncStorage` / backend API.
- **Profile, Enquiries, Wallet & Notifications (`/profile`, `/enquiries`, `/wallet`, `/notifications`):** Auth modal with 1-tap Demo Traveler sign-in, host chat threads, and travel credits.

## Local Development

```powershell
cd apps\mobile
npm install
npx expo start
```

- Scan the QR code with **Expo Go** on Android/iOS, or press `a` for Android Emulator / `w` for Web preview.
- Configure `EXPO_PUBLIC_API_URL` in `.env` (see `.env.example`) to point to your local `.NET` API or Render deployment.

## Building for Google Play Store & Apple App Store (EAS)

1. Install EAS CLI & log in:
   ```powershell
   npm install -g eas-cli
   eas login
   ```
2. Configure your Expo project (`eas.json` is already included):
   ```powershell
   cd apps\mobile
   eas build:configure
   ```
3. Build **Android App Bundle (`.aab`)** for Google Play Console:
   ```powershell
   eas build --platform android --profile production
   ```
4. Build **iOS binary (`.ipa`)** for App Store Connect (requires Apple Developer account; EAS builds in the cloud without needing a Mac):
   ```powershell
   eas build --platform ios --profile production
   ```
5. Submit to stores:
   ```powershell
   eas submit --platform android
   eas submit --platform ios
   ```
