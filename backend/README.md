# FoodDApp authentication API

## Setup

1. Run `npm install` in this folder.
2. Copy `.env.example` to `.env` and fill in MongoDB Atlas and SMTP values.
3. Run `npm run dev` while developing or `npm start` to start the API.
4. The API listens on port `5000` by default. Check `GET /api/health`.
5. To add starter Home content without replacing existing records, run `npm run seed:home`.
6. To create or reset an admin account, set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `.env`, then run `npm run admin:create`.

The SMTP settings are needed for forgot password. The app emails a six-digit code that expires after 10 minutes. Passwords are hashed with bcrypt before they are saved.

## Authentication endpoints

All request and response bodies use JSON. Authenticated routes expect `Authorization: Bearer <token>`.

| Method | Path | Body | Result |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | `{ "name", "email", "password" }` | Creates a customer and returns `{ "token", "user" }` |
| POST | `/api/auth/login` | `{ "email", "password" }` | Returns `{ "token", "user" }` |
| POST | `/api/auth/admin-login` | `{ "email", "password" }` | Signs in only an active admin account |
| GET | `/api/auth/me` | none | Returns the signed-in user |
| POST | `/api/auth/logout` | none | Invalidates the current token |
| POST | `/api/auth/forgot-password` | `{ "email" }` | Emails a reset code when the account exists |
| POST | `/api/auth/reset-password` | `{ "email", "code", "password" }` | Changes the password and invalidates old tokens |
| GET | `/api/home` | optional `search` and `category` query values | Returns categories, popular foods, restaurants, and active promotions; requires a login token |
| GET | `/api/restaurants` | optional `search` | Lists active restaurants |
| GET | `/api/restaurants/:restaurantId` | none | Gets one active restaurant |
| GET | `/api/restaurants/:restaurantId/foods` | optional `search` | Lists available food from one restaurant |
| GET | `/api/foods` | optional `search` and `category` | Searches and filters available food; also returns active categories |
| GET | `/api/foods/:foodId` | none | Gets one available food item with restaurant and category details |
| GET | `/api/cart` | none | Returns the signed-in user's cart and server-calculated totals |
| POST | `/api/cart/items` | `{ "foodId", "quantity" }` | Adds food using its current database price |
| PATCH | `/api/cart/items/:foodId` | `{ "quantity" }` | Changes an item quantity from 1 to 99 |
| DELETE | `/api/cart/items/:foodId` | none | Removes one item |
| DELETE | `/api/cart` | none | Clears the signed-in user's cart |
| GET | `/api/addresses` | none | Lists the signed-in user's saved addresses |
| POST | `/api/addresses` | address fields | Saves an address; first address becomes default |
| PATCH | `/api/addresses/:addressId` | address fields | Edits an address owned by the signed-in user |
| DELETE | `/api/addresses/:addressId` | none | Deletes an address owned by the signed-in user |
| POST | `/api/checkout/summary` | `{ "addressId" }` | Recalculates cart items, subtotal, delivery fee, and total from MongoDB |
| POST | `/api/orders` | `{ "addressId", "paymentMethod": "COD" }` | Creates a cash-on-delivery order and clears the user's cart |
| GET | `/api/orders` | none | Lists the signed-in user's recent orders |
| GET | `/api/orders/:orderId` | none | Gets one of the signed-in user's orders |
| PATCH | `/api/orders/:orderId/cancel` | none | Cancels an order while pending or confirmed |
| POST | `/api/orders/:orderId/reorder` | none | Adds available items to the user's cart at current menu prices |
| GET | `/api/users/me` | none | Returns the signed-in user's profile |
| PATCH | `/api/users/me` | `{ "name", "email" }` | Updates the signed-in user's name and email |
| PATCH | `/api/users/me/password` | `{ "currentPassword", "newPassword" }` | Changes the password and returns a refreshed session token |

Cart endpoints require login. The client sends only a food ID and quantity; prices and totals are calculated from current MongoDB food records. Delivery is zero in the cart until checkout adds an address and delivery charge.

Address endpoints also require login and only return or change records owned by the signed-in user. Checkout currently applies a fixed ₹40 delivery fee, validates that the selected address belongs to the user, and checks that all cart food remains available.

Order placement also requires login. The backend rechecks the address, cart, food availability, and current food prices. It stores an order snapshot and marks COD payment as `pending`. After saving the order, it clears the cart; if clearing fails, it removes the new order and returns an error. This flow also works with MongoDB servers that do not support transactions.

Profile routes require login. A password change checks the current password, hashes the new password, invalidates older sessions, and gives the active device a fresh token.

## Admin API

Create the first administrator with the `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` values in `.env`, then run `npm run admin:create`. The setup script creates the account or resets the password for an existing admin with that email. It will not promote a customer account. Admin endpoints require a token from `/api/auth/admin-login`; customer tokens receive `403`.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/admin/dashboard` | Counts and recent orders |
| GET, POST | `/api/admin/categories` | List or create categories |
| PATCH, DELETE | `/api/admin/categories/:id` | Edit or delete an unused category |
| GET, POST | `/api/admin/restaurants` | List or create restaurants |
| PATCH, DELETE | `/api/admin/restaurants/:id` | Edit or delete a restaurant with no food items |
| GET, POST | `/api/admin/foods` | List or create food items |
| PATCH, DELETE | `/api/admin/foods/:id` | Edit or delete food items |
| GET | `/api/admin/orders` | List recent orders |
| PATCH | `/api/admin/orders/:id/status` | Set pending, confirmed, preparing, out_for_delivery, delivered, or cancelled |
| GET | `/api/admin/users` | List accounts without password data |
| PATCH | `/api/admin/users/:id/status` | Activate or deactivate an account |

The optional `search` value searches food names/descriptions and restaurant names/cuisines. The optional `category` value is a category MongoDB ID and filters the popular food list.

Passwords must contain at least 8 characters. Registration requires a name with at least 2 characters. The server validates all auth input and does not accept a role from registration requests.

## Mobile API address

The frontend defaults to `http://127.0.0.1:5000/api` for a USB-connected Android phone. Connect the phone with USB debugging enabled, then run `adb reverse tcp:5000 tcp:5000`. This command needs to be repeated after reconnecting the phone or restarting ADB. Android cleartext HTTP is enabled in the development manifest; use HTTPS for a deployed API.

For an Android emulator, use `http://10.0.2.2:5000/api` instead. For a phone over Wi-Fi, use your computer's LAN IP, for example `http://192.168.1.20:5000/api`, and keep both devices on the same network.
