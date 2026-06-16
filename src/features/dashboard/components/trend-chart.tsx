import { useMemo, useState } from 'react';
import { Dimensions, PanResponder, View } from 'react-native';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';

import { useUniwind } from 'uniwind';
import { Text } from '@/components/ui/text';
import { translate } from '@/lib/i18n';
import { useMeasurementStore } from '../hooks/use-measurement-store';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CHART_WIDTH = SCREEN_WIDTH - 40;
const CHART_HEIGHT = 160;
const LABEL_W = 38;
const LABEL_H = 24;
const PAD_TOP = 12;
const PAD_RIGHT = 8;
const DISPLAY = 20;
const TOOLTIP_W = 100;
const TOOLTIP_H = 40;

type Point = { x: number; y: number; value: number; ts: number };

function catmullRom(points: Point[]): string {
  if (points.length < 2) {
    return '';
  }
  const a = 0.5;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) * a;
    const cp1y = p1.y + (p2.y - p0.y) * a;
    const cp2x = p2.x - (p3.x - p1.x) * a;
    const cp2y = p2.y - (p3.y - p1.y) * a;
    if (i === 0) {
      d += ` Q ${cp1x} ${cp1y} ${(p1.x + p2.x) / 2} ${(p1.y + p2.y) / 2}`;
    }
    d += ` C ${cp1x} ${cp1y} ${cp2x} ${cp2y} ${p2.x} ${p2.y}`;
  }
  return d;
}

function areaFill(line: Point[], top: number, bottom: number): string {
  if (line.length < 2) {
    return '';
  }
  const curve = catmullRom(line);
  return `${curve} L ${line[line.length - 1].x} ${bottom} L ${line[0].x} ${bottom} Z`;
}

function coords(data: { sqm: number; timestamp: number }[], cfg: {
  pMin: number;
  pRange: number;
  tMin: number;
  tRange: number;
  iW: number;
  iH: number;
}): Point[] {
  const { pMin, pRange, tMin, tRange, iW, iH } = cfg;
  return data.map(d => ({
    x: LABEL_W + ((d.timestamp - tMin) / tRange) * iW,
    y: PAD_TOP + (1 - (d.sqm - pMin) / pRange) * iH,
    value: d.sqm,
    ts: d.timestamp,
  }));
}

function nearest(points: Point[], touchX: number): Point | null {
  if (points.length === 0) {
    return null;
  }
  let best = points[0];
  let bestDist = Math.abs(points[0].x - touchX);
  for (const p of points) {
    const d = Math.abs(p.x - touchX);
    if (d < bestDist) {
      bestDist = d;
      best = p;
    }
  }
  return best;
}

function fmtTime(ts: number): string {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function GridLines({ lines, isDark }: { lines: { y: number; v: string }[]; isDark: boolean }) {
  const strokeColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
  const fillColor = isDark ? '#6B6B6B' : '#999';

  return (
    <>
      {lines.map(l => (
        <Line
          key={l.v}
          x1={LABEL_W}
          y1={l.y}
          x2={CHART_WIDTH - PAD_RIGHT}
          y2={l.y}
          stroke={strokeColor}
          strokeWidth={1}
        />
      ))}
      {lines.map(l => (
        <SvgText
          key={l.v}
          x={LABEL_W - 4}
          y={l.y + 3}
          fontSize={9}
          fill={fillColor}
          textAnchor="end"
        >
          {l.v}
        </SvgText>
      ))}
    </>
  );
}

function XLabels({ labels, isDark }: { labels: { x: number; t: string; ts: number }[]; isDark: boolean }) {
  const fillColor = isDark ? '#6B6B6B' : '#999';

  return (
    <>
      {labels.map(l => (
        <SvgText
          key={l.ts}
          x={l.x}
          y={CHART_HEIGHT - 4}
          fontSize={9}
          fill={fillColor}
          textAnchor="middle"
        >
          {l.t}
        </SvgText>
      ))}
    </>
  );
}

function ChartCanvas({
  points,
  bottom,
  tip,
  grid,
  xLbls,
  isDark,
}: {
  points: Point[];
  bottom: number;
  tip: Point | null;
  grid: { y: number; v: string }[];
  xLbls: { x: number; t: string; ts: number }[];
  isDark: boolean;
}) {
  const curve = catmullRom(points);
  const fill = areaFill(points, PAD_TOP, bottom);
  const tooltipBg = isDark ? '#2A2A2A' : '#fff';

  return (
    <Svg width={CHART_WIDTH} height={CHART_HEIGHT}>
      <GridLines lines={grid} isDark={isDark} />
      <Path d={fill} fill="rgba(255,123,26,0.12)" />
      <Path d={curve} stroke="#FF7B1A" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {tip && (
        <>
          <Line x1={tip.x} y1={PAD_TOP} x2={tip.x} y2={bottom} stroke={isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)'} strokeWidth={1} strokeDasharray="3,3" />
          <Circle cx={tip.x} cy={tip.y} r={5} fill="#FF7B1A" stroke={tooltipBg} strokeWidth={2} />
        </>
      )}
      <XLabels labels={xLbls} isDark={isDark} />
    </Svg>
  );
}

function Tip({ p, isDark }: { p: Point; isDark: boolean }) {
  const rawX = p.x - TOOLTIP_W / 2;
  const x = Math.max(LABEL_W, Math.min(rawX, CHART_WIDTH - PAD_RIGHT - TOOLTIP_W));
  const top = p.y - TOOLTIP_H - 8 < PAD_TOP ? p.y + 14 : p.y - TOOLTIP_H - 8;

  return (
    <View
      style={{
        position: 'absolute',
        top,
        left: x,
        width: TOOLTIP_W,
        backgroundColor: isDark ? '#2A2A2A' : '#fff',
        borderRadius: 8,
        padding: 8,
        borderWidth: 1,
        borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
      }}
    >
      <Text className="text-[12px] font-semibold text-primary-500">
        {p.value.toFixed(2)}
        {' '}
        mag/arcsec
      </Text>
      <Text className={`mt-0.5 text-[10px] ${isDark ? 'text-charcoal-400' : 'text-neutral-500'}`}>{fmtTime(p.ts)}</Text>
    </View>
  );
}

export function TrendChart() {
  const { history } = useMeasurementStore();
  const { theme } = useUniwind();
  const isDark = theme === 'dark';

  const [tip, setTip] = useState<Point | null>(null);
  const visible = history.slice(-DISPLAY);

  const iW = CHART_WIDTH - LABEL_W - PAD_RIGHT;
  const iH = CHART_HEIGHT - PAD_TOP - LABEL_H;
  const bottom = PAD_TOP + iH;

  const cfg = useMemo(() => {
    if (visible.length === 0) {
      return { pMin: 0, pMax: 0, pRange: 1, tMin: 0, tMax: 1, tRange: 1, iW, iH };
    }
    const sqms = visible.map(m => m.sqm);
    const lo = Math.min(...sqms);
    const hi = Math.max(...sqms);
    const range = hi - lo || 0.5;
    const tMin = visible[0].timestamp;
    const tMax = visible[visible.length - 1].timestamp;
    return {
      pMin: lo - range * 0.1,
      pMax: hi + range * 0.1,
      pRange: range * 1.2,
      tMin,
      tMax,
      tRange: tMax - tMin || 1,
      iW,
      iH,
    };
  }, [visible, iW, iH]);

  const points = useMemo(() => coords(visible, cfg), [visible, cfg]);

  const grid = useMemo(() => {
    const lines: { y: number; v: string }[] = [];
    for (let i = 0; i <= 4; i++) {
      const ratio = i / 4;
      lines.push({ y: PAD_TOP + ratio * iH, v: (cfg.pMax - ratio * cfg.pRange).toFixed(2) });
    }
    return lines;
  }, [cfg.pMax, cfg.pRange, iH]);

  const xLbls = useMemo(() => {
    if (visible.length < 2) {
      return [];
    }
    const count = 5;
    const step = Math.max(1, Math.floor((visible.length - 1) / (count - 1)));
    const labels: { x: number; t: string; ts: number }[] = [];
    for (let i = 0; i < visible.length && labels.length < count; i += step) {
      const ts = visible[i].timestamp;
      labels.push({
        x: LABEL_W + ((ts - cfg.tMin) / cfg.tRange) * iW,
        t: fmtTime(ts),
        ts,
      });
    }
    return labels;
  }, [visible, cfg, iW]);

  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: e => setTip(nearest(points, e.nativeEvent.locationX)),
        onPanResponderMove: e => setTip(nearest(points, e.nativeEvent.locationX)),
        onPanResponderRelease: () => setTip(null),
        onPanResponderTerminate: () => setTip(null),
      }),
    [points],
  );

  const cardBg = isDark ? 'bg-[#1A1A1A]' : 'bg-neutral-100';
  const primaryText = isDark ? 'text-white' : 'text-black';
  const secondaryText = isDark ? 'text-charcoal-400' : 'text-neutral-500';

  if (visible.length < 2) {
    return (
      <View className={`mx-4 mt-3 overflow-hidden rounded-[15px] ${cardBg}`}>
        <View className="flex-row items-center justify-between px-5 pt-4 pb-2">
          <Text className={`text-[14px] ${primaryText}`}>{translate('dashboard.realtime_trend')}</Text>
          <Text className={`text-[14px] ${secondaryText}`}>{translate('dashboard.last_1h')}</Text>
        </View>
        <View className="h-[160px] items-center justify-center">
          <Text className={`text-[14px] ${secondaryText}`}>{translate('dashboard.no_data')}</Text>
        </View>
      </View>
    );
  }

  return (
    <View className={`mx-4 mt-3 overflow-hidden rounded-[15px] ${cardBg}`}>
      <View className="flex-row items-center justify-between px-5 pt-4 pb-2">
        <Text className={`text-[14px] ${primaryText}`}>{translate('dashboard.realtime_trend')}</Text>
        <Text className={`text-[14px] ${secondaryText}`}>{translate('dashboard.last_1h')}</Text>
      </View>
      <View className="px-1 pb-4">
        <View {...pan.panHandlers}>
          <ChartCanvas points={points} bottom={bottom} tip={tip} grid={grid} xLbls={xLbls} isDark={isDark} />
          {tip && <Tip p={tip} isDark={isDark} />}
        </View>
      </View>
    </View>
  );
}
