# Pawfect Frontend

Customer web app for Pawfect, a pet shop and grooming booking service for Korean pet salons.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-4.9-3178C6?logo=typescript&logoColor=white)
![Redux Toolkit](https://img.shields.io/badge/Redux%20Toolkit-1.9-764ABC?logo=redux&logoColor=white)
![MUI](https://img.shields.io/badge/MUI-5-007FFF?logo=mui&logoColor=white)

Backend (REST API and shop admin panel): [pawfect-backend](https://github.com/Maxmudxoja/pawfect-backend)

## 한국어 요약

Pawfect 프론트엔드는 반려동물 용품 쇼핑과 미용 예약을 위한 고객용 React SPA입니다. 고객은 상품을 검색해 장바구니에 담아 주문하고, 반려동물 프로필과 예방접종 기록을 관리하며, 서비스·날짜·미용사·시간을 차례로 골라 30분 단위로 미용을 예약할 수 있습니다. 로그인은 httpOnly 쿠키로만 처리하고, 가격·합계·종료 시간은 모두 서버가 계산합니다. 모든 시간은 한국 시간(KST)으로 표시됩니다.

## Screenshots

| Home | Shop |
|---|---|
| ![Home page hero carousel with the grooming slide](docs/screenshots/home-hero.png) | ![Shop with search, filters and product cards](docs/screenshots/shop.png) |
| Photo carousel with three slides, grooming services, groomers, popular and new products. [Full page](docs/screenshots/home-full.png) | Search, filter by collection and pet, sort, and paging. |
| **Product** | **Notifications** |
| ![Product detail page with gallery and add to basket](docs/screenshots/product.png) | ![Navbar notification menu with an unread vaccine reminder](docs/screenshots/notifications-menu.png) |
| Gallery, stock, quantity and related products from the same collection. | Bell with an unread badge (up to "9+") and the latest notifications. |
| **Booking: service** | **Booking: time** |
| ![Booking step 2, choosing a service with prices for the pet's size](docs/screenshots/book-1-service.png) | ![Booking step 4, free 30-minute slots grouped by part of day](docs/screenshots/book-2-time.png) |
| Prices and durations for the chosen pet's size. | Free slots in KST, filtered by groomer. |
| **Booking: confirm** | **My bookings** |
| ![Booking step 5, summary before confirming](docs/screenshots/book-3-confirm.png) | ![Upcoming bookings with cancel button](docs/screenshots/bookings.png) |
| Summary and an optional note for the groomer. | Upcoming, past and cancelled visits; cancel up to 2 hours before. |
| **My pets** | **Pet detail** |
| ![Pet cards with species, size and vaccine status](docs/screenshots/pets.png) | ![Pet detail with shop care notes and vaccinations](docs/screenshots/pet-detail.png) |
| Pet cards with a "due soon" vaccine badge. | Profile, notes from the shop and vaccination history. |
| **Orders** | **My page** |
| ![Orders page with unpaid order and totals](docs/screenshots/orders.png) | ![Profile form, points and quick links](docs/screenshots/my-page.png) |
| Orders by status with server totals; pay or cancel. | Profile, avatar upload, points and quick links. |

| Mobile: home | Mobile: booking |
|---|---|
| <img src="docs/screenshots/mobile-home.png" alt="Home page on a 375 px phone" width="300"> | <img src="docs/screenshots/mobile-book.png" alt="Booking time step on a 375 px phone" width="300"> |

Screenshots use the demo account and fictional demo data.

## Features

**Shop**
- Product list with search, collection (`FOOD`, `SNACK`, `TOY`, `CARE`, `ACCESSORY`) and pet (`DOG`, `CAT`) filters, sorting and paging; filters live in the URL
- Product page with a photo gallery and products from the same collection
- Basket in `localStorage`; the subtotal and delivery (free from ₩50,000, otherwise ₩3,000) are shown for guidance only
- Orders by status (`PAUSE`, `PROCESS`, `FINISH`, `DELETE`): pay (demo), cancel, confirm received

**Grooming booking**
- Five steps: pet → service → date → groomer and time → confirm
- Prices and durations per pet size, free 30-minute slots from the server, filter by groomer
- My bookings: upcoming, past and cancelled tabs; cancel up to 2 hours before the visit

**Pets**
- Pet cards and detail pages: breed, size, gender, weight, allergies, photo
- Vaccination history with "due soon" and "overdue" badges
- Care notes written by the salon after each visit

**Account**
- Sign up and log in in one dialog; phone number formatting (`010-1234-5678`)
- My page: profile, avatar upload (JPEG/PNG/WebP, up to 5 MB), points and quick links
- Notifications: navbar bell with an unread badge, menu and a full page (vaccine due, booking reminders, no-shows); each opens the related page
- Help page: FAQ, salon hours built from the groomers' working days, salon rules

## Tech stack

| Area | Choice |
|---|---|
| UI | React 18, TypeScript 4.9 (Create React App 5.0.1) |
| State | Redux Toolkit 1.9 + reselect (one slice per page), React context for auth and refresh triggers |
| Routing | react-router-dom 5 |
| Components | MUI 5 with a custom "warm cream" theme, Swiper 12 (hero carousel, product gallery) |
| HTTP | axios 1.x, one instance with `withCredentials` and a 401 interceptor |
| Font | Pretendard (same as the admin panel) |
| Tests | Jest (react-scripts), 123 unit tests |

## Project structure

```
src/
├── index.tsx                 # Provider(store) → ContextProvider → ThemeProvider → Router → App
├── app/
│   ├── App.tsx               # navbar, routes, footer, auth dialog
│   ├── store.ts              # one reducer per page
│   ├── context/              # GlobalContext: authMember, orderBuilder, notificationBuilder
│   ├── hooks/                # useGlobals, useBasket, useNotifications, useReveal
│   ├── components/           # navbar, basket, auth dialog, footer, product card, feedback ...
│   ├── screens/<xxxPage>/    # index.tsx + slice.ts + selector.ts + page parts
│   ├── services/             # api.ts (axios instance) + one class per backend resource
│   └── MaterialTheme/        # MUI theme from the design tokens
├── lib/
│   ├── config.ts             # serverApi (REACT_APP_API_URL)
│   ├── types/, enums/        # mirror the backend types, enums and constants
│   ├── data/                 # FAQ and salon rules (numbers come from the enums)
│   └── *.ts (+ *.test.ts)    # pure logic: booking, basket, orders, pets, profile, notifications ...
└── css/                      # tokens and page styles
public/hero/                  # optimised WebP photos (960/1920 px hero, 480/800 px cards)
docs/screenshots/             # README screenshots
```

Pages: `/`, `/products`, `/products/:id`, `/services`, `/book`, `/bookings`, `/pets`, `/pets/:id`, `/orders`, `/notifications`, `/my-page`, `/help`.

## Authentication

- The backend sets the `accessToken` JWT in an **httpOnly** cookie (`SameSite=Lax`). JavaScript never reads, stores or sends the token; axios uses `withCredentials: true` and the browser attaches the cookie.
- On start the app calls `GET /member/detail`: `200` means logged in (the response is the member), `401` means a guest. The member is not kept in `localStorage`.
- Any `401` response (expired cookie, blocked user) sets the member to `null`, so the UI cannot show a stale logged-in state. Login and signup forms are excluded, because there `401` means a wrong password.

## Engineering highlights

### The server owns money and time
**Problem:** a client that sends prices, totals or end times can be edited in the browser.
**Solution:** an order sends only `[{ productId, itemQuantity }]`; a booking sends only `{ petId, serviceId, groomerId, startAt, memberRequest? }`, and `startAt` is copied exactly from the availability response. Basket totals and booking prices are labelled as estimates; the numbers shown after saving come from the server response.

### Booking wizard in the URL
**Problem:** a five-step form loses its state on refresh and breaks the back button.
**Solution:** every choice is a query parameter (`/book?step=time&petId=...&serviceId=...&date=...`). Back and forward move between steps, a refresh keeps the choices, and links such as "Book grooming for Latte" open the wizard pre-filled. Changing an earlier choice clears the ones that depend on it (a new pet or service clears the chosen time).

### Korean time everywhere
**Problem:** the visitor's computer may be in another time zone, but the salon works in KST.
**Solution:** dates and times are formatted with `Intl.DateTimeFormat` and `timeZone: "Asia/Seoul"`, and booking days are built from the KST calendar date. Slot times are shown with a "KST" label.

### Lists without totals
**Problem:** list endpoints return arrays without a total count.
**Solution:** each page asks for a fixed size; "Next" is enabled only when a full page came back. Page, tab and filters are kept in the URL.

### Notification badge
**Problem:** the badge must stay fresh without flooding the API.
**Solution:** the count comes from `GET /notification/unread-count` and is shown as up to "9+". It refreshes on navigation, after a notification is read, and every 60 seconds, but only while the browser tab is visible.

### Accessibility and performance
- White text only on `#B84A33` (5.17:1); every colour pair is at least 4.5:1, and the hero text sits on a measured gradient.
- `:focus-visible` outlines, labelled icon buttons, a screen-reader-only class, and carousel roles (`aria-roledescription`, labelled dots).
- Animations only under `prefers-reduced-motion: no-preference`; with reduced motion the hero does not autoplay.
- The hero pauses on hover, focus or a hidden tab. Photos are WebP with `srcset` (each ≤ 250 KB); the first slide loads eagerly with `fetchpriority="high"`, the rest lazily.
- No horizontal scroll at 375 px on any page.

### Tested logic
The rules live in pure functions under `src/lib` (booking steps and query parsing, basket totals, order transitions, vaccine status, phone and profile validation, notification links, shop query, salon hours, formatting), covered by 123 unit tests.

## From Burak to Pawfect

Pawfect started from Burak, my restaurant ordering frontend, and kept its page structure (`slice` / `selector` / `Service` per page).

| Burak problem | Pawfect solution |
|---|---|
| Login state read from `cookies.get("accessToken")` | httpOnly cookie, login state only from `GET /member/detail` |
| Member kept in `localStorage` as the source of truth | No member in `localStorage`; any `401` clears it |
| Order request sent `itemPrice` from the basket | Only `productId` and `itemQuantity`; the server prices the order |
| Each service created its own axios call and options | One `api` instance with `withCredentials` and a 401 interceptor |
| Two navbars (home and other pages) | One responsive navbar with a drawer on phones |
| Material UI v4 modal mixed with MUI v5 | MUI v5 only, themed from the admin panel's design tokens |
| redux-logger in every build | redux-logger only in development |
| Only the default CRA test | 123 unit tests for the business rules |

## Getting started

**Requirements:** Node.js 20.11 or newer (tested on 24) and a running [pawfect-backend](https://github.com/Maxmudxoja/pawfect-backend).

```bash
npm install
cp .env.example .env   # REACT_APP_API_URL=http://localhost:3003
npm start              # http://localhost:3000
```

| Key | Description |
|---|---|
| `REACT_APP_API_URL` | Backend address, default `http://localhost:3003` |

- The backend must allow this origin in `CLIENT_URLS` (default `http://localhost:3000`).
- The cookie uses `SameSite=Lax`, so in production serve the app and the API from the same site (for example `example.com` and `api.example.com`).

```bash
npm test               # unit tests (CI=true npm test for a single run)
npm run build          # production build in build/
npx tsc --noEmit       # type check
```

### Demo account

Run `npm run seed` and `npm run seed:demo -- --yes` in the backend, then log in with **`demo` / `demo1234`**. The demo member has two pets, upcoming bookings, orders and notifications.

## Known issues

- `npm audit` still reports 68 issues (1 critical, 16 high) in Create React App's build and dev-server tooling (webpack-dev-server, svgo, workbox and others). All of them come only through `react-scripts`, and none of these packages are part of the production bundle. The full fix is moving to Vite (planned).
- Swiper 12's type definitions need TypeScript 5, while Create React App stays on TypeScript 4.9; until the Vite move, the small part of the Swiper instance the app uses is typed in `src/lib/types/swiper.ts`.

## Credits

Home page photos are from [Unsplash](https://unsplash.com) (Unsplash License), resized to WebP; some are cropped or toned.

| Photo | Used for | Photographer |
|---|---|---|
| [Groomer brushing a dog](https://unsplash.com/photos/man-brushing-dog-hair-dHIRbh9En6I) | Hero, slide 1 | Александр Гросс |
| [Tabby cat lying on a carpet](https://unsplash.com/photos/VVDj6j2xZsQ) | Hero, slide 2 | Bill Stephan |
| [Dog and cat resting together](https://unsplash.com/photos/gray-short-coated-dog-lying-on-floor-V2k_xw-miO0) | Hero, slide 3 (extended to 16:9) | Tatiana Rodriguez |
| [Cat curled up on a couch](https://unsplash.com/photos/a-cat-curled-up-on-a-couch-r3-R4zJ4iXk) | "Pet care cards" | Stash Anykey |
| [Family washing a golden retriever](https://unsplash.com/photos/family-washing-golden-retriever-in-backyard-SAwxJ8PHY3Q) | "Easy online booking" | CDC |
| [Small dog looking up](https://unsplash.com/photos/ox9qImSaxY0) | "Reminders" (mirrored, warm tone) | Keytion |

Product, pet and avatar photos come from the backend demo data; see the backend's [docs/CREDITS.md](https://github.com/Maxmudxoja/pawfect-backend/blob/develop/docs/CREDITS.md).

## Author

Makhmudkhuja · GitHub: [Maxmudxoja](https://github.com/Maxmudxoja)
