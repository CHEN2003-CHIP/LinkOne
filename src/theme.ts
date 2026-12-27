import { Platform } from 'react-native';

export const colors = {
  bg: '#FFF8EF',
  bgDeep: '#F8EFE5',
  surface: '#FFFDF9',
  white: '#FFFFFF',
  ink: '#2D241F',
  inkSoft: '#6F6259',
  muted: '#9A8C82',
  line: '#EFE4D8',
  lineStrong: '#E5D5C6',
  peach: '#FF8A65',
  peachDeep: '#EF6F4D',
  peachSoft: '#FFE4D5',
  peachMist: '#FFF0E7',
  mint: '#55C7B8',
  mintDeep: '#279E93',
  mintSoft: '#DDF6F0',
  mintMist: '#EEFAF7',
  butter: '#FFD36E',
  butterDeep: '#D99A20',
  butterSoft: '#FFF0C9',
  berry: '#F58FA8',
  berrySoft: '#FFE3EA',
  lavender: '#B7A5F3',
  lavenderSoft: '#EDE7FF',
  sky: '#77BDF4',
  skySoft: '#E3F3FF',
  leaf: '#65B982',
  leafSoft: '#E3F5E8',
  danger: '#E65A55',
  dangerSoft: '#FFE8E4',
  warning: '#D88028',
  warningSoft: '#FFF0DA',
  wood: '#E7B48A',
  woodDark: '#D4966B',
  shadow: '#6E4B3A',
} as const;

export const radius = { sm: 12, md: 18, lg: 24, xl: 30, pill: 999 } as const;

export const spacing = { x1: 4, x2: 8, x3: 12, x4: 16, x5: 20, x6: 24, x7: 28, x8: 32, x10: 40 } as const;

export const shadow = {
  card: Platform.select({
    ios: { shadowColor: colors.shadow, shadowOpacity: 0.09, shadowRadius: 18, shadowOffset: { width: 0, height: 8 } },
    android: { elevation: 3 },
    default: { boxShadow: '0 8px 24px rgba(110,75,58,0.09)' } as object,
  }),
  soft: Platform.select({
    ios: { shadowColor: colors.shadow, shadowOpacity: 0.07, shadowRadius: 12, shadowOffset: { width: 0, height: 5 } },
    android: { elevation: 2 },
    default: { boxShadow: '0 5px 16px rgba(110,75,58,0.07)' } as object,
  }),
  float: Platform.select({
    ios: { shadowColor: colors.shadow, shadowOpacity: 0.18, shadowRadius: 24, shadowOffset: { width: 0, height: 10 } },
    android: { elevation: 10 },
    default: { boxShadow: '0 12px 32px rgba(110,75,58,0.18)' } as object,
  }),
};

export const fonts = {
  regular: Platform.select({ ios: 'PingFangSC-Regular', android: 'sans-serif', default: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }),
  medium: Platform.select({ ios: 'PingFangSC-Medium', android: 'sans-serif-medium', default: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }),
  bold: Platform.select({ ios: 'PingFangSC-Semibold', android: 'sans-serif', default: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }),
  heavy: Platform.select({ ios: 'PingFangSC-Semibold', android: 'sans-serif', default: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }),
} as const;

export const type = {
  hero: { fontFamily: fonts.heavy, fontSize: 30, lineHeight: 38, fontWeight: '800' as const, letterSpacing: -0.7, color: colors.ink },
  title: { fontFamily: fonts.heavy, fontSize: 24, lineHeight: 32, fontWeight: '800' as const, letterSpacing: -0.4, color: colors.ink },
  section: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 25, fontWeight: '700' as const, color: colors.ink },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 23, color: colors.ink },
  label: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 18, fontWeight: '700' as const, color: colors.ink },
  caption: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.muted },
  number: { fontFamily: fonts.heavy, fontWeight: '800' as const, fontVariant: ['tabular-nums' as const], color: colors.ink },
};
