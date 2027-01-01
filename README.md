# FoodDApp

FoodDApp contains a React Native CLI mobile app and an Express/MongoDB API in one repository.

## Backend

1. Open a terminal in `backend` and run `npm install`.
2. Copy `backend/.env.example` to `backend/.env` and set the MongoDB URI and a long JWT secret. Add SMTP values to enable password reset email.
3. Start the API with `npm run dev`. It listens on port `5000` by default.
4. To create an administrator, set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `backend/.env`, then run `npm run admin:create` from `backend`.

The administrator signs in from the app’s **Admin sign in** link. Admin APIs reject customer accounts. The backend API reference is in [backend/README.md](backend/README.md).

## Android app

1. Open another terminal in `FoodDeliveryApp` and run `npm install`.
2. Start Metro with `npm start`.
3. In a second terminal, run `npm run android`.
4. For a USB-connected device, enable USB debugging and run `adb reverse tcp:5000 tcp:5000`. The API URL is configured in `FoodDeliveryApp/src/config/api.js`.
5. For an Android emulator, use `http://10.0.2.2:5000/api` as the API base URL. For a physical device on Wi-Fi, use the computer’s LAN IP and keep both devices on the same network.

## Checks

- Backend API checks: `cd backend && npm test`
- Admin and MongoDB integration checks: `cd backend && npm run test:admin`
- React Native lint: `cd FoodDeliveryApp && npm run lint`
- React Native tests: `cd FoodDeliveryApp && npm test -- --runInBand`
