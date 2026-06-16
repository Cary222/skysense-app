import type { TxKeyPath } from '@/lib/i18n';
import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { useUniwind } from 'uniwind';
import { Text } from '@/components/ui/text';
import { translate } from '@/lib/i18n';
import { DaySelector } from './components/day-selector';
import { LineChart } from './line-chart';
import { generateWeekData } from './mock-data';
import { MultiLineChart } from './multi-line-chart';

const COLORS = {
  sqm: '#FF8F1C',
  temp: '#FFEA00',
  humidity: '#2DA8FF',
  pressure: '#AD7EFF',
};

const SQM_MIN = 17.0;
const SQM_MAX = 22.0;

function ChartCard({
  tx,
  children,
  isDark,
}: {
  tx: TxKeyPath;
  children: React.ReactNode;
  isDark: boolean;
}) {
  const cardBg = isDark ? 'bg-[#1A1A1A]' : 'bg-neutral-100';

  return (
    <View className={`mx-5 mb-4 overflow-hidden rounded-[15px] ${cardBg}`}>
      <View className="px-4 pt-3 pb-2">
        <Text className={`text-[13px] font-semibold ${isDark ? 'text-[#888888]' : 'text-neutral-500'}`} tx={tx} />
      </View>
      {children}
    </View>
  );
}

function LegendDot({ color }: { color: string }) {
  return (
    <View className="size-2 rounded-full" style={{ backgroundColor: color }} />
  );
}

function LegendItem({ color, label, isDark }: { color: string; label: string; isDark: boolean }) {
  return (
    <View className="flex-row items-center gap-1">
      <LegendDot color={color} />
      <Text className={`text-[11px] ${isDark ? 'text-[#888888]' : 'text-neutral-500'}`}>{label}</Text>
    </View>
  );
}

function SqmLegend({ isDark }: { isDark: boolean }) {
  return (
    <View className="absolute top-3 right-4 flex-row items-center gap-1.5">
      <LegendItem color={COLORS.sqm} label={translate('weather.sqm')} isDark={isDark} />
    </View>
  );
}

function TrippleLegend({ isDark }: { isDark: boolean }) {
  return (
    <View className="absolute top-3 right-4 flex-row gap-3">
      <LegendItem color={COLORS.temp} label={translate('weather.temperature')} isDark={isDark} />
      <LegendItem color={COLORS.humidity} label={translate('weather.humidity')} isDark={isDark} />
      <LegendItem color={COLORS.pressure} label={translate('weather.pressure')} isDark={isDark} />
    </View>
  );
}

function AllMetricsLegend({ isDark }: { isDark: boolean }) {
  return (
    <View className="absolute top-3 right-4 flex-row flex-wrap gap-2">
      <LegendItem color={COLORS.sqm} label={translate('weather.sqm')} isDark={isDark} />
      <LegendItem color={COLORS.temp} label={translate('weather.temperature')} isDark={isDark} />
      <LegendItem color={COLORS.humidity} label={translate('weather.humidity')} isDark={isDark} />
      <LegendItem color={COLORS.pressure} label={translate('weather.pressure')} isDark={isDark} />
    </View>
  );
}

/* eslint-disable max-lines-per-function */
export function WeatherScreen() {
  const weekData = useMemo(() => generateWeekData(4), []);
  const [selectedDay, setSelectedDay] = useState(weekData.length - 1);
  const { theme } = useUniwind();
  const isDark = theme === 'dark';

  const day = weekData[selectedDay];
  const days = weekData.map(d => d.label);

  const sqmXLabels = day.sqmTimes;
  const trippleXLabels = day.chartTimes;

  const sqmResampled = useMemo(() => {
    const target = day.temp.length;
    const ratio = (day.sqm.length - 1) / (target - 1);
    return Array.from({ length: target }, (_, i) => {
      const idx = Math.round(i * ratio);
      return day.sqm[Math.min(idx, day.sqm.length - 1)];
    });
  }, [day]);

  return (
    <View className={`flex-1 ${isDark ? 'bg-black' : 'bg-white'}`}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <DaySelector
          days={days}
          selectedIndex={selectedDay}
          onSelect={setSelectedDay}
        />

        {/* Chart 1: SQM All-day Trend */}
        <ChartCard tx="weather.chart_sqm" isDark={isDark}>
          <SqmLegend isDark={isDark} />
          <LineChart
            values={day.sqm}
            color={COLORS.sqm}
            fillColor={COLORS.sqm}
            xLabels={sqmXLabels}
            yAxis={{ min: SQM_MIN, max: SQM_MAX, step: 1, unit: translate('weather.unit_sqm') }}
            gridCount={5}
            height={180}
            yPadding={10}
            showDots={false}
            showArea={true}
            formatValue={v => `${v}`}
          />
        </ChartCard>

        {/* Chart 2: Temperature / Humidity / Pressure */}
        <ChartCard tx="weather.chart_tripple" isDark={isDark}>
          <TrippleLegend isDark={isDark} />
          <MultiLineChart
            metrics={[
              {
                label: translate('weather.temperature'),
                values: day.temp,
                color: COLORS.temp,
                yMin: 10,
                yMax: 38,
              },
              {
                label: translate('weather.humidity'),
                values: day.humidity,
                color: COLORS.humidity,
                yMin: 10,
                yMax: 95,
              },
              {
                label: translate('weather.pressure'),
                values: day.pressure,
                color: COLORS.pressure,
                yMin: 975,
                yMax: 1065,
              },
            ]}
            xLabels={trippleXLabels}
            height={200}
            gridCount={5}
            showDots={false}
          />
        </ChartCard>

        {/* Chart 3: All metrics combined */}
        <ChartCard tx="weather.all_metrics" isDark={isDark}>
          <AllMetricsLegend isDark={isDark} />
          <MultiLineChart
            metrics={[
              {
                label: translate('weather.sqm'),
                values: sqmResampled,
                color: COLORS.sqm,
                fillColor: COLORS.sqm,
                yMin: SQM_MIN,
                yMax: SQM_MAX,
              },
              {
                label: translate('weather.temperature'),
                values: day.temp,
                color: COLORS.temp,
                yMin: 10,
                yMax: 38,
              },
              {
                label: translate('weather.humidity'),
                values: day.humidity,
                color: COLORS.humidity,
                yMin: 10,
                yMax: 95,
              },
              {
                label: translate('weather.pressure'),
                values: day.pressure,
                color: COLORS.pressure,
                yMin: 975,
                yMax: 1065,
              },
            ]}
            xLabels={trippleXLabels}
            height={220}
            gridCount={5}
            showDots={false}
            areaIndex={0}
          />
        </ChartCard>
      </ScrollView>
    </View>
  );
}
