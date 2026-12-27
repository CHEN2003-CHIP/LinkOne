import React from 'react';
import Svg, { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';
import type { FoodIconKey } from '@/types';

const OUTLINE = '#6B4738';

function Face({ x = 32, y = 33, gap = 5, color = OUTLINE, smile = true }: { x?: number; y?: number; gap?: number; color?: string; smile?: boolean }) {
  return (
    <G>
      <Circle cx={x - gap} cy={y} r={1.55} fill={color} />
      <Circle cx={x + gap} cy={y} r={1.55} fill={color} />
      {smile ? <Path d={`M${x - 3.2} ${y + 4.1} Q${x} ${y + 7.1} ${x + 3.2} ${y + 4.1}`} stroke={color} strokeWidth={1.55} strokeLinecap="round" fill="none" /> : null}
      <Ellipse cx={x - gap - 4.3} cy={y + 3} rx={2.2} ry={1.25} fill="#FF8B8B" opacity={0.52} />
      <Ellipse cx={x + gap + 4.3} cy={y + 3} rx={2.2} ry={1.25} fill="#FF8B8B" opacity={0.52} />
    </G>
  );
}

function Sparkle({ x, y, r = 1.8, color = '#FFFFFF' }: { x: number; y: number; r?: number; color?: string }) {
  return <Circle cx={x} cy={y} r={r} fill={color} opacity={0.72} />;
}

function FoodShape({ icon }: { icon: FoodIconKey }) {
  switch (icon) {
    case 'chips':
      return (
        <G>
          <Path d="M18 17 L23 12 L28 17 L33 12 L38 17 L43 12 L47 17 L46 52 Q32 58 18 52 Z" fill="#FFD36E" stroke={OUTLINE} strokeWidth={1.8} strokeLinejoin="round" />
          <Path d="M19 21 Q32 17 45 21" stroke="#F1A93B" strokeWidth={2.2} fill="none" strokeLinecap="round" />
          <Ellipse cx={32} cy={36} rx={10.5} ry={11.5} fill="#FFE8A9" opacity={0.92} />
          <Face x={32} y={34} gap={4.6} />
          <Path d="M24 26 Q27 22 31 22" stroke="#FFFFFF" strokeWidth={2.2} strokeLinecap="round" opacity={0.6} fill="none" />
          <Ellipse cx={49} cy={19} rx={5.5} ry={8} transform="rotate(28 49 19)" fill="#FFE7A0" stroke={OUTLINE} strokeWidth={1.2} />
        </G>
      );
    case 'biscuit':
      return (
        <G>
          <Rect x={13} y={22} width={38} height={25} rx={11} fill="#F6A7B8" stroke={OUTLINE} strokeWidth={1.8} />
          <Rect x={16} y={27.5} width={32} height={9} rx={4.5} fill="#FFF1D6" />
          <Path d="M17 41 Q22 44 27 41 Q32 44 37 41 Q42 44 47 41" stroke="#E7839D" strokeWidth={1.5} fill="none" strokeLinecap="round" />
          <Face x={32} y={32} gap={4.6} />
          {[[20, 24], [26, 21], [34, 22], [42, 24], [47, 29]].map(([cx, cy], index) => <Circle key={index} cx={cx} cy={cy} r={1.05} fill="#E7839D" />)}
          <Sparkle x={20} y={18} />
        </G>
      );
    case 'chocolate':
      return (
        <G transform="rotate(-5 32 32)">
          <Rect x={17} y={14} width={30} height={38} rx={7} fill="#8A573F" stroke={OUTLINE} strokeWidth={1.8} />
          <Rect x={21} y={23} width={22} height={25} rx={4} fill="#A8694A" />
          <Line x1={32} y1={23} x2={32} y2={48} stroke="#704332" strokeWidth={1.8} />
          <Line x1={21} y1={31.5} x2={43} y2={31.5} stroke="#704332" strokeWidth={1.8} />
          <Line x1={21} y1={40} x2={43} y2={40} stroke="#704332" strokeWidth={1.8} />
          <Rect x={17} y={14} width={30} height={11} rx={5} fill="#F6A7B8" stroke={OUTLINE} strokeWidth={1.8} />
          <Path d="M24 20 Q29 16 35 19" stroke="#FFD5DE" strokeWidth={2} fill="none" strokeLinecap="round" />
          <Face x={32} y={39.5} gap={4.5} color="#FFF4E5" />
        </G>
      );
    case 'candy':
      return (
        <G>
          <Path d="M10 26 L20 32 L10 40 Q15 33 10 26Z" fill="#F58FA8" stroke={OUTLINE} strokeWidth={1.6} strokeLinejoin="round" />
          <Path d="M54 25 L44 32 L54 40 Q49 32 54 25Z" fill="#F58FA8" stroke={OUTLINE} strokeWidth={1.6} strokeLinejoin="round" />
          <Circle cx={32} cy={32.5} r={14} fill="#FFD36E" stroke={OUTLINE} strokeWidth={1.8} />
          <Path d="M20 29 Q32 34 44 29" stroke="#F58FA8" strokeWidth={4} fill="none" opacity={0.9} />
          <Path d="M20 36 Q32 39 44 36" stroke="#9BE1D4" strokeWidth={4} fill="none" opacity={0.92} />
          <Face x={32} y={31} gap={4.5} />
          <Sparkle x={24} y={23} />
        </G>
      );
    case 'milk':
      return (
        <G>
          <Rect x={25} y={10} width={14} height={11} rx={4.5} fill="#FF9E80" stroke={OUTLINE} strokeWidth={1.7} />
          <Rect x={23} y={19} width={18} height={7} rx={3} fill="#D6F2FF" stroke={OUTLINE} strokeWidth={1.7} />
          <Rect x={19} y={23} width={26} height={32} rx={9} fill="#E9F8FF" stroke={OUTLINE} strokeWidth={1.8} />
          <Rect x={20} y={34} width={24} height={13} fill="#79C7F2" />
          <Path d="M26 48 Q32 51 38 48" stroke="#55A9D8" strokeWidth={1.5} fill="none" />
          <Face x={32} y={39} gap={4.6} />
          <Path d="M25 27 Q26 24.5 29 24" stroke="#FFFFFF" strokeWidth={2.1} strokeLinecap="round" opacity={0.95} fill="none" />
        </G>
      );
    case 'yogurt':
      return (
        <G>
          <Path d="M16 23 H48 L44 52 Q32 58 20 52 Z" fill="#FFFDF8" stroke={OUTLINE} strokeWidth={1.8} strokeLinejoin="round" />
          <Ellipse cx={32} cy={23} rx={16} ry={5.5} fill="#F7A4B9" stroke={OUTLINE} strokeWidth={1.8} />
          <Path d="M17 37 Q32 43 47 37 L44 52 Q32 58 20 52 Z" fill="#FFE0E8" />
          <Face x={32} y={40} gap={4.8} />
          <Circle cx={24} cy={31} r={3} fill="#F58FA8" />
          <Path d="M24 28 Q26 25 29 27" stroke="#6ABF82" strokeWidth={1.8} fill="none" strokeLinecap="round" />
          <Sparkle x={40} y={31} r={1.5} color="#F58FA8" />
        </G>
      );
    case 'bread':
      return (
        <G>
          <Path d="M12 27 C10 16 20 10 32 11 C44 10 54 16 52 27 L51 48 Q51 55 44 55 H20 Q13 55 13 48 Z" fill="#D99B5D" stroke={OUTLINE} strokeWidth={1.8} strokeLinejoin="round" />
          <Path d="M18 27 C17 20 23 17 32 17 C41 17 47 20 46 27 L45 48 Q45 50 42 50 H22 Q19 50 19 48 Z" fill="#FFE1A3" />
          <Face x={32} y={34} gap={5} />
          <Path d="M22 23 Q32 19 42 23" stroke="#FFF1C9" strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.9} />
          <Sparkle x={41} y={27} r={1.4} color="#FFFFFF" />
        </G>
      );
    case 'riceball':
      return (
        <G>
          <Path d="M32 9 Q37 9 40 16 L53 42 Q57 52 46 53 H18 Q7 52 11 42 L24 16 Q27 9 32 9Z" fill="#FFFDF7" stroke={OUTLINE} strokeWidth={1.9} strokeLinejoin="round" />
          <Rect x={23} y={39} width={18} height={15} rx={3.5} fill="#3F6654" stroke={OUTLINE} strokeWidth={1.4} />
          <Path d="M27 45 H37" stroke="#79A88B" strokeWidth={1.4} strokeLinecap="round" />
          <Face x={32} y={31} gap={5} />
          <Sparkle x={25} y={24} />
          <Path d="M43 23 L45 20" stroke="#FFE1A3" strokeWidth={1.5} strokeLinecap="round" />
        </G>
      );
    case 'ramen':
      return (
        <G>
          <Path d="M18 32 Q21 23 32 23 Q43 23 46 32" stroke="#F3C15D" strokeWidth={4.5} fill="none" strokeLinecap="round" />
          <Path d="M22 28 Q26 23 30 28 Q34 32 38 28 Q42 25 45 29" stroke="#FFF0BC" strokeWidth={2} fill="none" strokeLinecap="round" />
          <Ellipse cx={32} cy={29} rx={19} ry={5.5} fill="#FF8466" stroke={OUTLINE} strokeWidth={1.8} />
          <Path d="M13 31 H51 L46 54 Q32 59 18 54 Z" fill="#FF8E70" stroke={OUTLINE} strokeWidth={1.8} strokeLinejoin="round" />
          <Path d="M16 38 H48" stroke="#FFD36E" strokeWidth={4} />
          <Face x={32} y={45} gap={5} color="#5C352D" />
          <Path d="M49 8 L39 28" stroke={OUTLINE} strokeWidth={2.3} strokeLinecap="round" />
          <Path d="M54 11 L44 29" stroke={OUTLINE} strokeWidth={2.3} strokeLinecap="round" />
        </G>
      );
    case 'egg':
      return (
        <G>
          <Path d="M31 9 C42 8 49 18 48 29 C55 37 49 52 35 52 C26 58 12 51 14 38 C8 29 18 11 31 9Z" fill="#FFFDF5" stroke={OUTLINE} strokeWidth={1.8} strokeLinejoin="round" />
          <Circle cx={32} cy={33} r={12.5} fill="#FFD05A" stroke="#E8A936" strokeWidth={1.3} />
          <Face x={32} y={32} gap={4.8} />
          <Sparkle x={26} y={24} color="#FFFFFF" />
        </G>
      );
    case 'apple':
      return (
        <G>
          <Path d="M32 18 C24 10 11 16 12 32 C12 45 22 55 32 52 C42 55 52 45 52 32 C53 16 40 10 32 18Z" fill="#F36F72" stroke={OUTLINE} strokeWidth={1.8} strokeLinejoin="round" />
          <Path d="M32 18 Q32 12 35 9" stroke="#85513C" strokeWidth={2.6} fill="none" strokeLinecap="round" />
          <Path d="M34 14 Q40 7 47 12 Q42 19 34 14Z" fill="#6FBE84" stroke="#4B916D" strokeWidth={1.3} />
          <Face x={32} y={33} gap={5.5} />
          <Path d="M19 27 Q21 22 26 21" stroke="#FFB2AB" strokeWidth={2.4} fill="none" strokeLinecap="round" />
        </G>
      );
    case 'banana':
      return (
        <G transform="rotate(-8 32 32)">
          <Path d="M14 18 C19 36 31 46 48 40 C52 39 55 42 51 47 C36 57 15 48 9 24 C8 19 11 15 14 18Z" fill="#FFE06B" stroke={OUTLINE} strokeWidth={1.8} strokeLinejoin="round" />
          <Path d="M15 20 C21 37 34 44 47 41" stroke="#FFF1A9" strokeWidth={2.3} fill="none" strokeLinecap="round" opacity={0.9} />
          <Path d="M48 40 L52 39" stroke="#9B6A45" strokeWidth={3} strokeLinecap="round" />
          <Face x={28} y={36} gap={4.5} />
        </G>
      );
    case 'grape':
      return (
        <G>
          <Path d="M32 14 Q39 6 48 11 Q43 18 34 17Z" fill="#6FBE84" stroke="#4B916D" strokeWidth={1.4} />
          <Path d="M32 16 Q32 10 34 8" stroke="#7B563F" strokeWidth={2.4} strokeLinecap="round" />
          {[[23,24],[32,24],[41,24],[27.5,33],[36.5,33],[32,42]].map(([cx,cy], i) => <Circle key={i} cx={cx} cy={cy} r={8.4} fill={i % 2 ? '#A78BEA' : '#B79CF2'} stroke={OUTLINE} strokeWidth={1.4} />)}
          <Face x={32} y={32} gap={4.3} />
          <Sparkle x={24} y={21} r={1.6} />
        </G>
      );
    case 'strawberry':
      return (
        <G>
          <Path d="M15 21 Q32 12 49 21 Q53 37 32 55 Q11 37 15 21Z" fill="#F56578" stroke={OUTLINE} strokeWidth={1.8} strokeLinejoin="round" />
          <Path d="M20 19 L25 11 L32 17 L39 10 L44 19 Q32 23 20 19Z" fill="#71BE80" stroke="#4C956B" strokeWidth={1.5} strokeLinejoin="round" />
          {[[20,28],[43,28],[24,39],[40,40],[32,48]].map(([x,y],i)=><Ellipse key={i} cx={x} cy={y} rx={0.9} ry={1.5} fill="#FFE39B" />)}
          <Face x={32} y={33} gap={5.4} />
        </G>
      );
    case 'icecream':
      return (
        <G>
          <Path d="M21 32 H43 L34 57 Q32 60 30 57 Z" fill="#E8B26B" stroke={OUTLINE} strokeWidth={1.7} strokeLinejoin="round" />
          <Path d="M24 36 L38 49 M39 35 L28 53" stroke="#C6884A" strokeWidth={1.3} opacity={0.8} />
          <Circle cx={32} cy={24} r={17} fill="#F8A1B8" stroke={OUTLINE} strokeWidth={1.8} />
          <Path d="M19 20 Q22 13 29 12" stroke="#FFD1DB" strokeWidth={2.8} fill="none" strokeLinecap="round" />
          <Face x={32} y={24} gap={5.3} />
          <Circle cx={43} cy={16} r={3.5} fill="#FF6F75" stroke={OUTLINE} strokeWidth={1.1} />
        </G>
      );
    case 'cake':
      return (
        <G>
          <Path d="M12 32 L49 20 Q54 18 55 24 L52 35 L17 55 Q10 57 11 49 Z" fill="#FFE2A8" stroke={OUTLINE} strokeWidth={1.7} strokeLinejoin="round" />
          <Path d="M15 37 L52 25 L52 32 L17 49Z" fill="#F7A3B7" />
          <Path d="M15 43 L52 30 L52 35 L17 53Z" fill="#FFF5E5" />
          <Circle cx={44} cy={17} r={4} fill="#F26371" stroke={OUTLINE} strokeWidth={1.2} />
          <Face x={32} y={42} gap={4.5} />
        </G>
      );
    case 'nuts':
      return (
        <G>
          <Ellipse cx={23} cy={37} rx={11} ry={16} transform="rotate(-24 23 37)" fill="#D99B62" stroke={OUTLINE} strokeWidth={1.7} />
          <Ellipse cx={41} cy={36} rx={11} ry={17} transform="rotate(24 41 36)" fill="#E7B072" stroke={OUTLINE} strokeWidth={1.7} />
          <Path d="M18 27 Q23 34 20 46" stroke="#B97D4D" strokeWidth={1.4} fill="none" opacity={0.8} />
          <Path d="M42 24 Q40 33 44 46" stroke="#C58A58" strokeWidth={1.4} fill="none" opacity={0.8} />
          <Ellipse cx={32} cy={42} rx={11} ry={13} fill="#F3C783" stroke={OUTLINE} strokeWidth={1.6} />
          <Face x={32} y={41} gap={4.3} />
          <Sparkle x={29} y={33} r={1.6} />
        </G>
      );
    case 'soda':
      return (
        <G>
          <Rect x={21} y={12} width={22} height={43} rx={7} fill="#78C7F0" stroke={OUTLINE} strokeWidth={1.8} />
          <Ellipse cx={32} cy={13} rx={10} ry={3.8} fill="#D4EFFA" stroke={OUTLINE} strokeWidth={1.5} />
          <Path d="M22 25 Q32 21 42 25 L42 41 Q32 45 22 41Z" fill="#C7EEF8" />
          <Face x={32} y={31} gap={4.6} />
          <Circle cx={27} cy={19} r={1.8} fill="#FFFFFF" opacity={0.7} />
          <Circle cx={37} cy={17.5} r={1.1} fill="#FFFFFF" opacity={0.8} />
          <Path d="M25 47 Q28 44 30 47 Q33 50 36 46 Q38 43 40 46" stroke="#DDF7FF" strokeWidth={1.6} fill="none" strokeLinecap="round" />
        </G>
      );
    case 'tea':
      return (
        <G>
          <Path d="M22 17 Q20 12 23 9 M32 17 Q30 12 33 8 M42 17 Q40 13 43 10" stroke="#A7C6B8" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.85} />
          <Path d="M17 28 Q11 31 16 40" stroke={OUTLINE} strokeWidth={4.5} fill="none" strokeLinecap="round" />
          <Rect x={18} y={24} width={32} height={30} rx={10} fill="#88D5C8" stroke={OUTLINE} strokeWidth={1.8} />
          <Ellipse cx={34} cy={25} rx={15} ry={4.2} fill="#C8F0E6" stroke={OUTLINE} strokeWidth={1.5} />
          <Rect x={18} y={35} width={32} height={12} fill="#ECFBF6" opacity={0.85} />
          <Face x={34} y={40} gap={4.6} />
          <Sparkle x={23} y={29} color="#FFFFFF" />
        </G>
      );
    case 'coffee':
      return (
        <G>
          <Path d="M21 16 H45 L41 55 Q32 59 23 55 Z" fill="#FFF8EC" stroke={OUTLINE} strokeWidth={1.8} strokeLinejoin="round" />
          <Rect x={18} y={12} width={30} height={7} rx={3.5} fill="#9A6A50" stroke={OUTLINE} strokeWidth={1.7} />
          <Path d="M22 29 H44 L41 48 H25 Z" fill="#E7B587" />
          <Face x={33} y={37} gap={4.6} />
          <Path d="M29 20 Q27 16 30 14 M37 20 Q35 16 38 14" stroke="#C7A995" strokeWidth={1.8} fill="none" strokeLinecap="round" />
        </G>
      );
    case 'honey':
      return (
        <G>
          <Rect x={18} y={21} width={30} height={34} rx={11} fill="#FFD05A" stroke={OUTLINE} strokeWidth={1.8} />
          <Rect x={17} y={14} width={32} height={10} rx={5} fill="#FFB58B" stroke={OUTLINE} strokeWidth={1.8} />
          <Path d="M24 14 L24 24 M34 14 L34 24 M44 14 L44 24" stroke="#FFE1CF" strokeWidth={2} opacity={0.9} />
          <Path d="M20 36 H46" stroke="#FFF0B8" strokeWidth={6} />
          <Face x={33} y={36} gap={4.8} />
          <Path d="M25 28 Q29 26 32 28 Q36 26 41 28" stroke="#F39A32" strokeWidth={1.8} fill="none" strokeLinecap="round" />
          <Sparkle x={42} y={44} color="#FFFFFF" />
        </G>
      );
    case 'cheese':
      return (
        <G>
          <Path d="M10 39 L40 16 Q45 13 49 19 L54 42 Q55 50 46 50 H15 Q8 49 10 39Z" fill="#FFD56B" stroke={OUTLINE} strokeWidth={1.8} strokeLinejoin="round" />
          <Path d="M10 39 L54 39 L54 45 Q54 51 46 51 H15 Q8 49 10 39Z" fill="#F6B94F" />
          <Circle cx={22} cy={43} r={3.5} fill="#E9A83B" />
          <Circle cx={43} cy={44} r={2.5} fill="#E9A83B" />
          <Circle cx={41} cy={24} r={3.2} fill="#E9A83B" />
          <Face x={32} y={32} gap={4.6} />
          <Sparkle x={21} y={33} r={1.5} />
        </G>
      );
    case 'dumpling':
      return (
        <G>
          <Path d="M9 41 Q15 22 32 23 Q49 22 55 41 Q50 51 32 48 Q14 51 9 41Z" fill="#FFF3D8" stroke={OUTLINE} strokeWidth={1.8} strokeLinejoin="round" />
          <Path d="M15 35 L20 27 L24 35 L29 25 L34 34 L39 25 L44 35 L49 29" stroke="#E8BD86" strokeWidth={1.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <Face x={32} y={39} gap={4.8} />
          <Sparkle x={19} y={43} color="#FFFFFF" />
        </G>
      );
    default:
      return <Circle cx={32} cy={32} r={20} fill="#FFD36E" stroke={OUTLINE} strokeWidth={1.8} />;
  }
}

export const SnackIcon = React.memo(function SnackIcon({ icon, size = 64 }: { icon: FoodIconKey; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" accessible accessibilityLabel={`${icon} 食物图标`}>
      <FoodShape icon={icon} />
    </Svg>
  );
});

