import React, { useEffect, useMemo, useRef } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Accelerometer } from 'expo-sensors';
import { Canvas, Circle, Group, LinearGradient, Path, Skia, vec } from '@shopify/react-native-skia';
import { cancelAnimation, Easing, useDerivedValue, useFrameCallback, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';

const W = 172;
const H = 222;
const GX = 28;
const GY = 23;
const GW = 116;
const GH = 166;
const FLOOR = GY + GH;
const TAU = Math.PI * 2;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function SloshingWater({ progress, achieved = false, compact = false }: { progress: number; achieved?: boolean; compact?: boolean }) {
  const safeProgress = clamp(progress, 0, 1);
  const level = useSharedValue(Math.max(0.055, safeProgress));
  const tilt = useSharedValue(0);
  const slosh = useSharedValue(0.12);
  const phase = useSharedValue(0);
  const lastX = useRef(0);
  const subscription = useRef<ReturnType<typeof Accelerometer.addListener> | null>(null);
  const lastSensorAt = useRef(0);
  const glass = useMemo(() => {
    const builder = Skia.PathBuilder.Make();
    builder.addRRect(Skia.RRectXY(Skia.XYWHRect(GX, GY, GW, GH), 27, 27));
    return builder.detach();
  }, []);

  useEffect(() => {
    level.value = withTiming(Math.max(0.055, safeProgress), { duration: 720, easing: Easing.out(Easing.cubic) });
  }, [level, safeProgress]);

  useFrameCallback((frame) => {
    'worklet';
    const speed = 0.052 + slosh.value * 0.034;
    phase.value = (phase.value + speed * Math.min(1.8, Math.max(0.4, frame.timeSincePreviousFrame ? frame.timeSincePreviousFrame / 16.67 : 1))) % TAU;
    if (slosh.value > 0.105) slosh.value = Math.max(0.105, slosh.value * 0.985);
  }, true);

  useEffect(() => {
    lastSensorAt.current = Date.now();
    let disposed = false;
    let interval: ReturnType<typeof setInterval> | null = null;
    const demo = () => {
      if (disposed || Platform.OS !== 'android' && Platform.OS !== 'ios') return;
      tilt.value = withRepeat(withSequence(withTiming(0.48, { duration: 1500, easing: Easing.inOut(Easing.sin) }), withTiming(-0.42, { duration: 1800, easing: Easing.inOut(Easing.sin) }), withTiming(0, { duration: 1400, easing: Easing.inOut(Easing.sin) })), -1, false);
      slosh.value = 0.24;
    };
    Accelerometer.isAvailableAsync().then((available) => {
      if (disposed) return;
      if (!available) { demo(); return; }
      Accelerometer.setUpdateInterval(32);
      subscription.current = Accelerometer.addListener(({ x }) => {
        const next = clamp(x * 1.55, -1, 1);
        const delta = Math.abs(next - lastX.current);
        lastX.current = next;
        lastSensorAt.current = Date.now();
        tilt.value = withSpring(next, { damping: 7.5, stiffness: 105, mass: 0.55 });
        slosh.value = withSpring(clamp(Math.abs(next) * 0.48 + delta * 1.25, 0.1, 1), { damping: 4.2, stiffness: 155, mass: 0.48 });
      });
      interval = setInterval(() => {
        if (Date.now() - lastSensorAt.current > 420) {
          slosh.value = withSpring(0.12, { damping: 5, stiffness: 80 });
        }
      }, 200);
    }).catch(demo);
    return () => {
      disposed = true;
      subscription.current?.remove();
      if (interval) clearInterval(interval);
      cancelAnimation(tilt);
    };
  }, [slosh, tilt]);


  const waterPath = useDerivedValue(() => {
    const base = FLOOR - 7 - level.value * (GH - 20);
    const slope = -tilt.value * 24;
    const amp = 3.4 + slosh.value * 8.5;
    const p = phase.value;
    const y0 = base + slope * -1 + Math.sin(p) * amp;
    const y1 = base + slope * -0.5 + Math.sin(p + 1.15) * amp * 0.86;
    const y2 = base + Math.sin(p + 2.05) * amp * 0.72;
    const y3 = base + slope * 0.5 + Math.sin(p + 3.05) * amp * 0.88;
    const y4 = base + slope + Math.sin(p + 4.1) * amp;
    return `M 0 ${y0} C 14 ${y0} 29 ${y1} 43 ${y1} C 57 ${y1} 72 ${y2} 86 ${y2} C 100 ${y2} 115 ${y3} 129 ${y3} C 143 ${y3} 158 ${y4} ${W} ${y4} L ${W} ${H} L 0 ${H} Z`;
  });
  const foamPath = useDerivedValue(() => {
    const base = FLOOR - 7 - level.value * (GH - 20);
    const slope = -tilt.value * 24;
    const amp = 3.4 + slosh.value * 8.5;
    const p = phase.value;
    return `M 0 ${base - slope + Math.sin(p) * amp} C 14 ${base - slope + Math.sin(p) * amp} 29 ${base - slope * 0.5 + Math.sin(p + 1.15) * amp * 0.86} 43 ${base - slope * 0.5 + Math.sin(p + 1.15) * amp * 0.86} C 57 ${base - slope * 0.5 + Math.sin(p + 1.15) * amp * 0.86} 72 ${base + Math.sin(p + 2.05) * amp * 0.72} 86 ${base + Math.sin(p + 2.05) * amp * 0.72} C 100 ${base + Math.sin(p + 2.05) * amp * 0.72} 115 ${base + slope * 0.5 + Math.sin(p + 3.05) * amp * 0.88} 129 ${base + slope * 0.5 + Math.sin(p + 3.05) * amp * 0.88} C 143 ${base + slope * 0.5 + Math.sin(p + 3.05) * amp * 0.88} 158 ${base + slope + Math.sin(p + 4.1) * amp} 172 ${base + slope + Math.sin(p + 4.1) * amp}`;
  });
  const bubbleX = useDerivedValue(() => 62 + Math.sin(phase.value * 0.62) * 15);
  const bubbleY = useDerivedValue(() => 122 + Math.cos(phase.value * 0.75) * 17 - safeProgress * 24);
  const bubbleX2 = useDerivedValue(() => 105 + Math.cos(phase.value * 0.52) * 12);
  const bubbleY2 = useDerivedValue(() => 94 + Math.sin(phase.value * 0.8) * 15 - safeProgress * 18);

  return (
    <View style={[styles.wrap, compact && { transform: [{ scale: 0.72 }] }]}>
      <View style={styles.shadow} />
      <Canvas style={{ width: W, height: H }}>
        <Path path={glass} style="fill" color="rgba(255,255,255,0.30)" />
        <Group clip={glass}>
          <Path path={waterPath} style="fill">
            <LinearGradient start={vec(32, 60)} end={vec(142, FLOOR)} colors={[achieved ? '#37DACB' : '#49DFD4', '#0DA9C3']} />
          </Path>
          <Path path={foamPath} style="stroke" strokeWidth={3} strokeCap="round" color="rgba(255,255,255,0.58)" />
          <Circle cx={bubbleX} cy={bubbleY} r={4.2} color="rgba(255,255,255,0.58)" />
          <Circle cx={bubbleX2} cy={bubbleY2} r={2.8} color="rgba(255,255,255,0.48)" />
          <Circle cx={94} cy={148} r={2.1} color="rgba(255,255,255,0.36)" />
        </Group>
        <Path path={glass} style="stroke" strokeWidth={4} color="#17171C" />
        <Path path="M 43 52 L 48 99" style="stroke" strokeWidth={5} strokeCap="round" color="rgba(255,255,255,0.72)" />
        <Path path="M 17 25 L 28 48 L 28 82" style="stroke" strokeWidth={6} strokeCap="round" color="#17171C" />
        <Circle cx={132} cy={41} r={12} color={achieved ? '#FFD65C' : '#FF8FBA'} />
        <Circle cx={33} cy={177} r={8} color="#FFD65C" opacity={0.92} />
      </Canvas>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: W, height: H, alignItems: 'center', justifyContent: 'center' },
  shadow: { position: 'absolute', bottom: 4, width: 107, height: 17, borderRadius: 20, backgroundColor: 'rgba(62,52,118,0.17)' },
});



