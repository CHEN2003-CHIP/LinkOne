import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

const COLORS = ['#FF7A2F', '#FF62A5', '#26CFC1', '#FFD65C', '#8D7BFF'];
const TARGETS = [[0, -104], [64, -88], [106, -45], [114, 18], [80, 77], [16, 106], [-52, 92], [-100, 49], [-108, -16], [-82, -68], [-34, -98], [30, -103]];

export function CelebrationBurst({ visible, onDone }: { visible: boolean; onDone?: () => void }) {
  const progress = useRef(new Animated.Value(0)).current;
  const pieces = useMemo(() => TARGETS.map((target, index) => ({ target, color: COLORS[index % COLORS.length], round: index % 3 === 1 })), []);
  useEffect(() => {
    if (!visible) return;
    progress.setValue(0);
    const animation = Animated.timing(progress, { toValue: 1, duration: 920, easing: Easing.out(Easing.cubic), useNativeDriver: true });
    animation.start(({ finished }) => { if (finished) onDone?.(); });
    return () => animation.stop();
  }, [onDone, progress, visible]);
  if (!visible) return null;
  return (
    <View pointerEvents="none" style={styles.layer}>
      {pieces.map((piece, index) => {
        const opacity = progress.interpolate({ inputRange: [0, 0.08, 0.68, 1], outputRange: [0, 1, 1, 0] });
        const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [0, piece.target[0]] });
        const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [0, piece.target[1] + 30] });
        const rotate = progress.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${(index % 2 ? -1 : 1) * 260}deg`] });
        return <Animated.View key={index} style={[styles.piece, { backgroundColor: piece.color, borderRadius: piece.round ? 8 : 3, width: piece.round ? 14 : 11, height: piece.round ? 14 : 24, opacity, transform: [{ translateX }, { translateY }, { rotate }] }]} />;
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { position: 'absolute', top: 54, left: '50%', width: 1, height: 1, zIndex: 30 },
  piece: { position: 'absolute', top: 0, left: 0 },
});
