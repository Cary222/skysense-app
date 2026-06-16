import { create } from 'zustand';

export type Measurement = {
  sqm: number;
  temperature: number;
  humidity: number;
  pressure: number;
  battery: number;
  wifiStrength: number;
  timestamp: number;
  status: 'online' | 'offline';
};

type MeasurementState = {
  current: Measurement;
  history: Measurement[];
  startMock: () => void;
  stopMock: () => void;
};

const BASE_SQM = 21.83;
const BASE_TEMP = 25;
const BASE_HUMIDITY = 78;
const BASE_PRESSURE = 1008;
const BASE_BATTERY = 85;
const BASE_WIFI = -65;

function jitter(base: number, range: number): number {
  return base + (Math.random() - 0.5) * 2 * range;
}

let _interval: ReturnType<typeof setInterval> | null = null;

export const useMeasurementStore = create<MeasurementState>((set, get) => ({
  current: {
    sqm: BASE_SQM,
    temperature: BASE_TEMP,
    humidity: BASE_HUMIDITY,
    pressure: BASE_PRESSURE,
    battery: BASE_BATTERY,
    wifiStrength: BASE_WIFI,
    timestamp: Date.now(),
    status: 'online',
  },
  history: [],

  startMock: () => {
    if (_interval) {
      return;
    }

    const now = Date.now();
    let prevSqm = BASE_SQM;
    const history: Measurement[] = [];

    for (let i = 59; i >= 0; i--) {
      const point = {
        sqm: Math.round(jitter(prevSqm, 0.05) * 100) / 100,
        temperature: Math.round(jitter(BASE_TEMP, 0.3)),
        humidity: Math.round(Math.min(100, Math.max(0, jitter(BASE_HUMIDITY, 1)))),
        pressure: Math.round(jitter(BASE_PRESSURE, 0.5)),
        battery: Math.round(Math.min(100, Math.max(0, BASE_BATTERY - i * 0.0005))),
        wifiStrength: Math.round(jitter(BASE_WIFI, 2)),
        timestamp: now - i * 60 * 1000,
        status: 'online' as const,
      };
      history.push(point);
      prevSqm = point.sqm;
    }

    set({ history });

    _interval = setInterval(() => {
      const prev = get().current;
      const next: Measurement = {
        sqm: Math.round(jitter(prev.sqm, 0.05) * 100) / 100,
        temperature: Math.round(jitter(BASE_TEMP, 0.3)),
        humidity: Math.round(Math.min(100, Math.max(0, jitter(BASE_HUMIDITY, 1)))),
        pressure: Math.round(jitter(BASE_PRESSURE, 0.5)),
        battery: Math.round(Math.min(100, Math.max(0, prev.battery - 0.0005))),
        wifiStrength: Math.round(jitter(BASE_WIFI, 2)),
        timestamp: Date.now(),
        status: 'online',
      };
      set(state => ({
        current: next,
        history: [...state.history.slice(-59), next],
      }));
    }, 60_000);
  },

  stopMock: () => {
    if (_interval) {
      clearInterval(_interval);
      _interval = null;
    }
  },
}));
