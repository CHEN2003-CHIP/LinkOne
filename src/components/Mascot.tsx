import React, { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Stop } from 'react-native-svg';

export type MascotMood = 'hello' | 'snack' | 'drink' | 'celebrate' | 'sleepy';

function MascotArt({ mood = 'hello', size = 140 }: { mood?: MascotMood; size?: number }) {
  const happy = mood === 'celebrate';
  const sleepy = mood === 'sleepy';
  return (
    <Svg width={size} height={size} viewBox="0 0 160 160" accessible accessibilityLabel="小满吉祥物满满">
      <Defs>
        <LinearGradient id="mascotBody" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFF6E3" />
          <Stop offset="0.58" stopColor="#FFE8CE" />
          <Stop offset="1" stopColor="#FFD2B4" />
        </LinearGradient>
      </Defs>
      <Ellipse cx="80" cy="143" rx="44" ry="8" fill="#C48662" opacity="0.17" />
      <Path d="M79 27 C78 17 85 10 95 10 C95 21 89 28 79 27Z" fill="#78BF86" stroke="#5B956C" strokeWidth="2.2" strokeLinejoin="round" />
      <Path d="M79 28 C79 22 79 18 80 15" stroke="#8B604C" strokeWidth="3" strokeLinecap="round" />
      <Path d="M80 29 C95 21 117 25 128 43 C139 61 141 89 129 110 C117 131 95 139 74 135 C52 132 31 119 24 97 C17 75 24 48 43 34 C53 27 68 25 80 29Z" fill="url(#mascotBody)" stroke="#9A6750" strokeWidth="3" strokeLinejoin="round" />
      <Path d="M42 49 Q48 37 62 34" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.75" fill="none" />
      <Ellipse cx="46" cy="91" rx="11" ry="6.5" fill="#FF9A9A" opacity="0.5" />
      <Ellipse cx="116" cy="91" rx="11" ry="6.5" fill="#FF9A9A" opacity="0.5" />
      {sleepy ? (
        <G stroke="#52362D" strokeWidth="3.4" strokeLinecap="round" fill="none">
          <Path d="M55 75 Q62 82 69 75" />
          <Path d="M94 75 Q101 82 108 75" />
          <Path d="M76 92 Q82 97 88 92" />
        </G>
      ) : (
        <G>
          {happy ? (
            <G stroke="#52362D" strokeWidth="3.4" strokeLinecap="round" fill="none"><Path d="M55 77 Q62 69 69 77" /><Path d="M94 77 Q101 69 108 77" /></G>
          ) : (
            <G><Ellipse cx="62" cy="75" rx="4.4" ry="6" fill="#52362D" /><Ellipse cx="101" cy="75" rx="4.4" ry="6" fill="#52362D" /><Circle cx="63.5" cy="73" r="1.4" fill="#FFFFFF" /><Circle cx="102.5" cy="73" r="1.4" fill="#FFFFFF" /></G>
          )}
          {mood === 'drink' ? <Ellipse cx="81.5" cy="92" rx="4" ry="5" fill="#7D4A43" /> : <Path d={happy ? 'M68 89 Q81 104 94 89 Q81 94 68 89Z' : 'M70 88 Q76 96 81.5 89 Q87 96 93 88'} fill={happy ? '#7D4A43' : 'none'} stroke="#52362D" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round" />}
        </G>
      )}
      <G stroke="#9A6750" strokeWidth="3" strokeLinecap="round">
        <Path d="M30 92 Q15 97 18 111" fill="none" />
      </G>
      {mood === 'hello' || mood === 'celebrate' ? (
        <G>
          <Path d="M126 85 Q139 82 144 69" stroke="#9A6750" strokeWidth="3" fill="none" strokeLinecap="round" />
          <Circle cx="145" cy="67" r="7" fill="#FFE4CB" stroke="#9A6750" strokeWidth="2.7" />
          {mood === 'celebrate' ? <G fill="#FFD36E"><Path d="M137 38 L139 45 L146 47 L139 49 L137 56 L135 49 L128 47 L135 45Z" /><Circle cx="31" cy="50" r="4" fill="#F58FA8" /><Circle cx="126" cy="28" r="3" fill="#78C7F0" /></G> : null}
        </G>
      ) : null}
      {mood === 'snack' ? (
        <G>
          <Path d="M118 91 Q132 93 136 103" stroke="#9A6750" strokeWidth="3" fill="none" strokeLinecap="round" />
          <Circle cx="135" cy="100" r="15" fill="#EEB86F" stroke="#9A6750" strokeWidth="2.8" />
          <Circle cx="129" cy="95" r="2.3" fill="#8B573F" /><Circle cx="140" cy="95" r="2.1" fill="#8B573F" /><Circle cx="134" cy="105" r="2.2" fill="#8B573F" /><Circle cx="142" cy="105" r="1.8" fill="#8B573F" /><Path d="M128 102 Q135 108 141 101" stroke="#82503C" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </G>
      ) : null}
      {mood === 'drink' ? (
        <G>
          <Path d="M121 88 Q132 94 130 108" stroke="#9A6750" strokeWidth="3" fill="none" strokeLinecap="round" />
          <Path d="M119 99 L139 99 L135 122 Q128 126 122 122Z" fill="#8FD9E8" stroke="#568A9B" strokeWidth="2.4" strokeLinejoin="round" />
          <Path d="M127 99 L124 83" stroke="#FF8A65" strokeWidth="3" strokeLinecap="round" />
          <Ellipse cx="128.5" cy="103" rx="6.2" ry="2" fill="#D8F6FC" opacity="0.9" />
        </G>
      ) : null}
    </Svg>
  );
}

export const Mascot = React.memo(MascotArt);

export function FloatingMascot({ mood = 'hello', size = 140, delay = 0 }: { mood?: MascotMood; size?: number; delay?: number }) {
  const bob = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const animation = Animated.loop(Animated.sequence([
      Animated.delay(delay),
      Animated.timing(bob, { toValue: 1, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(bob, { toValue: 0, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    animation.start();
    return () => animation.stop();
  }, [bob, delay]);
  return (
    <View style={{ width: size, height: size }}>
      <Animated.View style={{ transform: [{ translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -5] }) }, { rotate: bob.interpolate({ inputRange: [0, 1], outputRange: ['-1deg', '1.5deg'] }) }] }}>
        <MascotArt mood={mood} size={size} />
      </Animated.View>
    </View>
  );
}

