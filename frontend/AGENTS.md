This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## Project Architecture Patterns

### Transaction Module Pattern (Header-Detail)

When implementing transaction modules (e.g., Barang Masuk, Barang Keluar, Penjualan), follow this established pattern:

**Directory Structure:**

```
src/
├── app/
│   ├── [module-name].tsx           # List screen with KPI, search, pagination
│   ├── [module-name]-form.tsx      # Form screen with multi-item management
│   └── [module-name]-detail.tsx    # Receipt/detail screen with delete
├── services/
│   └── [moduleName]Service.ts      # API service layer with TypeScript interfaces
└── styles/
    └── [moduleName]Styles.ts       # Complete stylesheet for all screens
```

**Service Layer Requirements:**

- Complete TypeScript interfaces for all API responses & payloads
- Helper functions (e.g., `formatTanggalIndo`, `formatRupiah`)
- Error handling with `handleApiResponse<T>` pattern
- 5 standard endpoints: referensi (GET), list (GET), create (POST), detail (GET), delete (DELETE)

**Screen 1: List Pattern:**

- Hero KPI cards (2 metrics: count + total value)
- Search bar with 350ms debounce (`useRef` + `setTimeout`)
- FlatList with infinite scroll (`onEndReached`) + pull-to-refresh
- Card items with: ID/code, date (Indonesia format), related entity, item count, total value
- Action buttons: Detail (teal) + Delete (red)
- FAB (+) for navigation to form
- Empty state with icon + guidance text
- Loading states (initial, refresh, load more)
- Use `Animated` from `react-native-reanimated` for `FadeInDown` with delay

**Screen 2: Form Pattern:**

- Auto-generated transaction code (from API, readonly)
- Date field (default today, readonly or picker)
- Related entity picker (modal with search)
- Multi-item section:
  - "+ Tambah Item" button
  - Modal picker with search
  - Duplicate prevention
  - Item cards with:
    - Name + code
    - Stepper for quantity (-, value, +)
    - Editable price input (numeric)
    - Price change badge (yellow) if different from original
    - Subtotal auto-calculate
    - Remove button (X icon)
  - Empty state when no items
- Grand Total Card with dark background (#0F172A, text #5EEAD4)
- Validation: related entity required, min 1 item, qty > 0
- Submit button with loading state

**Screen 3: Detail/Receipt Pattern:**

- Receipt-style card with shadow & border
- Header: icon circle + title + transaction code
- Info section: date, related entity, created by user
- Table with header (Product, Qty, Price, Subtotal)
- Item rows: product name + code, quantity (center), price (right), subtotal (right)
- Grand Total with dark background
- Footer: created/updated timestamps with icon
- Delete button in header (trash icon, red)
- Confirmation modal with:
  - Warning icon (red circle)
  - Title + message with transaction code
  - Cancel (gray) + Confirm (red) buttons
  - Loading state during delete

**Styling Conventions:**

- Primary color: Teal (#0D9488)
- Background: #F8FAFC
- Card: white with border #E2E8F0, shadow
- Text hierarchy: title (#0F172A), label (#64748B), value (#0F172A)
- Status badges: background light variant + border + icon
- Grand total: dark bg (#0F172A) with teal accent (#5EEAD4)
- Modal overlay: rgba(15, 23, 42, 0.5-0.6)
- Use `SafeAreaView` with `edges={["top"]}` for all screens
- **Android Navigation Bar Fix:**
  - Add `paddingBottom: 100` to all ScrollView `contentContainerStyle`
  - FAB positioning: `bottom: 80` (not 24)
  - Hero cards: add `minHeight: 140` and `lineHeight: 16` to labels
  - Use `numberOfLines={2}` for card labels that might wrap

**Best Practices:**

- Use `useCallback` for data fetching functions
- Use `formatTanggalIndo()` for Indonesian date format
- Use `toLocaleString('id-ID')` for Rupiah formatting
- Store items as `array of objects` with complete item data
- Use `AnimatedPressable` component (custom) for all touchable buttons
- Add `eslint-disable` comments for intentional patterns (e.g., data fetching in useEffect)
- Implement proper loading states for all async operations
- Handle errors with `Alert.alert` and user-friendly messages

**Integration Checklist:**

- [ ] Add `API_ENDPOINTS` to `src/config/api.ts`
- [ ] Add navigation button to home screen with appropriate icon
- [ ] Screens auto-register via Expo Router (files in `src/app/`)
- [ ] Test all 5 API endpoints with backend
- [ ] Verify pagination, search, and filtering work correctly
