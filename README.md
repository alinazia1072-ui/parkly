# Parkly – Frontend (8 screens) · demo version

Frontend only. The `server/` folder is not touched. All data on every screen is
**demo data** kept in React state and saved to your browser's localStorage.

## Run in VS Code
1. Replace your project's `client` folder with this one (keep `server` as it is).
2. Open the project in VS Code → Terminal → New Terminal.
3. Run:
   ```
   cd client
   npm install
   npm run dev
   ```
4. Open http://localhost:5173

Demo logins (or use the one-click buttons in the login window), password `demo123`:
- Driver: demo@parkly.pk
- Owner: owner@parkly.pk

If Windows blocks a `.node` file, delete `node_modules` and `package-lock.json` and run
`npm install` again — `package.json` already uses the WebAssembly builds of Rollup/esbuild.

## Dependencies
react, react-dom, react-router-dom, lucide-react (icons), vite, @vitejs/plugin-react.
Leaflet + OpenStreetMap load from a CDN for the map (no install, no API key, needs internet).
Charts are lightweight SVG components — no chart library needed.

## The 8 screens
| # | Screen | Route |
|---|--------|-------|
| 1 | Home | `/` |
| 2 | Explore parking (list + filters) | `/explore` |
| 3 | Interactive parking map | `/map` |
| 4 | Parking details & booking | `/parking/:id` |
| 5 | Checkout & payment (+ success) | `/checkout/:id` |
| 6 | Customer dashboard | `/dashboard` |
| 7 | Parking owner dashboard | `/owner` (`?tab=overview/listings/reservations/analytics`) |
| 8 | Profile & settings | `/profile` |

Login / sign up is a modal, not a separate screen.

## Folder structure (src)
```
data/demoData.js            sample spaces, accounts, bookings (DEMO)
context/DemoContext.jsx     state + localStorage for all demo data
context/UIContext.jsx       toasts, confirm modal, login modal, theme
components/                 Navbar, Footer, Layouts (Sidebar, DashLayout), ParkingCard,
                            SearchBar, FilterPanel, BookingCalendar, MapView, Form (Field,
                            Button, Toggle, PasswordInput), UI (Modal, StatisticsCard, Table…),
                            Charts, BookingBits, SpaceFormModal, AuthModal, ReservationPass, ParkingArt
pages/                      the 8 screens + NotFound
styles/                     base.css, components.css, pages.css, v3.css
```

## Demonstration features (no backend)
- Accounts, bookings, listings, favourites, profile, vehicle, password and notification
  settings are saved in this browser only. "Reset demo data" in Settings restores the samples.
- Payments are a UI demo: card/wallet numbers are validated and then discarded; nothing is charged.
- The QR pass is visual only. Testimonials are samples. Map coordinates are approximate.
- Parking pictures are generated illustrations.
