import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FloatingMascot } from '@/components/Mascot';
import { useToast } from '@/components/Toast';
import { IconButton, Input, Pill, PrimaryButton, Screen, SectionHeader, SheetModal } from '@/components/ui';
import { formatClock, toDateKey } from '@/domain/date';
import { recommendedWater, recentWaterDays, todayWaterTotal, waterProgress, waterStreak } from '@/domain/water';
import { useAppStore } from '@/store/AppStore';
import { colors, fonts, radius, shadow, spacing } from '@/theme';
import type { WaterLog } from '@/types';

const QUICK_CUPS = [
  { amount: 200, color: colors.sky, soft: colors.skySoft },
  { amount: 300, color: colors.mintDeep, soft: colors.mintSoft },
  { amount: 500, color: '#8873D8', soft: colors.lavenderSoft },
];

export default function WaterScreen() {
  const router = useRouter();
  const { show } = useToast();
  const { waterLogs, settings, addWater, deleteWater } = useAppStore();
  const [customOpen, setCustomOpen] = useState(false);
  const [customAmount, setCustomAmount] = useState('');
  const [error, setError] = useState('');
  const today = toDateKey();
  const drank = todayWaterTotal(waterLogs, today);
  const progress = waterProgress(drank, settings.waterGoal);
  const remaining = Math.max(0, settings.waterGoal - drank);
  const achieved = drank >= settings.waterGoal;
  const streak = waterStreak(waterLogs, settings.waterGoal, today);
  const week = useMemo(() => recentWaterDays(waterLogs, settings.waterGoal, today), [waterLogs, settings.waterGoal, today]);
  const todayLogs = useMemo(() => waterLogs.filter((log) => toDateKey(new Date(log.at)) === today).sort((a, b) => b.at.localeCompare(a.at)), [waterLogs, today]);

  const motivation = achieved ? '今日达标，满满为你鼓掌！' : progress >= 0.5 ? '已经过半啦，再喝几口就更棒' : progress > 0 ? '已经迈出补水第一步啦' : '第一杯水，轻轻唤醒身体吧';

  const record = (amount: number, source: 'quick' | 'custom' = 'quick') => {
    if (!Number.isInteger(amount) || amount < 1 || amount > 2000) return;
    const wasAchieved = achieved;
    addWater(amount);
    if (Platform.OS !== 'web') {
      if (!wasAchieved && drank + amount >= settings.waterGoal) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined); else void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    }
    if (!wasAchieved && drank + amount >= settings.waterGoal) show('今日饮水目标达成，咕嘟咕嘟真棒！', 'success');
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
          <View style={{ flex: 1 }}><Text style={styles.eyebrow}>HYDRATION · 水润小日常</Text><Text style={styles.title}>喝水小站</Text><Text style={styles.subtitle}>今天也慢慢喝，认真照顾自己</Text></View>
          <IconButton name="options-outline" label="喝水目标与提醒设置" onPress={() => router.push('/settings' as never)} backgroundColor={colors.mintSoft} color={colors.mintDeep} />
        </View>

        <LinearGradient colors={['#DDF7F1', '#EFFBF8', '#FFFDF9']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.hero, shadow.soft]}>
          <View style={styles.heroOrb} />
          <WaterCup progress={progress} achieved={achieved} />
          <View style={styles.heroInfo}>
            <View style={styles.liveTag}><View style={styles.liveDot} /><Text style={styles.liveTagText}>今日饮水</Text></View>
            <View style={styles.drankRow}><Text style={styles.drankNumber}>{drank}</Text><Text style={styles.drankUnit}>ml</Text></View>
            <Text style={styles.goalText}>目标 {settings.waterGoal} ml · 已完成 {Math.round((drank / settings.waterGoal) * 100)}%</Text>
            <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` }]} /></View>
            <Text style={styles.motivation}>{motivation}</Text>
          </View>
        </LinearGradient>

        {achieved ? (
          <LinearGradient colors={['#FFF0C9', '#FFF8E4']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.celebrate, shadow.soft]}>
            <View style={{ flex: 1 }}><View style={styles.celebrateTitleRow}><Ionicons name="sparkles" size={17} color={colors.butterDeep} /><Text style={styles.celebrateTitle}>今日饮水目标达成</Text></View><Text style={styles.celebrateText}>{drank > settings.waterGoal ? `还多喝了 ${drank - settings.waterGoal} ml，小身体谢谢你。` : '每一口都算数，今天的水分满格啦。'}</Text></View>
            <View style={styles.celebrateMascot}><FloatingMascot mood="celebrate" size={76} delay={120} /></View>
          </LinearGradient>
        ) : null}

        <View style={styles.sectionHeaderWrap}><SectionHeader title="记一杯水" subtitle={settings.cupSize === 300 ? '300 ml 是你的常喝杯型' : `常用杯型 ${settings.cupSize} ml，也可以选下面的快捷杯`} /></View>
        <View style={styles.quickRow}>
          {QUICK_CUPS.map((cup) => (
            <Pressable key={cup.amount} accessibilityRole="button" accessibilityLabel={`喝 ${cup.amount} 毫升`} onPress={() => record(cup.amount)} style={({ pressed }) => [styles.quickCup, shadow.soft, { backgroundColor: cup.soft }, pressed && styles.pressed]}>
              <View style={styles.dropIcon}><Ionicons name="water" size={25} color={cup.color} /></View>
              <Text style={[styles.quickAmount, { color: cup.color }]}>{cup.amount}</Text>
              <Text style={[styles.quickUnit, { color: cup.color }]}>ml</Text>
              {cup.amount === settings.cupSize ? <View style={styles.favoriteTag}><Text style={styles.favoriteText}>常喝</Text></View> : null}
            </Pressable>
          ))}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="自定义饮水量" onPress={() => { setCustomAmount(''); setError(''); setCustomOpen(true); }} style={({ pressed }) => [styles.customButton, pressed && styles.pressed]}>
          <View style={styles.customIcon}><Ionicons name="add" size={19} color={colors.mintDeep} /></View><Text style={styles.customText}>自定义饮水量</Text><Text style={styles.customHint}>1–2000 ml</Text><Ionicons name="chevron-forward" size={17} color={colors.mintDeep} />
        </Pressable>

        <View style={[styles.weekCard, shadow.card]}>
          <View style={styles.weekHeader}><View><Text style={styles.weekTitle}>最近 7 天</Text><Text style={styles.weekSub}>{streak > 0 ? `已经连续 ${streak} 天喝到目标啦` : '从今天开始，积累第一枚小水滴'}</Text></View><View style={styles.streakBadge}><Ionicons name="flame" size={15} color={colors.peachDeep} /><Text style={styles.streakText}>{streak} 天连胜</Text></View></View>
          <View style={styles.weekChart}>
            {week.map((day) => {
              const fill = Math.min(1, day.total / settings.waterGoal);
              return (
                <View key={day.dateKey} style={styles.weekDay}>
                  <Text style={[styles.weekMl, day.isToday && { color: colors.mintDeep, fontWeight: '800' }]}>{day.total > 0 ? day.total : '–'}</Text>
                  <View style={[styles.weekTrack, day.isToday && { backgroundColor: colors.mintSoft }]}>
                    <View style={[styles.weekFill, { height: `${Math.max(fill > 0 ? 12 : 0, fill * 100)}%`, backgroundColor: day.isToday ? colors.mint : day.achieved ? '#8ADBD0' : '#BFDCD8' }]} />
                    {day.achieved ? <View style={styles.weekCheck}><Ionicons name="checkmark" size={10} color={colors.white} /></View> : null}
                  </View>
                  <Text style={[styles.weekLabel, day.isToday && { color: colors.mintDeep, fontWeight: '800' }]}>{day.shortLabel}</Text>
                </View>
              );
            })}
          </View>
          <View style={styles.weekFooter}><Ionicons name={achieved ? 'checkmark-circle' : 'water-outline'} size={15} color={achieved ? colors.mintDeep : colors.muted} /><Text style={styles.weekFooterText}>{achieved ? '今天也达标啦，连续纪录已更新' : `今天还差 ${remaining} ml，喝一杯就能继续向前`}</Text></View>
        </View>

        <View style={styles.logHeader}><View><Text style={styles.logTitle}>今天的喝水记录</Text><Text style={styles.logSub}>{todayLogs.length > 0 ? `共 ${todayLogs.length} 杯 · ${drank} ml` : '还没有记录，喝一口水再回来'}</Text></View>{todayLogs.length > 0 ? <Pressable accessibilityRole="button" onPress={undoLatest} style={styles.undoButton}><Ionicons name="arrow-undo-outline" size={14} color={colors.mintDeep} /><Text style={styles.undoText}>撤销上一杯</Text></Pressable> : null}</View>
        {todayLogs.length === 0 ? <View style={[styles.emptyLog, shadow.soft]}><View style={styles.emptyLogIcon}><Ionicons name="water-outline" size={26} color={colors.mintDeep} /></View><Text style={styles.emptyLogText}>点上面的杯子，记下今天的第一口水</Text></View> : todayLogs.map((log) => <WaterRow key={log.id} log={log} onDelete={() => { deleteWater(log.id); show('已删除这条喝水记录', 'info'); }} />)}

        <Pressable accessibilityRole="button" accessibilityLabel="调整喝水目标和提醒" onPress={() => router.push('/settings' as never)} style={({ pressed }) => [styles.reminderCard, shadow.soft, pressed && styles.pressed]}>
          <View style={styles.reminderIcon}><Ionicons name="notifications-outline" size={21} color={colors.mintDeep} /></View>
          <View style={{ flex: 1 }}><Text style={styles.reminderTitle}>让满满按时提醒你</Text><Text style={styles.reminderSub}>{settings.waterReminder ? `${settings.waterStart}–${settings.waterEnd} · 每 ${settings.waterInterval} 小时轻声提醒` : '提醒已关闭 · 点这里重新开启'}</Text></View>
          <Ionicons name="chevron-forward" size={18} color={colors.mintDeep} />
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

function WaterCup({ progress, achieved }: { progress: number; achieved: boolean }) {
  const level = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(level, { toValue: Math.min(1, Math.max(0.015, progress)), duration: 720, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [level, progress]);
  const fillHeight = level.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  return (
    <View style={styles.cupScene}>
      <View style={styles.cupShadow} />
      <View style={styles.cupShell}>
        <Animated.View style={[styles.water, { height: fillHeight }]}>
          <View style={styles.waveOne} /><View style={styles.waveTwo} />
          <View style={[styles.bubble, { left: 20, bottom: 23, width: 8, height: 8 }]} /><View style={[styles.bubble, { right: 26, bottom: 43, width: 5, height: 5 }]} /><View style={[styles.bubble, { right: 19, bottom: 72, width: 10, height: 10 }]} />
        </Animated.View>
        <View style={styles.cupHighlight} />
        <View style={styles.cupFace}><View style={styles.cupEye} /><View style={styles.cupEye} /><View style={styles.cupSmile} /></View>
      </View>
      <View style={styles.cupRim} />
      <View style={styles.cupCheekLeft} /><View style={styles.cupCheekRight} />
      {achieved ? <View style={styles.achievedStar}><Ionicons name="star" size={19} color={colors.butterDeep} /></View> : null}
      <View style={styles.miniDrop}><Ionicons name="water" size={14} color={colors.sky} /></View>
    </View>
  );
}

function WaterRow({ log, onDelete }: { log: WaterLog; onDelete: () => void }) {
  return (
    <View style={[styles.logCard, shadow.soft]}>
      <View style={styles.logIcon}><Ionicons name="water" size={20} color={colors.mintDeep} /></View>
      <View style={{ flex: 1 }}><Text style={styles.logAmount}>喝了 {log.amount} ml</Text><Text style={styles.logTime}>{formatClock(log.at)} · 小口慢饮</Text></View>
      <Pressable accessibilityRole="button" accessibilityLabel={`删除 ${formatClock(log.at)} 的喝水记录`} hitSlop={5} onPress={onDelete} style={({ pressed }) => [styles.logDelete, pressed && { opacity: 0.65 }]}><Ionicons name="close" size={17} color={colors.muted} /></Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.x5, paddingTop: spacing.x3, paddingBottom: 132 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: spacing.x4 },
  eyebrow: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 11, color: colors.mintDeep, letterSpacing: 0.7, marginBottom: 2 },
  title: { fontFamily: fonts.heavy, fontWeight: '800', fontSize: 28, letterSpacing: -0.7, color: colors.ink },
  subtitle: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted, marginTop: 3 },
  hero: { borderRadius: 32, minHeight: 226, padding: 17, flexDirection: 'row', alignItems: 'center', overflow: 'hidden', marginBottom: spacing.x4 },
  heroOrb: { position: 'absolute', right: -45, top: -60, width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(85,199,184,0.11)' },
  cupScene: { width: 136, height: 190, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 2 },
  cupShadow: { position: 'absolute', bottom: -3, width: 108, height: 17, borderRadius: 10, backgroundColor: 'rgba(42,136,130,0.14)' },
  cupShell: { width: 122, height: 166, borderRadius: 23, borderBottomLeftRadius: 40, borderBottomRightRadius: 40, borderWidth: 3.5, borderColor: '#78CEC6', backgroundColor: 'rgba(255,255,255,0.56)', overflow: 'hidden', position: 'relative' },
  water: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: '#6DD4D0', overflow: 'hidden' },
  waveOne: { position: 'absolute', top: -11, left: -15, width: 90, height: 23, borderRadius: 50, backgroundColor: '#8AE2DC' },
  waveTwo: { position: 'absolute', top: -8, right: -20, width: 80, height: 20, borderRadius: 50, backgroundColor: '#79DAD5' },
  bubble: { position: 'absolute', borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.35)' },
  cupHighlight: { position: 'absolute', left: 14, top: 21, width: 7, height: 50, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.68)', transform: [{ rotate: '4deg' }] },
  cupFace: { position: 'absolute', left: 0, right: 0, top: 66, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 17 },
  cupEye: { width: 5.5, height: 7, borderRadius: 4, backgroundColor: '#356E6D' },
  cupSmile: { position: 'absolute', top: 12, width: 13, height: 8, borderBottomWidth: 2.3, borderLeftWidth: 1.2, borderRightWidth: 1.2, borderColor: '#356E6D', borderBottomLeftRadius: 11, borderBottomRightRadius: 11 },
  cupRim: { position: 'absolute', top: 20, width: 133, height: 15, borderRadius: 9, backgroundColor: '#F7FFFF', borderWidth: 3, borderColor: '#78CEC6' },
  cupCheekLeft: { position: 'absolute', top: 120, left: 23, width: 13, height: 7, borderRadius: 6, backgroundColor: 'rgba(255,139,139,0.42)' },
  cupCheekRight: { position: 'absolute', top: 120, right: 23, width: 13, height: 7, borderRadius: 6, backgroundColor: 'rgba(255,139,139,0.42)' },
  achievedStar: { position: 'absolute', right: -1, top: 3, width: 36, height: 36, borderRadius: 14, backgroundColor: colors.butterSoft, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '8deg' }] },
  miniDrop: { position: 'absolute', left: -3, top: 27, width: 31, height: 31, borderRadius: 12, backgroundColor: colors.skySoft, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-9deg' }] },
  heroInfo: { flex: 1, marginLeft: 5, zIndex: 2 },
  liveTag: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.72)', paddingHorizontal: 9, paddingVertical: 4, borderRadius: radius.pill },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.mint },
  liveTagText: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 10.5, color: colors.mintDeep },
  drankRow: { flexDirection: 'row', alignItems: 'baseline', marginTop: 7 },
  drankNumber: { fontFamily: fonts.heavy, fontWeight: '800', fontSize: 38, letterSpacing: -1.3, color: '#1E6F69', fontVariant: ['tabular-nums'] },
  drankUnit: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 15, color: colors.mintDeep, marginLeft: 4 },
  goalText: { fontFamily: fonts.medium, fontWeight: '600', fontSize: 11.5, color: colors.mintDeep, marginTop: 0 },
  progressTrack: { height: 8, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.8)', overflow: 'hidden', marginTop: 10 },
  progressFill: { height: '100%', borderRadius: 5, backgroundColor: colors.mint },
  motivation: { fontFamily: fonts.medium, fontWeight: '600', fontSize: 11.5, lineHeight: 17, color: colors.inkSoft, marginTop: 8 },
  celebrate: { borderRadius: radius.lg, padding: 15, flexDirection: 'row', alignItems: 'center', marginBottom: spacing.x4 },
  celebrateTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  celebrateTitle: { fontFamily: fonts.bold, fontWeight: '800', fontSize: 15, color: '#8A6021' },
  celebrateText: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 18, color: '#9A7135', marginTop: 4 },
  celebrateMascot: { marginTop: -16, marginBottom: -15, marginRight: -5 },
  sectionHeaderWrap: { marginTop: 2 },
  quickRow: { flexDirection: 'row', gap: 9, marginBottom: 10 },
  quickCup: { flex: 1, minHeight: 112, borderRadius: 25, alignItems: 'center', justifyContent: 'center', paddingVertical: 11, position: 'relative', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.72)' },
  dropIcon: { width: 36, height: 36, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.62)', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  quickAmount: { fontFamily: fonts.heavy, fontWeight: '800', fontSize: 23, lineHeight: 26, fontVariant: ['tabular-nums'] },
  quickUnit: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 10.5 },
  favoriteTag: { position: 'absolute', top: 7, right: 7, backgroundColor: 'rgba(255,255,255,0.8)', paddingHorizontal: 6, paddingVertical: 2, borderRadius: radius.pill },
  favoriteText: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 8.5, color: colors.mintDeep },
  customButton: { minHeight: 52, borderRadius: 18, backgroundColor: colors.mintMist, borderWidth: 1, borderColor: '#C8EEE8', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 11, marginBottom: spacing.x5 },
  customIcon: { width: 32, height: 32, borderRadius: 11, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  customText: { flex: 1, fontFamily: fonts.bold, fontWeight: '700', fontSize: 13, color: colors.mintDeep },
  customHint: { fontFamily: fonts.regular, fontSize: 11, color: colors.muted, marginRight: 4 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.975 }] },
  weekCard: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: 16, marginBottom: spacing.x5 },
  weekHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  weekTitle: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 17, color: colors.ink },
  weekSub: { fontFamily: fonts.regular, fontSize: 11.5, color: colors.muted, marginTop: 2 },
  streakBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.peachSoft, paddingHorizontal: 9, paddingVertical: 6, borderRadius: radius.pill },
  streakText: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 10.5, color: colors.peachDeep },
  weekChart: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 16, paddingHorizontal: 2 },
  weekDay: { flex: 1, alignItems: 'center' },
  weekMl: { fontFamily: fonts.medium, fontSize: 9.5, color: colors.muted, marginBottom: 6, fontVariant: ['tabular-nums'] },
  weekTrack: { width: 23, height: 66, borderRadius: 12, backgroundColor: colors.bgDeep, overflow: 'hidden', justifyContent: 'flex-end' },
  weekFill: { width: '100%', borderRadius: 12 },
  weekCheck: { position: 'absolute', top: 5, alignSelf: 'center', width: 15, height: 15, borderRadius: 8, backgroundColor: colors.mintDeep, alignItems: 'center', justifyContent: 'center' },
  weekLabel: { fontFamily: fonts.medium, fontWeight: '600', fontSize: 11.5, color: colors.muted, marginTop: 6 },
  weekFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: colors.bg, borderRadius: 14, paddingVertical: 8, marginTop: 13 },
  weekFooterText: { fontFamily: fonts.medium, fontSize: 11, color: colors.inkSoft },
  logHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  logTitle: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 17, color: colors.ink },
  logSub: { fontFamily: fonts.regular, fontSize: 11.5, color: colors.muted, marginTop: 2 },
  undoButton: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 38, paddingHorizontal: 9, borderRadius: radius.pill, backgroundColor: colors.mintSoft },
  undoText: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 11, color: colors.mintDeep },
  logCard: { minHeight: 68, backgroundColor: colors.surface, borderRadius: 21, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 9 },
  logIcon: { width: 42, height: 42, borderRadius: 15, backgroundColor: colors.mintSoft, alignItems: 'center', justifyContent: 'center' },
  logAmount: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 14, color: colors.ink },
  logTime: { fontFamily: fonts.regular, fontSize: 11, color: colors.muted, marginTop: 2 },
  logDelete: { width: 38, height: 38, borderRadius: 14, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  emptyLog: { minHeight: 86, backgroundColor: colors.surface, borderRadius: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 10, paddingHorizontal: 18 },
  emptyLogIcon: { width: 44, height: 44, borderRadius: 16, backgroundColor: colors.mintSoft, alignItems: 'center', justifyContent: 'center' },
  emptyLogText: { fontFamily: fonts.medium, fontSize: 12.5, color: colors.muted },
  reminderCard: { minHeight: 74, borderRadius: radius.lg, backgroundColor: colors.mintMist, padding: 13, flexDirection: 'row', alignItems: 'center', gap: 11, marginTop: spacing.x3, borderWidth: 1, borderColor: '#D2F0EB' },
  reminderIcon: { width: 44, height: 44, borderRadius: 16, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  reminderTitle: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 14, color: '#1F6C65' },
  reminderSub: { fontFamily: fonts.regular, fontSize: 11.5, color: colors.mintDeep, marginTop: 3 },
  customIntro: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 20, color: colors.inkSoft, marginBottom: 14 },
  customAmountWrap: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  customInput: { flex: 1, minHeight: 68, fontFamily: fonts.heavy, fontWeight: '800', fontSize: 32, textAlign: 'center', color: '#1F746A', backgroundColor: colors.mintMist, borderColor: '#BCE8E1' },
  customMl: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 16, color: colors.mintDeep },
  customError: { color: colors.danger, fontFamily: fonts.medium, fontSize: 12, marginTop: 7 },
  customPresets: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 15 },
  weightTip: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, backgroundColor: colors.warningSoft, borderRadius: 18, padding: 12, marginTop: 17 },
  weightTipText: { flex: 1, fontFamily: fonts.regular, fontSize: 11.5, lineHeight: 18, color: '#8A622F' },
});


