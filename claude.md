> This project is **SkySense** — a sky brightness / light pollution monitoring app built on the [Obytes React Native Template](https://github.com/obytes/react-native-template-obytes).

## What: Technology Stack

- **Expo SDK 54** with React Native 0.81.5 — Managed React Native development
- **TypeScript** — Strict type safety throughout
- **Expo Router 6** — File-based routing (like Next.js)
- **TailwindCSS** via Uniwind/Nativewind — Utility-first styling for React Native
- **Zustand** — Lightweight global state management
- **React Query** — Server state and data fetching
- **TanStack Form + Zod** — Type-safe form handling and validation
- **MMKV** — Encrypted local storage
- **Jest + React Testing Library** — Unit testing
- **react-native-gifted-charts** — Native-rendered charts for SQM trend visualization

### UI Layer (do not add third-party component libraries)
- **NativeWind** (built-in) for layout and styling
- **Expo official ecosystem**: expo-image, expo-blur, expo-linear-gradient, @expo/vector-icons
- **Pre-built base components** in `src/components/ui/` (Button, Input, Modal, Select, etc.)
- **Do NOT add**: react-native-paper, antd-mobile, Victory Native, or any WebView-based chart library

## What: Project Structure

```
src/
├── app/              # Expo Router file-based routes
├── features/         # Feature modules (see below)
├── components/ui/    # Base UI components (button, input, modal, etc.)
├── lib/              # Pre-configured utilities (api, auth, i18n, storage)
├── services/         # API clients, WebSocket, device communication
├── translations/     # i18n files (en.json, ar.json)
└── global.css        # TailwindCSS configuration

Root Files:
├── env.ts            # Environment config (bundle IDs, API URLs, EAS settings)
├── app.config.ts     # Expo configuration
└── README.md         # Project documentation
```

### Feature Modules

```
src/features/
├── skysense/         # Core monitoring Dashboard (SQM / temp / humidity / pressure / battery)
├── device/           # Device management (ESP8266 binding, list, detail)
├── history/          # Historical data (charts, trend analysis)
├── settings/         # App settings (sampling rate, units, dark mode)
├── auth/             # User system (login, token persistence)
└── onboarding/       # Onboarding flow
```

### Services Layer

```
src/services/
├── api/              # SkySense API client, device endpoints
├── websocket/        # Real-time data WebSocket client
└── storage/          # Device & measurement local cache
```

## How: Development Workflow

**Essential Commands:**
```bash
pnpm start              # Start dev server
pnpm android            # Run on Android
pnpm ios                # Run on iOS
pnpm lint               # ESLint check
pnpm type-check         # TypeScript validation
pnpm test               # Run Jest tests
pnpm check-all          # All quality checks
```

**Environment-Specific:**
```bash
pnpm start:preview              # Preview environment
pnpm build:production:android   # EAS production Android build
pnpm build:preview:android      # EAS preview Android build (owner: cary222)
```

**Packaging Strategy:**
- Daily dev: `pnpm start` (local dev server)
- Learning: `cd android && ./gradlew assembleProdRelease` (understand Gradle)
- Emergency delivery: `eas build --platform android` (EAS cloud build)

## How: Key Patterns

- **Create features**: New folder in `src/features/[name]/` with screens, components, API hooks
- **Add routes**: Create files in `src/app/` (file-based routing)
- **Forms**: Use TanStack Form + Zod (see `src/features/auth/components/login-form.tsx`)
- **Data fetching**: Use React Query (see `src/features/feed/api.ts`)
- **Global state**: Use Zustand (see `src/features/auth/use-auth-store.tsx`)
- **Styling**: NativeWind/Tailwind classes (see `src/components/ui/button.tsx`)
- **Storage**: Use MMKV via `src/lib/storage.tsx` for sensitive data
- **Charts**: Use react-native-gifted-charts for SQM/measurement line charts
- **Real-time data**: WebSocket client in `src/services/websocket/`
- **Imports**: Always use `@/` prefix, never relative imports

## How: Essential Rules

- ✅ **DO** use absolute imports: `@/components/ui/button`
- ✅ **DO** follow feature-based structure: `src/features/[name]/`
- ✅ **DO** use TanStack Form for forms (not react-hook-form)
- ✅ **DO** use MMKV storage for sensitive data (not AsyncStorage)
- ✅ **DO** use EAS Build for production: `pnpm build:production:android`
- ✅ **DO** prefix env vars with `EXPO_PUBLIC_*` for app access
- ✅ **DO** use react-native-gifted-charts for data visualization
- ❌ **DO NOT** add third-party component libraries (antd-mobile, react-native-paper, etc.)
- ❌ **DO NOT** modify `android/` or `ios/` directly (use Expo config plugins)

## How: SkySense-Specific Data

### Measurement Data Model
```typescript
interface Measurement {
  deviceId: string;
  sqm: number;          // Sky Quality Meter value (mag/arcsec²)
  temperature: number;   // Celsius
  humidity: number;      // Percentage
  pressure: number;     // hPa
  battery: number;      // Percentage
  wifiStrength: number;  // dBm
  timestamp: number;    // Unix timestamp
  status: 'online' | 'offline';
}
```

### Device Data Model
```typescript
interface Device {
  deviceId: string;
  deviceName: string;
  status: 'online' | 'offline';
  lastSeen: string;
  firmwareVersion: string;
}
```

### Communication Strategy
- **Phase 1 (current)**: Local mock data, no backend
- **Phase 2**: HTTP API communication with ESP8266
- **Phase 3**: WebSocket for real-time data push
- **Backend (future)**: Supabase or Node.js + Fastify

## How: Project Phases

- **Phase 0**: Rename & initialize (done)
- **Phase 1**: Run app + build APK
- **Phase 2**: ESP8266 communication (HTTP API)
- **Phase 3**: Dashboard core UI (SQM / sensors / battery)
- **Phase 4**: Device management module
- **Phase 5**: Historical data & charts
- **Phase 6**: User system + Supabase
- **Phase 7**: Device provisioning & binding
