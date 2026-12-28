import React, { useEffect, useId, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

export type MascotMood = 'hello' | 'snack' | 'drink' | 'celebrate' | 'sleepy';

function TomoArt({ mood = 'hello', size = 140 }: { mood?: MascotMood; size?: number }) {
  const sleepy = mood === 'sleepy';
  const gradientId = `tomoBody${useId().replace(/:/g, '')}`;
  return (
    <Svg width={size} height={size} viewBox="0 0 180 180" accessible accessibilityLabel="妥妥品牌角色">
      <Defs>
        <LinearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFA24D" />
          <Stop offset="1" stopColor="#FF6B24" />
        </LinearGradient>
      </Defs>
      <Ellipse cx="91" cy="165" rx="52" ry="9" fill="#34285C" opacity="0.15" />
      <G stroke="#17171C" strokeWidth="8" strokeLinecap="round">
        <Path d={mood === 'celebrate' ? 'M47 100 Q27 91 25 70' : 'M48 105 Q31 103 27 88'} />
        <Path d={mood === 'hello' || mood === 'celebrate' ? 'M140 100 Q158 91 159 72' : 'M139 105 Q156 100 158 86'} />
      </G>
      <Circle cx={mood === 'celebrate' ? 24 : 26} cy={mood === 'celebrate' ? 67 : 85} r="8" fill="#FFD65C" stroke="#17171C" strokeWidth="5" />
      <Circle cx={mood === 'hello' || mood === 'celebrate' ? 160 : 158} cy={mood === 'hello' || mood === 'celebrate' ? 69 : 83} r="8" fill="#26CFC1" stroke="#17171C" strokeWidth="5" />
      <Rect x="68" y="137" width="15" height="33" rx="7.5" fill="#17171C" transform="rotate(7 75 153)" />
      <Rect x="105" y="136" width="15" height="33" rx="7.5" fill="#17171C" transform="rotate(-7 112 152)" />
      <Path d="M91 21C116 15 143 29 149 54C164 67 160 92 146 104C135 122 111 131 85 128C60 129 36 117 29 97C17 80 24 60 39 50C46 32 65 23 91 21Z" fill={`url(#${gradientId})`} transform="rotate(-4 89 76)" />
      {sleepy ? (
        <G stroke="#FFF2D9" strokeWidth="7" strokeLinecap="round"><Path d="M68 70 L79 78" /><Path d="M99 70 L110 78" /></G>
      ) : (
        <G fill="#FFF2D9">
          <Rect x="68" y="57" width="13" height="25" rx="6.5" transform="rotate(-18 74.5 69.5)" />
          <Rect x="98" y="57" width="13" height="25" rx="6.5" transform="rotate(-18 104.5 69.5)" />
        </G>
      )}
      <Ellipse cx="59" cy="38" rx="15" ry="7" transform="rotate(-24 59 38)" fill="#FFD2A5" opacity="0.8" />
      {mood === 'celebrate' ? <G fill="#fff"><Path d="M145 25L150 34L160 36L152 43L153 53L145 48L135 51L138 41L132 32L141 33Z" /><Circle cx="122" cy="20" r="3" fill="#FFD65C" /><Circle cx="52" cy="24" r="2.5" fill="#26CFC1" /></G> : null}
      {mood === 'snack' ? <G><Circle cx="151" cy="114" r="17" fill="#FFD65C" stroke="#17171C" strokeWidth="4" /><Circle cx="145" cy="109" r="2.4" fill="#B96A27" /><Circle cx="157" cy="109" r="2.2" fill="#B96A27" /><Circle cx="150" cy="119" r="2.2" fill="#FF62A5" /><Circle cx="158" cy="119" r="1.8" fill="#FF62A5" /></G> : null}
      {mood === 'drink' ? <G><Path d="M139 108H166L162 137Q152 141 143 137Z" fill="#26CFC1" stroke="#17171C" strokeWidth="4" strokeLinejoin="round" /><Path d="M151 108L157 91" stroke="#FFD65C" strokeWidth="5" strokeLinecap="round" /></G> : null}
      {mood === 'hello' ? <Circle cx="151" cy="35" r="6" fill="#FF62A5" /> : null}
    </Svg>
  );
}

export const Mascot = React.memo(TomoArt);

export function FloatingMascot({ mood = 'hello', size = 140, delay = 0 }: { mood?: MascotMood; size?: number; delay?: number }) {
  const bob = useRef(new Animated.Value(0)).current;
  const squash = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const bobAnimation = Animated.loop(Animated.sequence([
      Animated.delay(delay),
      Animated.timing(bob, { toValue: 1, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(bob, { toValue: 0, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    const squashAnimation = Animated.loop(Animated.sequence([
      Animated.delay(delay),
      Animated.timing(squash, { toValue: 1, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(squash, { toValue: 0, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    bobAnimation.start();
    squashAnimation.start();
    return () => { bobAnimation.stop(); squashAnimation.stop(); };
  }, [bob, delay, squash]);
  return (
    <View style={{ width: size, height: size }}>
      <Animated.View style={{ transform: [
        { translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -5] }) },
        { rotate: bob.interpolate({ inputRange: [0, 1], outputRange: ['-1.5deg', '1.5deg'] }) },
        { scaleX: squash.interpolate({ inputRange: [0, 1], outputRange: [1, 1.025] }) },
        { scaleY: squash.interpolate({ inputRange: [0, 1], outputRange: [1, 0.975] }) },
      ] }}>
        <TomoArt mood={mood} size={size} />
      </Animated.View>
    </View>
  );
}

