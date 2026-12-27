import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, shadow, spacing } from '@/theme';

export function ConfirmModal({ visible, title, message, confirmLabel = '确认', cancelLabel = '再想想', danger = false, onCancel, onConfirm }: {
  visible: boolean; title: string; message: string; confirmLabel?: string; cancelLabel?: string; danger?: boolean; onCancel: () => void; onConfirm: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onCancel}>
      <View style={styles.root}>
        <Pressable style={styles.backdrop} onPress={onCancel} accessibilityLabel="取消" />
        <View style={[styles.card, shadow.float]}>
          <View style={[styles.icon, { backgroundColor: danger ? colors.dangerSoft : colors.peachSoft }]}><Ionicons name={danger ? 'trash-outline' : 'help-outline'} size={26} color={danger ? colors.danger : colors.peachDeep} /></View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          <View style={styles.row}>
            <Pressable accessibilityRole="button" onPress={onCancel} style={({ pressed }) => [styles.button, styles.cancel, pressed && { opacity: 0.82 }]}><Text style={styles.cancelText}>{cancelLabel}</Text></Pressable>
            <Pressable accessibilityRole="button" onPress={onConfirm} style={({ pressed }) => [styles.button, { backgroundColor: danger ? colors.danger : colors.peach }, pressed && { opacity: 0.84 }]}><Text style={styles.confirmText}>{confirmLabel}</Text></Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.x6 },
  backdrop: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(45,36,31,0.46)' },
  card: { width: '100%', maxWidth: 350, backgroundColor: colors.surface, borderRadius: 30, padding: 24, alignItems: 'center' },
  icon: { width: 62, height: 62, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  title: { fontFamily: fonts.heavy, fontWeight: '800', fontSize: 20, color: colors.ink, textAlign: 'center' },
  message: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 22, color: colors.inkSoft, textAlign: 'center', marginTop: 8 },
  row: { flexDirection: 'row', gap: 10, marginTop: 22, alignSelf: 'stretch' },
  button: { flex: 1, minHeight: 48, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  cancel: { backgroundColor: colors.bgDeep },
  cancelText: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 14, color: colors.inkSoft },
  confirmText: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 14, color: colors.white },
});

