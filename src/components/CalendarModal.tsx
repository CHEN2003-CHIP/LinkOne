import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, shadow, spacing } from '@/theme';
import { addMonths, dateKeyFromParts, daysInMonth, firstWeekday, formatFullDate, monthTitle, parseDateKey, toDateKey, WEEKDAYS_SHORT } from '@/domain/date';

export function CalendarModal({ visible, value, onClose, onSelect, title = '选择日期' }: { visible: boolean; value: string; onClose: () => void; onSelect: (dateKey: string) => void; title?: string }) {
  const initial = parseDateKey(value);
  const [view, setView] = useState({ year: initial.getFullYear(), monthIndex: initial.getMonth() });

  useEffect(() => {
    if (visible) {
      const date = parseDateKey(value);
      setView({ year: date.getFullYear(), monthIndex: date.getMonth() });
    }
  }, [visible, value]);

  const today = toDateKey();
  const total = daysInMonth(view.year, view.monthIndex);
  const offset = firstWeekday(view.year, view.monthIndex);
  const cells: (number | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: total }, (_, index) => index + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.root}>
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="关闭日期选择" />
        <View style={[styles.sheet, shadow.float]}>
          <View style={styles.handle} />
          <View style={styles.titleRow}>
            <View>
              <Text style={styles.title}>{title}</Text>
              <Text style={styles.selected}>{formatFullDate(value)}</Text>
            </View>
            <Pressable onPress={onClose} style={styles.close} accessibilityLabel="关闭"><Ionicons name="close" size={20} color={colors.ink} /></Pressable>
          </View>
          <View style={styles.monthRow}>
            <Pressable accessibilityLabel="上个月" onPress={() => setView((current) => addMonths(current.year, current.monthIndex, -1))} style={styles.arrow}><Ionicons name="chevron-back" size={21} color={colors.ink} /></Pressable>
            <Text style={styles.month}>{monthTitle(view.year, view.monthIndex)}</Text>
            <Pressable accessibilityLabel="下个月" onPress={() => setView((current) => addMonths(current.year, current.monthIndex, 1))} style={styles.arrow}><Ionicons name="chevron-forward" size={21} color={colors.ink} /></Pressable>
          </View>
          <View style={styles.weekRow}>{WEEKDAYS_SHORT.map((day) => <Text key={day} style={styles.weekday}>{day}</Text>)}</View>
          <View style={styles.grid}>
            {cells.map((day, index) => {
              if (day === null) return <View key={`blank_${index}`} style={styles.cell} />;
              const key = dateKeyFromParts(view.year, view.monthIndex, day);
              const selected = key === value;
              const isToday = key === today;
              return (
                <View key={key} style={styles.cell}>
                  <Pressable accessibilityRole="button" accessibilityLabel={`${view.monthIndex + 1}月${day}日`} accessibilityState={{ selected }} onPress={() => { onSelect(key); onClose(); }} style={[styles.day, selected && styles.daySelected, isToday && !selected && styles.dayToday]}>
                    <Text style={[styles.dayText, selected && styles.dayTextSelected, isToday && !selected && { color: colors.peachDeep }]}>{day}</Text>
                    {isToday && !selected ? <View style={styles.todayDot} /> : null}
                  </Pressable>
                </View>
              );
            })}
          </View>
          <Pressable style={styles.todayButton} onPress={() => { onSelect(today); onClose(); }}><Ionicons name="sunny-outline" size={16} color={colors.peachDeep} /><Text style={styles.todayText}>选择今天</Text></Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  backdrop: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(45,36,31,0.4)' },
  sheet: { width: '100%', maxWidth: 520, backgroundColor: colors.surface, borderTopLeftRadius: 32, borderTopRightRadius: 32, paddingHorizontal: spacing.x5, paddingBottom: 24 },
  handle: { width: 42, height: 5, borderRadius: 3, backgroundColor: colors.lineStrong, alignSelf: 'center', marginTop: 10, marginBottom: 14 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontFamily: fonts.heavy, fontWeight: '800', fontSize: 22, color: colors.ink },
  selected: { fontFamily: fonts.medium, fontSize: 13, color: colors.muted, marginTop: 2 },
  close: { width: 42, height: 42, borderRadius: 15, backgroundColor: colors.bgDeep, alignItems: 'center', justifyContent: 'center' },
  monthRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.x5, marginBottom: spacing.x3 },
  month: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 17, color: colors.ink },
  arrow: { width: 44, height: 44, borderRadius: 16, backgroundColor: colors.bgDeep, alignItems: 'center', justifyContent: 'center' },
  weekRow: { flexDirection: 'row', marginBottom: 4 },
  weekday: { width: '14.2857%', textAlign: 'center', color: colors.muted, fontFamily: fonts.medium, fontSize: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '14.2857%', padding: 3, alignItems: 'center', justifyContent: 'center' },
  day: { width: 44, height: 44, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  daySelected: { backgroundColor: colors.peach },
  dayToday: { backgroundColor: colors.peachMist },
  dayText: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 15, color: colors.ink },
  dayTextSelected: { color: colors.white },
  todayDot: { position: 'absolute', bottom: 5, width: 4, height: 4, borderRadius: 2, backgroundColor: colors.peach },
  todayButton: { marginTop: spacing.x3, alignSelf: 'center', minHeight: 44, paddingHorizontal: 18, borderRadius: radius.pill, backgroundColor: colors.peachMist, flexDirection: 'row', alignItems: 'center', gap: 6 },
  todayText: { fontFamily: fonts.bold, fontWeight: '700', color: colors.peachDeep, fontSize: 13 },
});


