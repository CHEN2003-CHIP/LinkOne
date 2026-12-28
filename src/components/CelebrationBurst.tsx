import LottieView from 'lottie-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';

export function CelebrationBurst({ visible, onDone }: { visible: boolean; onDone?: () => void }) {
  if (!visible) return null;
  return (
<View pointerEvents="none" accessible accessibilityLabel="喝水目标达成庆祝动画" style={styles.layer}>
      <LottieView
        source={require('../assets/lottie/celebration-burst.json')}
        autoPlay
        loop={false}
        speed={1.15}
        onAnimationFinish={onDone}
        resizeMode="contain"
        style={styles.animation}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { position: 'absolute', left: 0, right: 0, top: -76, alignItems: 'center', zIndex: 30 },
  animation: { width: 230, height: 207 },
});
