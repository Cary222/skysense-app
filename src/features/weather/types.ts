export type Point = {
  x: number;
  y: number;
};

export type DayData = {
  date: string;
  label: string; // "Mon", "Tue", etc.
  sqm: number[]; // 24 values, one per hour (0-23)
  sqmTimes: string[]; // "00:00", "01:00", ... "23:00"
  temp: number[];
  humidity: number[];
  pressure: number[];
  chartTimes: string[]; // time labels for multi-line charts
};

export type MetricConfig = {
  label: string;
  color: string;
  unit: string;
};
