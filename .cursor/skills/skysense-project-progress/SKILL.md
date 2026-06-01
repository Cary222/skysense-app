---
name: skysense-project-progress
description: Track and report SkySense app development progress across all phases. Use when the user asks about project status, progress, what is next, or current phase.
disable-model-invocation: true
---

# SkySense Project Progress Tracker

## Current Phase: Phase 1

**Phase 1: Run App + Build APK** — In Progress

---

## All Phases

### Phase 0: Rename & Initialize
- **Status**: COMPLETED
- **Date**: 2026-05-29
- **Key Deliverables**:
  - [x] Renamed `obytesapp` → `skysense-app`
  - [x] Updated bundle IDs: `com.obytes.*` → `com.skysense.*`
  - [x] Updated EAS project, slug, scheme, app name
  - [x] Created `src/features/skysense/dashboard-screen.tsx` (placeholder)
  - [x] Updated CLAUDE.md, README.md, translations with SkySense context
  - [x] Fixed zod v4 vs @tanstack/zod-form-adapter conflict (removed adapter)
  - [x] Fixed react-native-screens version (locked to ~4.6.0 for RN 0.81.5)
  - [x] Installed pnpm and upgraded to Node 20 for metro-config compatibility

### Phase 1: Run App + Build APK
- **Status**: IN PROGRESS
- **Goal**: Verify the app runs and produces a working APK
- **Steps**:
  - [x] Run `pnpm install` to install dependencies
  - [x] Run `pnpm start` to verify dev server starts (Metro running OK)
  - [ ] Run `pnpm prebuild` to generate `android/` directory
  - [ ] Run `cd android && ./gradlew assembleDebug` to build debug APK
  - [ ] Install APK on device and verify it launches

**Verification Command**:
```bash
cd /Users/vastgui/Desktop/react-native-template-obytes-master
pnpm install
pnpm start
```

### Phase 2: ESP8266 Communication (HTTP API)
- **Status**: NOT STARTED
- **Goal**: Establish HTTP communication with ESP8266 device
- **Steps**:
  - [ ] Define measurement data model (SQM, temp, humidity, pressure, battery)
  - [ ] Create HTTP service layer in `src/services/api/`
  - [ ] Implement mock data for development
  - [ ] Add device heartbeat/online-status logic
- **Files**: `src/services/api/measurements.ts`, `src/services/api/devices.ts`

### Phase 3: Dashboard Core UI
- **Status**: NOT STARTED
- **Goal**: Build the main monitoring dashboard with real-time data display
- **Steps**:
  - [ ] Create SQM card component (large number display, status indicator)
  - [ ] Create sensor grid (temperature, humidity, pressure, battery, WiFi)
  - [ ] Add device status indicator (online/offline)
  - [ ] Implement data refresh logic
  - [ ] Dark mode optimization for nighttime use
- **Files**: `src/features/skysense/components/sqm-card.tsx`, `src/features/skysense/components/sensor-grid.tsx`

### Phase 4: Device Management Module
- **Status**: NOT STARTED
- **Goal**: Allow users to add, view, and remove ESP8266 devices
- **Steps**:
  - [ ] Create device list screen
  - [ ] Create device detail screen
  - [ ] Implement device binding/unbinding flow
  - [ ] Add device online/offline status
  - [ ] Implement device info display (firmware, last seen)
- **Files**: `src/features/device/device-list-screen.tsx`, `src/features/device/device-detail-screen.tsx`

### Phase 5: Historical Data & Charts
- **Status**: NOT STARTED
- **Goal**: Display historical SQM data with trend charts
- **Steps**:
  - [ ] Create history screen with time range selector (hour/day/week)
  - [ ] Integrate react-native-gifted-charts for line charts
  - [ ] Implement SQM trend visualization
  - [ ] Add multi-metric comparison charts
  - [ ] Implement data aggregation (avg, max, min)
- **Files**: `src/features/history/history-screen.tsx`, `src/features/history/components/`

### Phase 6: User System + Supabase
- **Status**: NOT STARTED
- **Goal**: Add user authentication and cloud data sync
- **Steps**:
  - [ ] Integrate Supabase for auth (login/register)
  - [ ] Implement JWT token storage with MMKV
  - [ ] Sync measurement data to Supabase
  - [ ] Implement offline queue with auto-retry
  - [ ] Multi-device account linking
- **Files**: Extend `src/features/auth/`, create `src/services/supabase/`

### Phase 7: Device Provisioning & Binding
- **Status**: NOT STARTED
- **Goal**: Allow users to provision and bind new ESP8266 devices via the app
- **Steps**:
  - [ ] WiFi provisioning flow (SmartConfig / AP mode)
  - [ ] Device discovery via mDNS or HTTP broadcast
  - [ ] Device binding confirmation UI
  - [ ] Connection state feedback
  - [ ] MQTT support (future-proof)
- **Files**: `src/features/device/provision-screen.tsx`, `src/services/ble/`

---

## How to Use This Skill

When the user asks:
- "What's the current progress?" → Report current phase and what's done/pending
- "What should I do next?" → Point to the current phase's next step
- "Update phase status" → Mark the current phase as complete and advance
- "Is phase X done?" → Check the phase status and report

## Updating Phase Status

When a phase is completed:

1. Mark all steps in the phase as `[x]`
2. Change phase status to `COMPLETED`
3. Move to next phase, change its status to `IN PROGRESS`
4. Update the "Current Phase" header at the top of this file
