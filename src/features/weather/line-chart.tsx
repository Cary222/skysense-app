import type { Point } from './types';
import { useCallback, useMemo, useRef, useState } from 'react';
import { Dimensions, PanResponder, StyleSheet, View } from 'react-native';

import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient,
  Path,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { useUniwind } from 'uniwind';
import { buildAreaPath, buildGridLines, buildPoints, buildSmoothPath, nearestPoint } from './chart-utils';

type YAxisConfig = {
  min: number;
  max: number;
  step: number;
  unit: string;
};

type LineChartProps = {
  values: number[];
  color: string;
  fillColor?: string;
  gradientId?: string;
  xLabels?: string[];
  yAxis?: YAxisConfig;
  gridCount?: number;
  height?: number;
  yPadding?: number;
  showDots?: boolean;
  showArea?: boolean;
  onTipChange?: (value: number | null, index: number | null) => void;
  formatValue?: (v: number) => string;
};

const W = Dimensions.get('window').width;

/* eslint-disable max-lines-per-function */
export function LineChart({
  values,
  color,
  fillColor,
  gradientId = 'areaGrad',
  xLabels = [],
  yAxis,
  gridCount = 5,
  height = 200,
  yPadding = 8,
  showDots = false,
  showArea = true,
  onTipChange,
  formatValue,
}: LineChartProps) {
  const [tip, setTip] = useState<Point | null>(null);
  const [layout, setLayout] = useState({ w: W - 40, h: height });
  const containerRef = useRef<View>(null);
  const { theme } = useUniwind();
  const isDark = theme === 'dark';

  const innerW = layout.w - 16;
  const innerH = layout.h - 16;
  const bottom = layout.h - 8;
  const padTop = yPadding;

  const minVal = yAxis?.min ?? Math.min(...values);
  const maxVal = yAxis?.max ?? Math.max(...values);

  const pts = useMemo(
    () =>
      buildPoints({ innerW, innerH, bottom, padTop, values, min: minVal, max: maxVal }),
    // eslint-disable-next-line react-compiler/react-compiler
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [values, innerW, innerH, bottom, minVal, maxVal],
  );

  const linePath = useMemo(() => buildSmoothPath(pts), [pts]);
  const areaPath = useMemo(
    () => (showArea ? buildAreaPath(pts, bottom) : ''),
    [pts, bottom, showArea],
  );

  const gridY = useMemo(
    () => buildGridLines(innerH, padTop, gridCount),

    [innerH, padTop, gridCount],
  );

  const yLabels = useMemo(() => {
    const step = (maxVal - minVal) / (gridCount - 1);
    return gridY.map((_, i) => {
      const v = maxVal - i * step;
      return Number.isInteger(v) ? String(v) : v.toFixed(1);
    });
  }, [gridY, maxVal, minVal, gridCount]);

  const xLabelIndices = useMemo(() => {
    if (xLabels.length === 0)
      return [];
    const count = Math.min(5, xLabels.length);
    return Array.from({ length: count }, (_, i) =>
      Math.round((i / (count - 1)) * (xLabels.length - 1)));
  }, [xLabels]);

  const handleTip = useCallback(
    (px: number) => {
      const pt = nearestPoint(pts, px);
      setTip(pt);
      if (pt && onTipChange) {
        const idx = pts.indexOf(pt);
        onTipChange(values[idx] ?? null, idx);
      }
    },
    [pts, values, onTipChange],
  );

  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: e => handleTip(e.nativeEvent.locationX),
        onPanResponderMove: e => handleTip(e.nativeEvent.locationX),
        onPanResponderRelease: () => {
          setTip(null);
          onTipChange?.(null, null);
        },
        onPanResponderTerminate: () => {
          setTip(null);
          onTipChange?.(null, null);
        },
      }),
    [handleTip, onTipChange],
  );

  if (values.length < 2) {
    return (
      <View style={[styles.noData, { height }]}>
        <SvgText fill="#666" fontSize={14} textAnchor="middle" x="50%" y="50%">
          No data
        </SvgText>
      </View>
    );
  }

  return (
    <View
      ref={containerRef}
      style={[styles.container, { height }]}
      onLayout={() => {
        // eslint-disable-next-line max-params
        containerRef.current?.measure((_x, _y, w, h) => {
          if (w > 0 && h > 0)
            setLayout({ w, h });
        });
      }}
    >
      <View {...pan.panHandlers} style={styles.chartArea}>
        <Svg width={layout.w} height={layout.h}>
          <Defs>
            <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor={fillColor ?? color} stopOpacity={0.4} />
              <Stop offset="100%" stopColor={fillColor ?? color} stopOpacity={0.02} />
            </LinearGradient>
          </Defs>

          {gridY.map((y, i) => (
            <Line
              key={i}
              x1={8}
              y1={y}
              x2={innerW + 8}
              y2={y}
              stroke={isDark ? '#333' : '#ddd'}
              strokeWidth={1}
            />
          ))}

          {showArea && areaPath && (
            <Path d={areaPath} fill={`url(#${gradientId})`} transform="translate(8,0)" />
          )}

          <Path
            d={linePath}
            stroke={color}
            strokeWidth={2.5}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            transform="translate(8,0)"
          />

          {showDots
            && pts.map((p, i) => (
              <Circle
                key={i}
                cx={p.x + 8}
                cy={p.y}
                r={tip === p ? 5 : 3}
                fill={color}
                opacity={tip === p ? 1 : 0.6}
              />
            ))}

          {yLabels.map((label, i) => (
            <SvgText
              key={i}
              x={4}
              y={gridY[i] + 4}
              fill={isDark ? '#666' : '#999'}
              fontSize={10}
              textAnchor="start"
            >
              {label}
            </SvgText>
          ))}

          {xLabelIndices.map(idx => (
            <SvgText
              key={idx}
              x={8 + (idx / (values.length - 1)) * innerW}
              y={bottom + 14}
              fill={isDark ? '#666' : '#999'}
              fontSize={10}
              textAnchor="middle"
            >
              {xLabels[idx] ?? ''}
            </SvgText>
          ))}

          {tip && (
            <>
              <Line
                x1={tip.x + 8}
                y1={padTop}
                x2={tip.x + 8}
                y2={bottom}
                stroke={color}
                strokeWidth={1}
                strokeDasharray="4,3"
                opacity={0.6}
              />
              <Circle
                cx={tip.x + 8}
                cy={tip.y}
                r={5}
                fill={color}
                stroke={isDark ? '#fff' : '#000'}
                strokeWidth={1.5}
              />
            </>
          )}
        </Svg>
      </View>

      {tip && formatValue && (
        <View style={[styles.tipBadge, { backgroundColor: color }]}>
          <SvgText fill="#fff" fontSize={12} fontWeight="bold" textAnchor="middle">
            {formatValue(values[pts.indexOf(tip)] ?? 0)}
          </SvgText>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%' },
  chartArea: { flex: 1 },
  noData: { justifyContent: 'center', alignItems: 'center' },
  tipBadge: {
    position: 'absolute',
    top: 4,
    alignSelf: 'center',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
});
