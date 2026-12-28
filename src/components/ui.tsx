import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Modal, Pressable, ScrollView, StyleProp, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts, radius, shadow, spacing, type } from '@/theme';

type IconName = keyof typeof Ionicons.glyphMap;

export function Screen({ children }: { children: React.ReactNode }) {
  return (
    <View style={styles.outer}>
      <SafeAreaView edges={['top']} style={styles.screen}>{children}</SafeAreaView>
    </View>
  );
}

export function AppText({ children, style, ...props }: React.ComponentProps<typeof Text>) {
  return <Text {...props} style={[styles.text, style]}>{children}</Text>;
}

export function Card({ children, style, onPress, accessibilityLabel }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; accessibilityLabel?: string }) {
  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        style={({ pressed }) => [styles.card, shadow.card, style, pressed && styles.pressed]}
      >
        {children}
      </Pressable>
    );
  }
  return <View style={[styles.card, shadow.card, style]}>{children}</View>;
}

export function IconButton({ name, onPress, color = colors.ink, backgroundColor = colors.white, size = 20, label, style }: {
  name: IconName | string; onPress: () => void; color?: string; backgroundColor?: string; size?: number; label: string; style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      onPress={onPress}
      style={({ pressed }) => [styles.iconButton, shadow.soft, { backgroundColor }, style, pressed && styles.pressed]}
    >
      <Ionicons name={name as IconName} size={size} color={color} />
    </Pressable>
  );
}

export function PrimaryButton({ label, onPress, icon, tone = 'peach', disabled, style, small }: {
  label: string; onPress: () => void; icon?: IconName | string; tone?: 'peach' | 'mint' | 'dark' | 'white'; disabled?: boolean; style?: StyleProp<ViewStyle>; small?: boolean;
}) {
  const palette = {
    peach: { start: '#FF9A4D', end: '#FF6C24', text: colors.white },
    mint: { start: '#3ADBCB', end: '#10B6AC', text: colors.white },
    dark: { start: '#2B2B32', end: '#17171C', text: colors.white },
    white: { start: '#FFFFFF', end: '#F4F2FF', text: colors.ink },
  }[tone];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.buttonWrap, style, (pressed || disabled) && { opacity: disabled ? 0.45 : 0.88, transform: [{ scale: disabled ? 1 : 0.975 }] }]}
    >
      <LinearGradient colors={[palette.start, palette.end]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.button, shadow.soft, small && styles.buttonSmall]}>
        {icon ? <Ionicons name={icon as IconName} size={small ? 16 : 19} color={palette.text} /> : null}
        <Text style={[styles.buttonText, { color: palette.text }, small && { fontSize: 14 }]}>{label}</Text>
      </LinearGradient>
    </Pressable>
  );
}

export function Pill({ label, selected, onPress, tone = 'peach', icon }: { label: string; selected?: boolean; onPress?: () => void; tone?: 'peach' | 'mint' | 'neutral'; icon?: string }) {
  const selectedColor = tone === 'mint' ? colors.mintDeep : tone === 'neutral' ? colors.ink : colors.peachDeep;
  const selectedBg = tone === 'mint' ? colors.mintSoft : tone === 'neutral' ? colors.bgDeep : colors.peachSoft;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [styles.pill, { backgroundColor: selected ? selectedBg : colors.white, borderColor: selected ? selectedColor : colors.line }, pressed && onPress ? styles.pressed : null]}
    >
      {icon ? <Ionicons name={icon as IconName} size={14} color={selected ? selectedColor : colors.muted} /> : null}
      <Text style={[styles.pillText, { color: selected ? selectedColor : colors.inkSoft }]}>{label}</Text>
    </Pressable>
  );
}

export function SegmentedControl<T extends string>({ options, value, onChange }: { options: { value: T; label: string; icon?: string }[]; value: T; onChange: (value: T) => void }) {
  return (
    <View style={styles.segment}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable key={option.value} accessibilityRole="button" accessibilityState={{ selected }} onPress={() => onChange(option.value)} style={[styles.segmentItem, selected && [styles.segmentSelected, shadow.soft]]}>
            {option.icon ? <Ionicons name={option.icon as IconName} size={15} color={selected ? colors.ink : colors.muted} /> : null}
            <Text style={[styles.segmentText, selected && { color: colors.ink, fontWeight: '700' }]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function SectionHeader({ title, subtitle, actionLabel, onAction }: { title: string; subtitle?: string; actionLabel?: string; onAction?: () => void }) {
  return (
    <View style={styles.sectionHeader}>
      <View style={{ flex: 1 }}>
        <Text style={type.section}>{title}</Text>
        {subtitle ? <Text style={styles.sectionSub}>{subtitle}</Text> : null}
      </View>
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} hitSlop={8} style={styles.sectionAction}>
          <Text style={styles.sectionActionText}>{actionLabel}</Text>
          <Ionicons name="chevron-forward" size={14} color={colors.peachDeep} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function Field({ label, hint, error, children, style }: { label: string; hint?: string; error?: string; children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.field, style]}>
      <View style={styles.fieldLabelRow}>
        <Text style={styles.fieldLabel}>{label}</Text>
        {hint ? <Text style={styles.fieldHint}>{hint}</Text> : null}
      </View>
      {children}
      {error ? <Text style={styles.fieldError}>{error}</Text> : null}
    </View>
  );
}

export function Input(props: TextInputProps & { error?: boolean }) {
  const { style, error, ...rest } = props;
  return <TextInput placeholderTextColor={colors.muted} selectionColor={colors.peach} {...rest} style={[styles.input, error && { borderColor: colors.danger }, style]} />;
}

export function SheetModal({ visible, onClose, title, children, footer, maxHeight = '92%' }: { visible: boolean; onClose: () => void; title: string; children: React.ReactNode; footer?: React.ReactNode; maxHeight?: ViewStyle['maxHeight'] }) {
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.modalRoot}>
        <Pressable accessibilityLabel="关闭弹窗" style={styles.backdrop} onPress={onClose} />
        <View style={[styles.sheet, shadow.float, { maxHeight }]}>
          <View style={styles.sheetHandle} />
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>{title}</Text>
            <IconButton name="close" onPress={onClose} label="关闭" backgroundColor={colors.bgDeep} size={19} />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.sheetContent}>
            {children}
          </ScrollView>
          {footer ? <View style={[styles.sheetFooter, shadow.float]}>{footer}</View> : null}
        </View>
      </View>
    </Modal>
  );
}

export function Divider() {
  return <View style={styles.divider} />;
}

export function EmptyState({ title, description, actionLabel, onAction, icon = 'sparkles-outline' }: { title: string; description: string; actionLabel?: string; onAction?: () => void; icon?: string }) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}><Ionicons name={icon as IconName} size={32} color={colors.peachDeep} /></View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyDescription}>{description}</Text>
      {actionLabel && onAction ? <PrimaryButton label={actionLabel} onPress={onAction} small style={{ marginTop: spacing.x4 }} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { flex: 1, backgroundColor: colors.bgDeep, alignItems: 'center' },
  screen: { flex: 1, width: '100%', maxWidth: 520, backgroundColor: colors.bg },
  text: { fontFamily: fonts.regular, color: colors.ink },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.x4 },
  pressed: { opacity: 0.86, transform: [{ scale: 0.975 }] },
  iconButton: { width: 44, height: 44, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  buttonWrap: { borderRadius: radius.pill },
  button: { minHeight: 54, borderRadius: radius.pill, paddingHorizontal: spacing.x6, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.x2 },
  buttonSmall: { minHeight: 44, paddingHorizontal: spacing.x4 },
  buttonText: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 16 },
  pill: { minHeight: 38, paddingHorizontal: 14, borderRadius: radius.pill, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 },
  pillText: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 13 },
  segment: { flexDirection: 'row', backgroundColor: colors.bgDeep, borderRadius: 16, padding: 4, gap: 3 },
  segmentItem: { flex: 1, minHeight: 38, borderRadius: 13, flexDirection: 'row', gap: 5, alignItems: 'center', justifyContent: 'center' },
  segmentSelected: { backgroundColor: colors.white },
  segmentText: { fontFamily: fonts.medium, color: colors.muted, fontSize: 13 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.x3, gap: spacing.x3 },
  sectionSub: { ...type.caption, marginTop: 2 },
  sectionAction: { flexDirection: 'row', alignItems: 'center', minHeight: 36 },
  sectionActionText: { color: colors.peachDeep, fontWeight: '700', fontSize: 13 },
  field: { marginBottom: spacing.x4 },
  fieldLabelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.x2 },
  fieldLabel: { fontFamily: fonts.bold, fontWeight: '700', color: colors.ink, fontSize: 14 },
  fieldHint: { ...type.caption },
  fieldError: { color: colors.danger, fontSize: 12, marginTop: 5 },
  input: { backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.line, borderRadius: radius.md, minHeight: 52, paddingHorizontal: spacing.x4, color: colors.ink, fontFamily: fonts.medium, fontSize: 16 },
  modalRoot: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  backdrop: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(45,36,31,0.42)' },
  sheet: { width: '100%', maxWidth: 520, backgroundColor: '#F4F3FF', borderTopLeftRadius: 32, borderTopRightRadius: 32, overflow: 'hidden' },
  sheetHandle: { width: 42, height: 5, borderRadius: 3, backgroundColor: colors.lineStrong, alignSelf: 'center', marginTop: 10 },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.x5, paddingTop: spacing.x3, paddingBottom: spacing.x3 },
  sheetTitle: { ...type.title, fontSize: 22 },
  sheetContent: { paddingHorizontal: spacing.x5, paddingBottom: 130 },
  sheetFooter: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(244,243,255,0.97)', paddingHorizontal: spacing.x5, paddingTop: spacing.x3, paddingBottom: 18 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.line, marginVertical: spacing.x3 },
  empty: { alignItems: 'center', paddingVertical: 38, paddingHorizontal: spacing.x6 },
  emptyIcon: { width: 72, height: 72, borderRadius: 26, backgroundColor: colors.peachSoft, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.x4, transform: [{ rotate: '-5deg' }] },
  emptyTitle: { ...type.section, textAlign: 'center' },
  emptyDescription: { ...type.body, color: colors.muted, textAlign: 'center', fontSize: 14, marginTop: spacing.x1 },
});



