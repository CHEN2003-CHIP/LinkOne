import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { CelebrationBurst } from '@/components/CelebrationBurst';
import { SloshingWater } from '@/components/SloshingWater';
import { useToast } from '@/components/Toast';
import { IconButton, Input, Pill, PrimaryButton, Screen, SectionHeader, SheetModal } from '@/components/ui';
import { formatClock, toDateKey } from '@/domain/date';
import { recommendedWater, recentWaterDays, todayWaterTotal, waterProgress, waterStreak } from '@/domain/water';
import { useAppStore } from '@/store/AppStore';
import { colors, fonts, radius, shadow, spacing } from '@/theme';
import type { WaterLog } from '@/types';

const QUICK_CUPS = [200, 300, 500];

export default function WaterScreen() {
  const router = useRouter();
  const { show } = useToast();
  const { waterLogs, settings, addWater, deleteWater } = useAppStore();
  const [customOpen, setCustomOpen] = useState(false);
  const [customAmount, setCustomAmount] = useState('');
  const [error, setError] = useState('');
  const [burst, setBurst] = useState(false);
  const today = toDateKey();
  const drank = todayWaterTotal(waterLogs, today);
  const progress = waterProgress(drank, settings.waterGoal);
  const remaining = Math.max(0, settings.waterGoal - drank);
  const achieved = drank >= settings.waterGoal;
  const streak = waterStreak(waterLogs, settings.waterGoal, today);
  const week = useMemo(() => recentWaterDays(waterLogs, settings.waterGoal, today), [waterLogs, settings.waterGoal, today]);
  const todayLogs = useMemo(() => waterLogs.filter((log) => toDateKey(new Date(log.at)) === today).sort((a, b) => b.at.localeCompare(a.at)), [waterLogs, today]);
  const motivation = achieved ? '今日达标，妥妥为你鼓掌！' : progress >= 0.5 ? '已经过半啦，再喝几口就更棒' : progress > 0 ? '已经迈出补水第一步啦' : '第一杯水，给今天一个水润的开场';

  useEffect(() => {
    if (!burst) return;
    const timer = setTimeout(() => setBurst(false), 1400);
    return () => clearTimeout(timer);
  }, [burst]);

  const record = (amount: number, source: 'quick' | 'custom' = 'quick') => {
    if (!Number.isInteger(amount) || amount < 1 || amount > 2000) return;
    const wasAchieved = achieved;
    const reachesGoal = !wasAchieved && drank + amount >= settings.waterGoal;
    addWater(amount);
    if (Platform.OS !== 'web') {
      if (reachesGoal) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
      else void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    }
    if (reachesGoal) { setBurst(true); show('今日饮水目标达成，妥妥真棒！', 'success'); }
    else show(`记下一杯 ${amount} ml${source === 'custom' ? '，是喜欢的节奏' : ''}`, 'info');
  };

  const submitCustom = () => {
    const value = Number(customAmount);
    if (!Number.isInteger(value) || value < 1 || value > 2000) { setError('请输入 1–2000 之间的整数毫升数'); return; }
    record(value, 'custom');
    setCustomOpen(false);
    setCustomAmount('');
    setError('');
  };

  const undoLatest = () => {
    const latest = todayLogs[0];
    if (!latest) return;
    deleteWater(latest.id);
    show(`已撤销最近一杯 ${latest.amount} ml`, 'info');
  };

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}><Text style={styles.eyebrow}>HYDRATION / 喝水打卡</Text><Text style={styles.title}>今天，好好喝水。</Text><Text style={styles.subtitle}>倾斜手机，看看水面轻轻晃起来</Text></View>
          <IconButton name="options-outline" label="喝水目标与提醒设置" onPress={() => router.push('/settings' as never)} backgroundColor={colors.surface} color={colors.ink} />
        </View>

        <View style={{ position: 'relative', zIndex: 20 }}>
          <CelebrationBurst visible={burst} onDone={() => setBurst(false)} />
          <LinearGradient colors={['#B9B5FF', '#C7BFFF', '#D8C8FF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.hero, shadow.card]}>
            <View style={styles.heroGlow} /><View style={styles.heroDot} />
            <View style={styles.cup}><SloshingWater progress={progress} achieved={achieved} /></View>
            <View style={styles.readout}>
              <Text style={styles.readoutKicker}>TODAY / 今日饮水</Text>
              <Text style={styles.readoutNumber}>{drank}<Text style={styles.readoutUnit}> ml</Text></Text>
              <Text style={styles.readoutGoal}>目标 {settings.waterGoal} ml · 已完成 {Math.round((drank / settings.waterGoal) * 100)}%</Text>
              <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` }]} /></View>
              <Text style={styles.motivation}>{motivation}</Text>
            </View>
            <View style={styles.tiltHint}><Ionicons name="phone-portrait-outline" size={14} color={colors.ink} /><Text style={styles.tiltHintText}>倾斜手机 · 水面会跟着晃</Text></View>
          </LinearGradient>
        </View>

        <View style={styles.sectionHeader}><SectionHeader title="记一杯水" subtitle={settings.cupSize === 300 ? '300 ml 是你的常喝杯型' : `常喝杯型 ${settings.cupSize} ml`} /></View>
        <View style={styles.quickRow}>
          {QUICK_CUPS.map((amount) => {
            const chosen = amount === settings.cupSize;
            return (
              <Pressable key={amount} accessibilityRole="button" accessibilityLabel={`喝 ${amount} 毫升`} onPress={() => record(amount)} style={({ pressed }) => [styles.quickCup, shadow.soft, chosen && styles.quickCupChosen, pressed && styles.pressed]}>
                {chosen ? <View style={styles.favoriteTag}><Text style={styles.favoriteText}>常喝</Text></View> : null}
                <Text style={[styles.quickAmount, chosen && { color: colors.white }]}>{amount}</Text>
                <Text style={[styles.quickUnit, chosen && { color: 'rgba(255,255,255,0.72)' }]}>ml</Text>
              </Pressable>
            );
          })}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="自定义饮水量" onPress={() => { setCustomAmount(''); setError(''); setCustomOpen(true); }} style={({ pressed }) => [styles.customButton, shadow.soft, pressed && styles.pressed]}>
          <View style={styles.customIcon}><Ionicons name="add" size={19} color={colors.ink} /></View><Text style={styles.customText}>自定义饮水量</Text><Text style={styles.customHint}>1–2000 ml</Text><Ionicons name="chevron-forward" size={17} color={colors.ink} />
        </Pressable>

        <View style={styles.weekWrap}>
          <View style={styles.weekHeader}><View><Text style={styles.weekTitle}>最近 7 天</Text><Text style={styles.weekSub}>{streak > 0 ? `已经连续 ${streak} 天喝到目标啦` : '从今天开始，积累第一枚小水滴'}</Text></View><View style={styles.streakBadge}><Ionicons name="flame" size={15} color={colors.peachDeep} /><Text style={styles.streakText}>{streak} 天连胜</Text></View></View>
          <View style={styles.weekChart}>
            {week.map((day) => {
              const fill = Math.min(100, Math.max(8, day.total / settings.waterGoal * 100));
              return (
                <View key={day.dateKey} style={styles.weekDay}>
                  <Text style={[styles.weekMl, day.isToday && { color: colors.lavender, fontWeight: '800' }]}>{day.total > 0 ? day.total : '–'}</Text>
                  <View style={[styles.weekTrack, day.isToday && { backgroundColor: '#D8D5F4' }]}><View style={[styles.weekFill, { height: `${fill}%`, backgroundColor: day.isToday ? colors.lavender : day.achieved ? colors.peach : '#B5B3E4' }]} />{day.achieved ? <View style={styles.weekCheck}><Ionicons name="checkmark" size={10} color={colors.white} /></View> : null}</View>
                  <Text style={[styles.weekLabel, day.isToday && { color: colors.lavender, fontWeight: '800' }]}>{day.shortLabel}</Text>
                </View>
              );
            })}
          </View>
          <View style={styles.weekFooter}><Ionicons name={achieved ? 'checkmark-circle' : 'water-outline'} size={15} color={achieved ? colors.peachDeep : colors.lavender} /><Text style={styles.weekFooterText}>{achieved ? '今天也达标啦，连续纪录已更新' : `今天还差 ${remaining} ml，喝一杯就能继续向前`}</Text></View>
        </View>

        <View style={styles.logHeader}><View><Text style={styles.logTitle}>今天的喝水记录</Text><Text style={styles.logSub}>{todayLogs.length > 0 ? `共 ${todayLogs.length} 杯 · ${drank} ml` : '还没有记录，喝一口水再回来'}</Text></View>{todayLogs.length > 0 ? <Pressable accessibilityRole="button" onPress={undoLatest} style={styles.undoButton}><Ionicons name="arrow-undo-outline" size={14} color={colors.ink} /><Text style={styles.undoText}>撤销上一杯</Text></Pressable> : null}</View>
        {todayLogs.length === 0 ? <View style={[styles.emptyLog, shadow.soft]}><View style={styles.emptyLogIcon}><Ionicons name="water-outline" size={26} color={colors.mintDeep} /></View><Text style={styles.emptyLogText}>点上面的杯子，记下今天的第一口水</Text></View> : todayLogs.map((log) => <WaterRow key={log.id} log={log} onDelete={() => { deleteWater(log.id); show('已删除这条喝水记录', 'info'); }} />)}

        <Pressable accessibilityRole="button" accessibilityLabel="调整喝水目标和提醒" onPress={() => router.push('/settings' as never)} style={({ pressed }) => [styles.reminderCard, shadow.soft, pressed && styles.pressed]}>
          <View style={styles.reminderIcon}><Ionicons name="notifications-outline" size={21} color={colors.ink} /></View>
          <View style={{ flex: 1 }}><Text style={styles.reminderTitle}>让妥妥按时提醒你</Text><Text style={styles.reminderSub}>{settings.waterReminder ? `${settings.waterStart}–${settings.waterEnd} · 每 ${settings.waterInterval} 小时轻声提醒` : '提醒已关闭 · 点这里重新开启'}</Text></View>
          <Ionicons name="chevron-forward" size={18} color={colors.ink} />
        </Pressable>
      </ScrollView>

      <SheetModal visible={customOpen} onClose={() => setCustomOpen(false)} title="这一杯喝了多少？" footer={<PrimaryButton label="记下这一杯" tone="mint" icon="water-outline" onPress={submitCustom} />} maxHeight="78%">
        <Text style={styles.customIntro}>喝多少都算数，选一个接近的数或直接输入毫升数。</Text>
        <View style={styles.customAmountWrap}><Input value={customAmount} onChangeText={(value) => { setCustomAmount(value.replace(/[^0-9]/g, '').slice(0, 4)); setError(''); }} placeholder="0" keyboardType="number-pad" style={styles.customInput} error={Boolean(error)} autoFocus /><Text style={styles.customMl}>ml</Text></View>
        {error ? <Text style={styles.customError}>{error}</Text> : null}
        <View style={styles.customPresets}>{[100, 150, 250, 400, 600].map((value) => <Pill key={value} label={`${value} ml`} tone="mint" selected={customAmount === String(value)} onPress={() => { setCustomAmount(String(value)); setError(''); }} />)}</View>
        <View style={styles.weightTip}><Ionicons name="bulb-outline" size={16} color={colors.warning} /><Text style={styles.weightTipText}>参考建议：体重 {settings.weight ?? 50} kg × 30 ml ≈ {recommendedWater(settings.weight ?? 50)} ml/天。记得按运动量和天气灵活调整。</Text></View>
      </SheetModal>
    </Screen>
  );
}

function WaterRow({ log, onDelete }: { log: WaterLog; onDelete: () => void }) {
  return (
    <View style={[styles.logCard, shadow.soft]}>
      <View style={styles.logIcon}><Ionicons name="water" size={20} color={colors.mintDeep} /></View>
      <View style={{ flex: 1 }}><Text style={styles.logAmount}>喝了 {log.amount} ml</Text><Text style={styles.logTime}>{formatClock(log.at)} · 小口慢饮</Text></View>
      <Pressable accessibilityRole="button" accessibilityLabel={`删除 ${formatClock(log.at)} 的喝水记录`} hitSlop={5} onPress={onDelete} style={({ pressed }) => [styles.logDelete, pressed && { opacity: 0.65 }]}><Ionicons name="close" size={17} color={colors.inkSoft} /></Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.x5, paddingTop: spacing.x3, paddingBottom: 132 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: spacing.x4 },
  eyebrow: { fontFamily: fonts.bold, fontWeight: '800', fontSize: 10.5, color: '#5954C4', letterSpacing: 0.8, marginBottom: 3 },
  title: { fontFamily: fonts.heavy, fontWeight: '800', fontSize: 29, letterSpacing: -0.9, color: colors.ink },
  subtitle: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted, marginTop: 4 },
  hero: { height: 299, borderRadius: 34, overflow: 'hidden', marginBottom: spacing.x3 },
  heroGlow: { position: 'absolute', right: -54, top: -59, width: 185, height: 185, borderRadius: 94, backgroundColor: 'rgba(255,255,255,0.2)' },
  heroDot: { position: 'absolute', left: 156, bottom: 39, width: 24, height: 24, borderRadius: 7, backgroundColor: '#FFE38F', transform: [{ rotate: '-12deg' }] },
  cup: { position: 'absolute', left: 0, top: 18 },
  readout: { position: 'absolute', left: 181, right: 18, top: 42 },
  readoutKicker: { fontFamily: fonts.bold, fontWeight: '800', fontSize: 8.5, letterSpacing: 0.9, color: '#4D4A88' },
  readoutNumber: { fontFamily: fonts.heavy, fontWeight: '800', fontSize: 43, lineHeight: 48, letterSpacing: -1.9, color: colors.ink, marginTop: 9, fontVariant: ['tabular-nums'] },
  readoutUnit: { fontFamily: fonts.heavy, fontWeight: '800', fontSize: 14, letterSpacing: -0.15, color: '#535182' },
  readoutGoal: { fontFamily: fonts.medium, fontWeight: '600', fontSize: 10.2, lineHeight: 16, color: '#535182', marginTop: 6 },
  progressTrack: { height: 4, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.44)', overflow: 'hidden', marginTop: 10 },
  progressFill: { height: '100%', borderRadius: 3, backgroundColor: colors.ink },
  motivation: { fontFamily: fonts.medium, fontWeight: '600', fontSize: 10.2, lineHeight: 15.5, color: '#47447F', marginTop: 9 },
  tiltHint: { position: 'absolute', left: 22, bottom: 12, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.56)', paddingHorizontal: 11, paddingVertical: 6, borderRadius: radius.pill },
  tiltHintText: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 9.5, color: colors.ink },
  sectionHeader: { marginTop: 2 },
  quickRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  quickCup: { flex: 1, height: 70, borderRadius: 21, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  quickCupChosen: { backgroundColor: colors.ink },
  favoriteTag: { position: 'absolute', top: -8, right: 10, backgroundColor: colors.butter, borderRadius: radius.pill, paddingHorizontal: 7, paddingVertical: 3, zIndex: 3 },
  favoriteText: { fontFamily: fonts.bold, fontWeight: '800', fontSize: 8.5, color: colors.ink },
  quickAmount: { fontFamily: fonts.heavy, fontWeight: '800', fontSize: 21, lineHeight: 24, color: colors.ink, fontVariant: ['tabular-nums'] },
  quickUnit: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 10, color: colors.muted, marginTop: 1 },
  pressed: { opacity: 0.86, transform: [{ scale: 0.97 }] },
  customButton: { minHeight: 48, borderRadius: 18, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 11, marginBottom: spacing.x4 },
  customIcon: { width: 32, height: 32, borderRadius: 11, backgroundColor: colors.butter, alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  customText: { flex: 1, fontFamily: fonts.bold, fontWeight: '700', fontSize: 13, color: colors.ink },
  customHint: { fontFamily: fonts.regular, fontSize: 11, color: colors.muted, marginRight: 4 },
  weekWrap: { marginBottom: spacing.x5 },
  weekHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  weekTitle: { fontFamily: fonts.heavy, fontWeight: '800', fontSize: 17, color: colors.ink },
  weekSub: { fontFamily: fonts.regular, fontSize: 11.5, color: colors.muted, marginTop: 2 },
  streakBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.surface, paddingHorizontal: 9, paddingVertical: 6, borderRadius: radius.pill },
  streakText: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 10.5, color: colors.peachDeep },
  weekChart: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 16, paddingHorizontal: 2 },
  weekDay: { flex: 1, alignItems: 'center' },
  weekMl: { fontFamily: fonts.medium, fontSize: 9.5, color: colors.muted, marginBottom: 6, fontVariant: ['tabular-nums'] },
  weekTrack: { width: 23, height: 66, borderRadius: 12, backgroundColor: '#C6C5EF', overflow: 'hidden', justifyContent: 'flex-end' },
  weekFill: { width: '100%', borderRadius: 12 },
  weekCheck: { position: 'absolute', top: 5, alignSelf: 'center', width: 15, height: 15, borderRadius: 8, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  weekLabel: { fontFamily: fonts.medium, fontWeight: '600', fontSize: 11.5, color: colors.muted, marginTop: 6 },
  weekFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 12, paddingVertical: 8 },
  weekFooterText: { fontFamily: fonts.medium, fontWeight: '600', fontSize: 11, color: colors.inkSoft },
  logHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  logTitle: { fontFamily: fonts.heavy, fontWeight: '800', fontSize: 17, color: colors.ink },
  logSub: { fontFamily: fonts.regular, fontSize: 11.5, color: colors.muted, marginTop: 2 },
  undoButton: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 38, paddingHorizontal: 10, borderRadius: radius.pill, backgroundColor: colors.surface },
  undoText: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 11, color: colors.ink },
  logCard: { minHeight: 68, backgroundColor: colors.surface, borderRadius: 22, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 9 },
  logIcon: { width: 42, height: 42, borderRadius: 15, backgroundColor: colors.mintSoft, alignItems: 'center', justifyContent: 'center' },
  logAmount: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 14, color: colors.ink },
  logTime: { fontFamily: fonts.regular, fontSize: 11, color: colors.muted, marginTop: 2 },
  logDelete: { width: 38, height: 38, borderRadius: 14, backgroundColor: colors.bgDeep, alignItems: 'center', justifyContent: 'center' },
  emptyLog: { minHeight: 86, backgroundColor: colors.surface, borderRadius: 23, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 10, paddingHorizontal: 18 },
  emptyLogIcon: { width: 44, height: 44, borderRadius: 16, backgroundColor: colors.mintSoft, alignItems: 'center', justifyContent: 'center' },
  emptyLogText: { fontFamily: fonts.medium, fontSize: 12.5, color: colors.muted },
  reminderCard: { minHeight: 74, borderRadius: 25, backgroundColor: colors.surface, padding: 13, flexDirection: 'row', alignItems: 'center', gap: 11, marginTop: spacing.x3 },
  reminderIcon: { width: 44, height: 44, borderRadius: 16, backgroundColor: colors.butter, alignItems: 'center', justifyContent: 'center' },
  reminderTitle: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 14, color: colors.ink },
  reminderSub: { fontFamily: fonts.regular, fontSize: 11.5, color: colors.muted, marginTop: 3 },
  customIntro: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 20, color: colors.inkSoft, marginBottom: 14 },
  customAmountWrap: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  customInput: { flex: 1, minHeight: 68, fontFamily: fonts.heavy, fontWeight: '800', fontSize: 32, textAlign: 'center', color: colors.ink, backgroundColor: colors.surface, borderColor: colors.line },
  customMl: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 16, color: colors.muted },
  customError: { color: colors.danger, fontFamily: fonts.medium, fontSize: 12, marginTop: 7 },
  customPresets: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 15 },
  weightTip: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, backgroundColor: colors.warningSoft, borderRadius: 18, padding: 12, marginTop: 17 },
  weightTipText: { flex: 1, fontFamily: fonts.regular, fontSize: 11.5, lineHeight: 18, color: '#78510B' },
});

