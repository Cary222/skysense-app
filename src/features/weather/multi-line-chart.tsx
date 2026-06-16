import { useCallback, useMemo, useState } from 'react';
import { Dimensions, PanResponder, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop, Text as SvgText } from 'react-native-svg';

import { useUniwind } from 'uniwind';
import { buildAreaPath, buildSmoothPath } from './chart-utils';

type Metric = {
  values: number[];
  color: string;
  label: string;
  yMin: number;
  yMax: number;
  fillColor?: string;
};

type MultiLineChartProps = {
  metrics: Metric[];
  xLabels?: string[];
  height?: number;
  gridCount?: number;
  showDots?: boolean;
  /** Index of the metric to show area fill under. -1 = none. */
  areaIndex?: number;
  onTipChange?: (metricValues: (number | null)[], index: number | null) => void;
};

const W = Dimensions.get('window').width;
const MARGIN_LEFT = 36;
const MARGIN_RIGHT = 12;
const MARGIN_BOTTOM = 20;
const PAD_TOP = 8;

/* eslint-disable max-lines-per-function */
export function MultiLineChart({
  metrics,
  xLabels = [],
  height = 220,
  gridCount = 5,
  showDots = false,
  areaIndex = -1,
  onTipChange,
}: MultiLineChartProps) {
  const [tipX, setTipX] = useState<number | null>(null);
  const [containerW, setContainerW] = useState(W - 40);
  const { theme } = useUniwind();
  const isDark = theme === 'dark';

  const innerW = containerW - MARGIN_LEFT - MARGIN_RIGHT;
  const innerH = height - MARGIN_BOTTOM - PAD_TOP;
  const bottom = height - MARGIN_BOTTOM;
  const chartH = innerH;

  // Each metric has its own scale
  const metricScales = useMemo(() =>
    metrics.map(m => ({
      range: m.yMax - m.yMin || 1,
      toY: (v: number) =>
        bottom - ((v - m.yMin) / (m.yMax - m.yMin)) * chartH,
    })), [metrics, chartH, bottom]);

  const allPoints = useMemo(() =>
    metrics.map((m, mi) => {
      const { toY } = metricScales[mi];
      return m.values.map((v, i) => ({
        x: (i / (m.values.length - 1)) * innerW,
        y: toY(v),
      }));
    }), [metrics, metricScales, innerW]);

  const paths = useMemo(
    () => allPoints.map(pts => buildSmoothPath(pts)),
    [allPoints],
  );

  // Grid lines: evenly spaced
  const gridY = useMemo(() => {
    return Array.from({ length: gridCount }, (_, i) =>
      bottom - (i / (gridCount - 1)) * innerH);
  }, [gridCount, bottom, innerH]);

  const yLabels = useMemo(() => {
    const { yMin, yMax } = metrics[0];
    const step = (yMax - yMin) / (gridCount - 1);
    return gridY.map((_, i) => {
      const v = yMax - i * step;
      return Number.isInteger(v) ? String(v) : v.toFixed(1);
    });
  }, [metrics, gridCount, gridY]);

  // Area fill path (for the designated metric)
  const areaPath = useMemo(() => {
    if (areaIndex < 0 || areaIndex >= allPoints.length)
      return '';
    return buildAreaPath(allPoints[areaIndex], bottom);
  }, [allPoints, areaIndex, bottom]);

  const xLabelIndices = useMemo(() => {
    if (xLabels.length === 0)
      return [];
    const count = Math.min(6, xLabels.length);
    return Array.from({ length: count }, (_, i) =>
      Math.round((i / (count - 1)) * (xLabels.length - 1)));
  }, [xLabels]);

  // For touch: find closest X across all metrics
  const findTipX = useCallback(
    (px: number) => {
      const adjusted = px - MARGIN_LEFT;
      if (adjusted < 0 || adjusted > innerW)
        return null;
      return adjusted;
    },
    [innerW],
  );

  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (e) => {
          const tx = findTipX(e.nativeEvent.locationX);
          setTipX(tx);
          if (tx !== null && onTipChange) {
            const idx = Math.round((tx / innerW) * (metrics[0].values.length - 1));
            const vals = metrics.map(m => m.values[idx] ?? null);
            onTipChange(vals, idx);
          }
        },
        onPanResponderMove: (e) => {
          const tx = findTipX(e.nativeEvent.locationX);
          setTipX(tx);
          if (tx !== null && onTipChange) {
            const idx = Math.round((tx / innerW) * (metrics[0].values.length - 1));
            const vals = metrics.map(m => m.values[idx] ?? null);
            onTipChange(vals, idx);
          }
        },
        onPanResponderRelease: () => {
          setTipX(null);
          onTipChange?.(metrics.map(() => null), null);
        },
        onPanResponderTerminate: () => {
          setTipX(null);
          onTipChange?.(metrics.map(() => null), null);
        },
      }),
    [findTipX, innerW, metrics, onTipChange],
  );

  // Tooltip dots
  const tipDots = useMemo(() => {
    if (tipX === null)
      return [];
    const idx = Math.round((tipX / innerW) * (metrics[0].values.length - 1));
    return allPoints.map((pts, mi) => {
      const pt = pts[Math.min(idx, pts.length - 1)];
      return { x: pt.x + MARGIN_LEFT, y: pt.y, color: metrics[mi].color };
    });
  }, [tipX, allPoints, metrics, innerW]);

  return (
    <View
      style={[styles.container, { height }]}
      onLayout={(e) => {
        const w = e.nativeEvent.layout.width;
        if (w > 0)
          setContainerW(w);
      }}
    >
      <View {...pan.panHandlers}>
        <Svg width={containerW} height={height}>
          <Defs>
            {areaIndex >= 0 && areaIndex < metrics.length && (
              <LinearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor={metrics[areaIndex].fillColor ?? metrics[areaIndex].color} stopOpacity={0.35} />
                <Stop offset="100%" stopColor={metrics[areaIndex].fillColor ?? metrics[areaIndex].color} stopOpacity={0.02} />
              </LinearGradient>
            )}
          </Defs>

          {/* Grid lines */}
          {gridY.map((y, i) => (
            <Line
              key={i}
              x1={MARGIN_LEFT}
              y1={y}
              x2={containerW - MARGIN_RIGHT}
              y2={y}
              stroke={isDark ? '#333' : '#ddd'}
              strokeWidth={1}
            />
          ))}

          {/* Area fill */}
          {areaPath && (
            <Path d={areaPath} fill="url(#areaGrad)" transform={`translate(${MARGIN_LEFT}, 0)`} />
          )}

          {/* Lines */}
          {paths.map((path, mi) => (
            <Path
              key={mi}
              d={path}
              stroke={metrics[mi].color}
              strokeWidth={2.5}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              transform={`translate(${MARGIN_LEFT}, 0)`}
            />
          ))}

          {/* Dots */}
          {showDots
            && allPoints.map((pts, mi) =>
              pts.map((p, i) => (
                <Circle
                  key={i}
                  cx={p.x + MARGIN_LEFT}
                  cy={p.y}
                  r={3}
                  fill={metrics[mi].color}
                  opacity={0.7}
                />
              )),
            )}

          {/* Y-axis labels (left) */}
          {yLabels.map((label, i) => (
            <SvgText
              key={i}
              x={MARGIN_LEFT - 4}
              y={gridY[i] + 4}
              fill={isDark ? '#666' : '#999'}
              fontSize={10}
              textAnchor="end"
            >
              {label}
            </SvgText>
          ))}

          {/* X-axis labels */}
          {xLabelIndices.map(idx => (
            <SvgText
              key={idx}
              x={MARGIN_LEFT + (idx / (xLabels.length - 1)) * innerW}
              y={bottom + 14}
              fill={isDark ? '#666' : '#999'}
              fontSize={10}
              textAnchor="middle"
            >
              {xLabels[idx] ?? ''}
            </SvgText>
          ))}

          {/* Crosshair */}
          {tipX !== null
            && tipDots.map((dot, i) => (
              <Line
                key={i}
                x1={dot.x}
                y1={PAD_TOP}
                x2={dot.x}
                y2={bottom}
                stroke={dot.color}
                strokeWidth={1}
                strokeDasharray="4,3"
                opacity={0.5}
              />
            ))}

          {/* Tip dots */}
          {tipDots.map((dot, i) => (
            <Circle
              key={i}
              cx={dot.x}
              cy={dot.y}
              r={5}
              fill={dot.color}
              stroke={isDark ? '#fff' : '#000'}
              strokeWidth={1.5}
            />
          ))}
        </Svg>
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        {metrics.map((m, i) => (
          <View key={i} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: m.color }]} />
            <Text className={isDark ? 'text-[#aaa]' : 'text-neutral-500'}>{m.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingTop: 4,
    paddingHorizontal: 4,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
