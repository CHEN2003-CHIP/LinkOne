import { Platform } from 'react-native';

export const colors = {
  bg: '#DDDCFF',
  bgDeep: '#C9C8F3',
  surface: '#FBFAFF',
  white: '#FFFFFF',
  ink: '#17171C',
  inkSoft: '#454552',
  muted: '#66677D',
  line: 'rgba(23,23,28,0.11)',
  lineStrong: 'rgba(23,23,28,0.2)',
  // Warm orange is TOMO's primary action colour.
  peach: '#FF7A2F',
  peachDeep: '#E96219',
  peachSoft: '#FFDCC8',
  peachMist: '#FFF0E6',
  // Aqua carries water and positive states.
  mint: '#26CFC1',
  mintDeep: '#078E91',
  mintSoft: '#CFF6F1',
  mintMist: '#E6FAF7',
  butter: '#FFD65C',
  butterDeep: '#B9770D',
  butterSoft: '#FFF1B9',
  berry: '#FF62A5',
  berrySoft: '#FFD7E7',
  lavender: '#8D7BFF',
  lavenderSoft: '#E9E5FF',
  sky: '#55BEEF',
  skySoft: '#DDF3FF',
  leaf: '#1BAE9A',
  leafSoft: '#D7F7EF',
  danger: '#E25555',
  dangerSoft: '#FFE1DE',
  warning: '#C67B12',
  warningSoft: '#FFF0C9',
  wood: '#17171C',
  woodDark: '#2B2B32',
  shadow: '#403B83',
} as const;

export const radius = { sm: 14, md: 20, lg: 28, xl: 34, pill: 999 } as const;

export const spacing = { x1: 4, x2: 8, x3: 12, x4: 16, x5: 20, x6: 24, x7: 28, x8: 32, x10: 40 } as const;

export const shadow = {
  card: Platform.select({
    ios: { shadowColor: colors.shadow, shadowOpacity: 0.14, shadowRadius: 20, shadowOffset: { width: 0, height: 10 } },
    android: { elevation: 4 },
    default: { boxShadow: '0 12px 28px rgba(64,59,131,0.13)' } as object,
  }),
  soft: Platform.select({
    ios: { shadowColor: colors.shadow, shadowOpacity: 0.1, shadowRadius: 13, shadowOffset: { width: 0, height: 6 } },
    android: { elevation: 2 },
    default: { boxShadow: '0 7px 18px rgba(64,59,131,0.10)' } as object,
  }),
  float: Platform.select({
    ios: { shadowColor: '#252043', shadowOpacity: 0.24, shadowRadius: 25, shadowOffset: { width: 0, height: 12 } },
    android: { elevation: 12 },
    default: { boxShadow: '0 14px 34px rgba(36,31,70,0.24)' } as object,
  }),
};

export const fonts = {
  regular: Platform.select({ ios: 'PingFangSC-Regular', android: 'sans-serif', default: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans SC", sans-serif' }),
  medium: Platform.select({ ios: 'PingFangSC-Medium', android: 'sans-serif-medium', default: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans SC", sans-serif' }),
  bold: Platform.select({ ios: 'PingFangSC-Semibold', android: 'sans-serif', default: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans SC", sans-serif' }),
  heavy: Platform.select({ ios: 'PingFangSC-Semibold', android: 'sans-serif', default: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans SC", sans-serif' }),
} as const;

export const type = {
  hero: { fontFamily: fonts.heavy, fontSize: 32, lineHeight: 39, fontWeight: '800' as const, letterSpacing: -1, color: colors.ink },
  title: { fontFamily: fonts.heavy, fontSize: 26, lineHeight: 33, fontWeight: '800' as const, letterSpacing: -0.7, color: colors.ink },
  section: { fontFamily: fonts.heavy, fontSize: 19, lineHeight: 26, fontWeight: '700' as const, letterSpacing: -0.25, color: colors.ink },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 23, color: colors.ink },
  label: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 18, fontWeight: '700' as const, color: colors.ink },
  caption: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.muted },
  number: { fontFamily: fonts.heavy, fontWeight: '800' as const, fontVariant: ['tabular-nums' as const], color: colors.ink },
};

