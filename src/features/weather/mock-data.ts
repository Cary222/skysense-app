import type { DayData } from './types';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function rnd(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

/** Generate realistic SQM values for a full day (24 hourly points). */
function genSqm(): number[] {
  const vals: number[] = [];
  let v = rnd(17.5, 19.0);
  for (let h = 0; h < 24; h++) {
    // SQM peaks around midnight (0-4) and dips during day (10-16)
    if (h >= 0 && h <= 4)
      v = v + rnd(-0.15, 0.05); // dark night
    else if (h >= 5 && h <= 7)
      v = v + rnd(-0.3, 0.1); // dawn
    else if (h >= 8 && h <= 16)
      v = v + rnd(-0.6, 0.1); // daylight
    else if (h >= 17 && h <= 19)
      v = v + rnd(-0.2, 0.3); // dusk
    else v = v + rnd(-0.1, 0.2); // evening
    vals.push(Math.round(v * 100) / 100);
  }
  return vals;
}

/** Generate realistic temperature for 24h. */
function genTemp(): number[] {
  const vals: number[] = [];
  let t = rnd(16, 20);
  for (let h = 0; h < 24; h++) {
    if (h >= 0 && h <= 5)
      t = t + rnd(-0.3, 0.2); // cool night
    else if (h >= 6 && h <= 9)
      t = t + rnd(0.2, 0.8); // warming
    else if (h >= 10 && h <= 15)
      t = t + rnd(0.1, 0.6); // afternoon peak
    else if (h >= 16 && h <= 20)
      t = t + rnd(-0.5, -0.1); // cooling
    else t = t + rnd(-0.3, 0.1); // evening
    vals.push(Math.round(t * 10) / 10);
  }
  return vals;
}

/** Generate humidity for 24h (inverse of temp roughly). */
function genHumidity(): number[] {
  const vals: number[] = [];
  let h = rnd(60, 75);
  for (let i = 0; i < 24; i++) {
    h = h + rnd(-2, 2);
    vals.push(Math.round(Math.min(95, Math.max(20, h))));
  }
  return vals;
}

/** Generate pressure for 24h. */
function genPressure(): number[] {
  const vals: number[] = [];
  let p = rnd(1010, 1020);
  for (let i = 0; i < 24; i++) {
    p = p + rnd(-1, 1);
    vals.push(Math.round(Math.min(1060, Math.max(980, p))));
  }
  return vals;
}

/** Generate a "busy hour" set of values for the multi-line chart. */

function _genBusyHourVals(base: number, spread: number, count: number): number[] {
  return Array.from({ length: count }, () => Math.round(rnd(base - spread, base + spread) * 10) / 10);
}

/** Get today's date offset (-6 to today). */
function getDayLabel(offset: number): { date: string; label: string } {
  const d = new Date();
  d.setDate(d.getDate() - offset);
  const dayIdx = (d.getDay() + 6) % 7; // Mon=0
  return {
    date: d.toISOString().split('T')[0],
    label: DAYS[dayIdx],
  };
}

/** Generate N days of mock data ending at today. */
export function generateWeekData(count: number = 4): DayData[] {
  const data: DayData[] = [];
  for (let offset = count - 1; offset >= 0; offset--) {
    const { date, label } = getDayLabel(offset);
    const sqm = genSqm();
    const temp = genTemp();
    const humidity = genHumidity();
    const pressure = genPressure();

    // For multi-line chart: generate ~90-minute dense data (e.g., 8:00-9:30 = 91 points)
    const busyCount = 91;
    const sqmTimes: string[] = Array.from({ length: 24 }, (_, i) =>
      `${String(i).padStart(2, '0')}:00`);
    const chartTimes: string[] = Array.from({ length: busyCount }, (_, i) => {
      const totalMins = 8 * 60 + Math.round((i / (busyCount - 1)) * 90);
      const h = Math.floor(totalMins / 60);
      const m = totalMins % 60;
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    });

    data.push({
      date,
      label,
      sqm,
      sqmTimes,
      temp,
      humidity,
      pressure,
      chartTimes,
    });
  }
  return data;
}

/** Get current SQM value (real-time). */
export function getCurrentSqm(): number {
  return Math.round(rnd(19.5, 21.5) * 100) / 100;
}

/** Get current temperature. */
export function getCurrentTemp(): number {
  return Math.round(rnd(22, 28) * 10) / 10;
}

/** Get current humidity. */
export function getCurrentHumidity(): number {
  return Math.round(rnd(55, 70));
}

/** Get current pressure. */
export function getCurrentPressure(): number {
  return Math.round(rnd(1010, 1025));
}
