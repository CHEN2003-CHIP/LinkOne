import React, { useMemo } from 'react';
import { GestureResponderEvent, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Line, Path, Stop } from 'react-native-svg';
import { colors, fonts } from '@/theme';

interface TrendPoint { x: number; y: number }

function smoothPath(points: TrendPoint[]) {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let path = `M ${points[0].x} ${points[0].y}`;
  for (let index = 0; index < points.length - 1; index += 1) {
    const p0 = points[Math.max(0, index - 1)];
    const p1 = points[index];
    const p2 = points[index + 1];
    const p3 = points[Math.min(points.length - 1, index + 2)];
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    path += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`;
  }
  return path;
}

export function TrendChart({ values, selectedIndex, onSelect }: { values: number[]; selectedIndex: number | null; onSelect: (index: number) => void }) {
  const { width: windowWidth } = useWindowDimensions();
  const width = Math.max(250, Math.min(windowWidth, 520) - 72);
  const height = 178;
  const pad = { left: 8, right: 8, top: 18, bottom: 14 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const max = Math.max(...values, 1) * 1.12;

  const points = useMemo<TrendPoint[]>(() => values.map((value, index) => ({
    x: pad.left + (values.length <= 1 ? 0 : (index / (values.length - 1)) * plotW),
    y: pad.top + plotH - (value / max) * plotH,
  })), [max, pad.left, pad.right, pad.top, plotH, plotW, values]);
  const line = useMemo(() => smoothPath(points), [points]);
  const area = `${line} L ${points[points.length - 1]?.x ?? pad.left} ${pad.top + plotH} L ${points[0]?.x ?? pad.left} ${pad.top + plotH} Z`;
  const selected = selectedIndex !== null ? points[selectedIndex] : null;

  const handleTouch = (event: GestureResponderEvent) => {
    const x = Math.max(0, Math.min(plotW, event.nativeEvent.locationX - pad.left));
    const index = Math.round((x / plotW) * (values.length - 1));
    onSelect(Math.max(0, Math.min(values.length - 1, index)));
  };

  const labelDays = Array.from(new Set([1, Math.min(8, values.length), Math.min(15, values.length), Math.min(22, values.length), values.length]));

  return (
    <View style={{ width, height: height + 22 }}>
      <Svg width={width} height={height} pointerEvents="none">
        <Defs>
          <LinearGradient id="trendArea" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.peach} stopOpacity={0.34} />
            <Stop offset="1" stopColor={colors.peach} stopOpacity={0.015} />
          </LinearGradient>
        </Defs>
        {[0, 0.5, 1].map((fraction) => <Line key={fraction} x1={pad.left} y1={pad.top + plotH * fraction} x2={width - pad.right} y2={pad.top + plotH * fraction} stroke={colors.line} strokeWidth={1} strokeDasharray={fraction === 1 ? undefined : '4 6'} />)}
        <Path d={area} fill="url(#trendArea)" />
        <Path d={line} fill="none" stroke={colors.peach} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" />
        {selected ? <G><Line x1={selected.x} y1={pad.top} x2={selected.x} y2={pad.top + plotH} stroke={colors.peach} strokeOpacity={0.32} strokeWidth={1.4} strokeDasharray="3 4" /><Circle cx={selected.x} cy={selected.y} r={10} fill={colors.peach} opacity={0.18} /><Circle cx={selected.x} cy={selected.y} r={5.3} fill={colors.white} stroke={colors.peach} strokeWidth={3} /></G> : null}
      </Svg>
      <View pointerEvents="none" style={[styles.labels, { width, paddingLeft: pad.left, paddingRight: pad.right }]}>
        {labelDays.map((day) => <Text key={day} style={[styles.label, { left: Math.max(0, Math.min(width - 36, pad.left + ((day - 1) / Math.max(1, values.length - 1)) * plotW - 16)) }]}>{day}日</Text>)}
      </View>
      <View style={styles.touchLayer} onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true} onResponderGrant={handleTouch} onResponderMove={handleTouch} />
    </View>
  );
}

export function DonutChart({ data, total }: { data: { value: number; color: string }[]; total: number }) {
  const size = 142;
  const stroke = 18;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const sum = data.reduce((accumulator, item) => accumulator + item.value, 0) || 1;
  const segments = data.map((item, index) => {
    const length = (item.value / sum) * circumference;
    const before = data.slice(0, index).reduce((accumulator, entry) => accumulator + (entry.value / sum) * circumference, 0);
    return { ...item, dash: `${Math.max(0, length - 2.5)} ${circumference - Math.max(0, length - 2.5)}`, offset: before };
  });
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}>
        <G rotation={-90} origin={`${size / 2}, ${size / 2}`}>
          <Circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={colors.bgDeep} strokeWidth={stroke} />
          {segments.map((item, index) => (
            <Circle key={index} cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={item.color} strokeWidth={stroke} strokeDasharray={item.dash} strokeDashoffset={-item.offset} strokeLinecap="round" />
          ))}
        </G>
      </Svg>
      <Text style={styles.donutLabel}>总支出</Text>
      <Text style={styles.donutValue} numberOfLines={1} adjustsFontSizeToFit>{total > 0 ? `¥${Math.round(total / 100).toLocaleString('zh-CN')}` : '¥0'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  labels: { position: 'absolute', left: 0, bottom: 0, height: 20 },
  label: { position: 'absolute', top: 1, width: 34, textAlign: 'center', fontFamily: fonts.medium, fontSize: 10.5, color: colors.muted },
  touchLayer: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 },
  donutLabel: { fontFamily: fonts.medium, fontSize: 11, color: colors.muted, marginTop: 1 },
  donutValue: { fontFamily: fonts.heavy, fontWeight: '800', fontSize: 21, color: colors.ink, maxWidth: 92, letterSpacing: -0.5 },
});



