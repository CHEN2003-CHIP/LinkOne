import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

export function SloshingWater({ progress, achieved = false, compact = false }: { progress: number; achieved?: boolean; compact?: boolean }) {
  const sway = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const animation = Animated.loop(Animated.sequence([
      Animated.timing(sway, { toValue: 1, duration: 1200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.delay(280),
      Animated.timing(sway, { toValue: -1, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(sway, { toValue: 0, duration: 1000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    animation.start();
    return () => animation.stop();
  }, [sway]);
  const safe = Math.max(5, Math.min(100, Math.round(progress * 100)));
  return (
    <View style={[styles.scene, compact && { transform: [{ scale: 0.72 }] }]}>
      <View style={styles.shadow} />
      <View style={styles.sun}><View style={styles.sunEyes}><View style={styles.eye} /><View style={styles.eye} /></View></View>
      <View style={styles.pinkDot}><View style={styles.pinkEye} /><View style={styles.pinkEye} /></View>
      <View style={styles.glass}>
        <View style={styles.highlight} />
        <Animated.View style={[styles.water, { height: `${safe}%`, backgroundColor: achieved ? '#37DACB' : '#35D1D0', transform: [{ translateX: sway.interpolate({ inputRange: [-1, 1], outputRange: [-11, 11] }) }, { rotate: sway.interpolate({ inputRange: [-1, 1], outputRange: ['-5deg', '5deg'] }) }] }]}>
          <View style={styles.foam} />
          <View style={[styles.bubble, { left: 24, bottom: 42, width: 10, height: 10 }]} />
          <View style={[styles.bubble, { right: 20, bottom: 70, width: 6, height: 6 }]} />
          <View style={[styles.bubble, { left: 52, bottom: 92, width: 5, height: 5 }]} />
        </Animated.View>
      </View>
      <View style={styles.straw} />
      <View style={styles.coin}><View style={styles.coinInner} /></View>
    </View>
  );
}

const styles = StyleSheet.create({
  scene: { width: 172, height: 222, alignItems: 'center', justifyContent: 'center' },
  shadow: { position: 'absolute', bottom: 12, width: 104, height: 16, borderRadius: 20, backgroundColor: 'rgba(62,52,118,0.17)' },
  glass: { position: 'absolute', left: 28, top: 23, width: 116, height: 166, borderRadius: 27, borderWidth: 4, borderColor: '#17171C', backgroundColor: 'rgba(255,255,255,0.3)', overflow: 'hidden', justifyContent: 'flex-end' },
  water: { position: 'absolute', left: -18, right: -18, bottom: -3, borderTopLeftRadius: 55, borderTopRightRadius: 45 },
  foam: { position: 'absolute', left: 3, right: 8, top: 2, height: 4, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.58)' },
  bubble: { position: 'absolute', borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.55)' },
  highlight: { position: 'absolute', left: 12, top: 24, width: 5, height: 48, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.7)', transform: [{ rotate: '4deg' }], zIndex: 4 },
  straw: { position: 'absolute', left: 20, top: 45, width: 6, height: 54, borderRadius: 4, backgroundColor: '#17171C', transform: [{ rotate: '23deg' }] },
  sun: { position: 'absolute', right: 7, top: 22, width: 35, height: 35, borderRadius: 18, backgroundColor: '#FFD65C', alignItems: 'center', justifyContent: 'center' },
  sunEyes: { flexDirection: 'row', gap: 5, transform: [{ rotate: '-16deg' }] },
  eye: { width: 5, height: 10, borderRadius: 3, backgroundColor: '#17171C' },
  pinkDot: { position: 'absolute', left: 19, top: 81, width: 29, height: 27, borderRadius: 10, backgroundColor: '#FF62A5', alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-10deg' }] },
  pinkEye: { position: 'absolute', width: 4, height: 8, borderRadius: 2, backgroundColor: '#FFF6DF', transform: [{ rotate: '-18deg' }] },
  coin: { position: 'absolute', left: 18, bottom: 30, width: 24, height: 24, borderRadius: 12, backgroundColor: '#FFD65C', alignItems: 'center', justifyContent: 'center' },
  coinInner: { width: 8, height: 8, borderRadius: 4, borderWidth: 2, borderColor: '#C78312' },
});
