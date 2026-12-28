import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Linking, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { ConfirmModal } from '@/components/ConfirmModal';
import { FloatingMascot } from '@/components/Mascot';
import { useToast } from '@/components/Toast';
import { IconButton, Input, Pill, PrimaryButton, Screen } from '@/components/ui';
import { expiryLeadOffsets } from '@/domain/inventory';
import { recommendedWater } from '@/domain/water';
import { countScheduledReminders, getNotificationAccess, NotificationAccess, requestNotificationAccess, syncScheduledReminders } from '@/services/notifications';
import { useAppStore } from '@/store/AppStore';
import { colors, fonts, radius, shadow, spacing } from '@/theme';

export default function SettingsScreen() {
  const router = useRouter();
  const { show } = useToast();
  const store = useAppStore();
  const { settings, items, updateSettings, resetDemo, clearAll } = store;
  const [access, setAccess] = useState<NotificationAccess>('undetermined');
  const [scheduledCount, setScheduledCount] = useState(0);
  const [weightText, setWeightText] = useState(settings.weight ? String(settings.weight) : '');
  const [confirm, setConfirm] = useState<'reset' | 'clear' | null>(null);

  const refreshNotificationState = useCallback(async () => {
    const nextAccess = await getNotificationAccess();
    setAccess(nextAccess);
    setScheduledCount(await countScheduledReminders());
  }, []);

  useEffect(() => { void refreshNotificationState(); }, [refreshNotificationState]);

  const askForNotifications = async () => {
    if (Platform.OS === 'web') { show('Web 预览不会发送系统通知，真机安装包会使用本地通知', 'info'); return; }
    if (access === 'denied') { void Linking.openSettings(); return; }
    const result = await requestNotificationAccess();
    setAccess(result);
    if (result === 'granted') {
      await syncScheduledReminders({ items, settings });
      show('系统通知已开启，妥妥会按时提醒你');
      setTimeout(() => { void refreshNotificationState(); }, 350);
    } else {
      show('还没有获得通知权限，可以稍后在系统设置中开启', 'warning');
    }
  };

  const toggleReminder = async (key: 'expiryReminder' | 'waterReminder', value: boolean) => {
    if (!value) {
      updateSettings({ [key]: false });
      show(key === 'expiryReminder' ? '到期提醒已关闭' : '喝水提醒已关闭', 'info');
      setTimeout(() => { void refreshNotificationState(); }, 950);
      return;
    }
    if (Platform.OS === 'web') {
      updateSettings({ [key]: true });
      show('已保存提醒偏好；Web 预览不会发送系统通知', 'info');
      return;
    }
    let nextAccess = access;
    if (nextAccess !== 'granted') {
      nextAccess = access === 'denied' ? 'denied' : await requestNotificationAccess();
      setAccess(nextAccess);
    }
    if (nextAccess !== 'granted') { show(access === 'denied' ? '通知权限已关闭，请点上方按钮去系统设置开启' : '需要允许通知，妥妥才能按时提醒你', 'warning'); return; }
    updateSettings({ [key]: true });
    show(key === 'expiryReminder' ? '到期提醒已开启，会优先提醒临期食物' : '喝水提醒已开启，会按你的时段轻声提醒');
    setTimeout(() => { void refreshNotificationState(); }, 1000);
  };

  const notificationLabel = Platform.OS === 'web'
    ? '预览模式 · 不发送系统通知'
    : access === 'granted'
      ? `已授权 · 已安排 ${scheduledCount} 个提醒`
      : access === 'denied' ? '尚未授权 · 请前往系统设置开启' : '尚未授权 · 点按按钮开启本地通知';
  const accessGranted = access === 'granted';

  const adjustGoal = (delta: number) => updateSettings({ waterGoal: Math.max(800, Math.min(5000, settings.waterGoal + delta)) });
  const applyWeight = () => {
    const weight = Number(weightText);
    if (!Number.isFinite(weight) || weight < 20 || weight > 300) { show('请输入 20–300 kg 之间的体重', 'warning'); return; }
    const goal = recommendedWater(weight);
    updateSettings({ weight, waterGoal: goal });
    show(`已按体重估算每日目标为 ${goal} ml`);
  };

  const adjustLeadDays = (delta: number) => updateSettings({ expiryLeadDays: Math.max(1, Math.min(30, settings.expiryLeadDays + delta)) });
  const adjustHour = (kind: 'start' | 'end', delta: number) => {
    const currentHour = Number((kind === 'start' ? settings.waterStart : settings.waterEnd).slice(0, 2));
    const startHour = Number(settings.waterStart.slice(0, 2));
    const endHour = Number(settings.waterEnd.slice(0, 2));
    if (kind === 'start') {
      const next = Math.max(5, Math.min(22, currentHour + delta));
      updateSettings({ waterStart: `${String(next).padStart(2, '0')}:00`, waterEnd: endHour <= next ? `${String(Math.min(23, next + 1)).padStart(2, '0')}:00` : settings.waterEnd });
    } else {
      const next = Math.max(startHour + 1, Math.min(23, currentHour + delta));
      updateSettings({ waterEnd: `${String(next).padStart(2, '0')}:00` });
    }
  };

  const performConfirmed = () => {
    if (confirm === 'reset') { resetDemo(); show('示例数据已经恢复啦'); }
    if (confirm === 'clear') { clearAll(); setWeightText(String(50)); show('本机记录已清空，可以重新开始啦', 'info'); }
    setConfirm(null);
  };

  const reminderOffsets = expiryLeadOffsets(settings.expiryLeadDays);
  const reminderCopy = reminderOffsets.map((offset) => offset === 0 ? '到期当天' : `提前 ${offset} 天`).join('、');

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <View style={styles.header}><IconButton name="chevron-back" label="返回" onPress={() => router.back()} /> <View style={{ flex: 1 }}><Text style={styles.title}>设置</Text><Text style={styles.subtitle}>把妥妥调成你喜欢的样子</Text></View><View style={{ width: 44 }} /></View>

        <LinearGradient colors={['#C9C4FF', '#DDD8FF', '#F1EDFF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.profile, shadow.soft]}>
          <View style={styles.profileOrb} />
          <View style={styles.profileMascot}><FloatingMascot mood="snack" size={102} /></View>
          <View style={{ flex: 1 }}><Text style={styles.profileSmall}>怎么称呼你呀</Text><Input value={settings.nickname} onChangeText={(value) => updateSettings({ nickname: value.slice(0, 12) || '妥妥' })} maxLength={12} style={styles.nameInput} /></View>
        </LinearGradient>

        <SectionLabel icon="notifications-outline" title="本机提醒" color={colors.peachDeep} />
        <View style={[styles.card, shadow.soft]}>
          <View style={styles.statusRow}><View style={[styles.statusIcon, { backgroundColor: accessGranted ? colors.leafSoft : Platform.OS === 'web' ? colors.skySoft : colors.warningSoft }]}><Ionicons name={accessGranted ? 'notifications' : Platform.OS === 'web' ? 'phone-portrait-outline' : 'notifications-off-outline'} size={21} color={accessGranted ? colors.leaf : Platform.OS === 'web' ? colors.sky : colors.warning} /></View><View style={{ flex: 1 }}><Text style={styles.rowTitle}>系统通知权限</Text><Text style={styles.rowSub}>{notificationLabel}</Text></View>{Platform.OS !== 'web' && !accessGranted ? <Pressable accessibilityRole="button" onPress={() => void askForNotifications()} style={styles.smallAction}><Text style={styles.smallActionText}>{access === 'denied' ? '去设置' : '开启'}</Text></Pressable> : null}</View>
          <View style={styles.divider} />
          {Platform.OS === 'web' ? <View style={styles.webNotice}><Ionicons name="information-circle-outline" size={16} color={colors.sky} /><Text style={styles.webNoticeText}>浏览器中仍可体验全部开关和提醒偏好；安装到 iOS / Android 后由系统本地通知送达，不需要联网。</Text></View> : null}

          <View style={styles.settingRow}><View style={[styles.rowIcon, { backgroundColor: colors.warningSoft }]}><Ionicons name="hourglass-outline" size={19} color={colors.warning} /></View><View style={{ flex: 1 }}><Text style={styles.rowTitle}>食物到期提醒</Text><Text style={styles.rowSub}>临期与到期当天 09:00 提醒</Text></View><Switch value={settings.expiryReminder} onValueChange={(value) => void toggleReminder('expiryReminder', value)} trackColor={{ false: colors.lineStrong, true: colors.peach }} thumbColor={colors.white} ios_backgroundColor={colors.lineStrong} /></View>
          {settings.expiryReminder ? <View style={styles.subControl}><View><Text style={styles.subLabel}>最多提前几天提醒</Text><Text style={styles.subHint}>将在{reminderCopy} 09:00 提醒</Text></View><View style={styles.stepper}><Pressable accessibilityRole="button" accessibilityLabel="减少提前天数" onPress={() => adjustLeadDays(-1)} style={styles.stepBtn}><Ionicons name="remove" size={18} color={colors.ink} /></Pressable><Text style={styles.stepValue}>{settings.expiryLeadDays}<Text style={styles.stepUnit}> 天</Text></Text><Pressable accessibilityRole="button" accessibilityLabel="增加提前天数" onPress={() => adjustLeadDays(1)} style={styles.stepBtn}><Ionicons name="add" size={18} color={colors.ink} /></Pressable></View></View> : null}

          <View style={styles.divider} />
          <View style={styles.settingRow}><View style={[styles.rowIcon, { backgroundColor: colors.mintSoft }]}><Ionicons name="water-outline" size={19} color={colors.mintDeep} /></View><View style={{ flex: 1 }}><Text style={styles.rowTitle}>喝水提醒</Text><Text style={styles.rowSub}>在清醒时段内轻声提醒，不打扰休息</Text></View><Switch value={settings.waterReminder} onValueChange={(value) => void toggleReminder('waterReminder', value)} trackColor={{ false: colors.lineStrong, true: colors.mint }} thumbColor={colors.white} ios_backgroundColor={colors.lineStrong} /></View>
          {settings.waterReminder ? (
            <View style={styles.subControlColumn}>
              <View style={styles.timeRow}>
                <View style={{ flex: 1 }}><Text style={styles.subLabel}>开始时间</Text><View style={styles.timeStepper}><Pressable accessibilityRole="button" accessibilityLabel="开始时间提前一小时" onPress={() => adjustHour('start', -1)} style={styles.stepBtn}><Ionicons name="remove" size={18} color={colors.ink} /></Pressable><Text style={styles.timeValue}>{settings.waterStart}</Text><Pressable accessibilityRole="button" accessibilityLabel="开始时间推后一小时" onPress={() => adjustHour('start', 1)} style={styles.stepBtn}><Ionicons name="add" size={18} color={colors.ink} /></Pressable></View></View>
                <View style={{ flex: 1 }}><Text style={styles.subLabel}>结束时间</Text><View style={styles.timeStepper}><Pressable accessibilityRole="button" accessibilityLabel="结束时间提前一小时" onPress={() => adjustHour('end', -1)} style={styles.stepBtn}><Ionicons name="remove" size={18} color={colors.ink} /></Pressable><Text style={styles.timeValue}>{settings.waterEnd}</Text><Pressable accessibilityRole="button" accessibilityLabel="结束时间推后一小时" onPress={() => adjustHour('end', 1)} style={styles.stepBtn}><Ionicons name="add" size={18} color={colors.ink} /></Pressable></View></View>
              </View>
              <Text style={[styles.subLabel, { marginTop: 12, marginBottom: 7 }]}>每隔多久提醒一次</Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>{[1, 2, 3].map((hours) => <Pill key={hours} label={`每 ${hours} 小时`} selected={settings.waterInterval === hours} onPress={() => updateSettings({ waterInterval: hours })} tone="mint" />)}</View>
            </View>
          ) : null}
        </View>

        <SectionLabel icon="water-outline" title="喝水目标" color={colors.mintDeep} />
        <View style={[styles.card, shadow.soft]}>
          <View style={styles.goalHero}><View><Text style={styles.goalLabel}>每日饮水目标</Text><Text style={styles.goalNumber}>{settings.waterGoal}<Text style={styles.goalUnit}> ml</Text></Text></View><View style={styles.goalStepper}><Pressable accessibilityRole="button" accessibilityLabel="目标减少100毫升" onPress={() => adjustGoal(-100)} style={styles.goalBtn}><Ionicons name="remove" size={21} color={colors.mintDeep} /></Pressable><Pressable accessibilityRole="button" accessibilityLabel="目标增加100毫升" onPress={() => adjustGoal(100)} style={styles.goalBtn}><Ionicons name="add" size={21} color={colors.mintDeep} /></Pressable></View></View>
          <View style={styles.goalRange}><View style={[styles.goalRangeFill, { width: `${((settings.waterGoal - 800) / 4200) * 100}%` }]} /></View><View style={styles.goalRangeLabels}><Text style={styles.rangeText}>800 ml</Text><Text style={styles.rangeText}>5000 ml</Text></View>
          <View style={styles.divider} />
          <Text style={styles.subLabel}>常喝杯型</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8, marginBottom: 15 }}>{[200, 300, 500].map((amount) => <Pill key={amount} label={`${amount} ml`} selected={settings.cupSize === amount} onPress={() => updateSettings({ cupSize: amount })} tone="mint" />)}</View>
          <View style={styles.divider} />
          <Text style={styles.subLabel}>按体重估算建议量</Text><Text style={styles.subHint}>体重（kg）× 30 ml，再取整到 100 ml；仅作日常参考。</Text>
          <View style={styles.weightRow}><View style={styles.weightInputWrap}><Input value={weightText} onChangeText={(value) => setWeightText(value.replace(/[^0-9.]/g, '').slice(0, 5))} keyboardType="decimal-pad" placeholder="50" style={{ paddingRight: 40 }} /><Text style={styles.kgText}>kg</Text></View><PrimaryButton label="帮我算一算" tone="mint" small onPress={applyWeight} style={{ flex: 1 }} /></View>
        </View>

        <SectionLabel icon="shield-checkmark-outline" title="数据与隐私" color="#8873D8" />
        <View style={[styles.card, shadow.soft]}>
          <View style={styles.privacyHero}><View style={styles.privacyIcon}><Ionicons name="lock-closed" size={22} color="#8873D8" /></View><View style={{ flex: 1 }}><Text style={styles.rowTitle}>只属于你的离线小账本</Text><Text style={styles.privacyText}>库存、账单、饮水和设置只保存在这台设备。没有账号、广告或上传，核心功能断网也能完整使用。</Text></View></View>
          <View style={styles.divider} />
          <Pressable accessibilityRole="button" onPress={() => setConfirm('reset')} style={({ pressed }) => [styles.dataRow, pressed && { opacity: 0.72 }]}><View style={[styles.rowIcon, { backgroundColor: colors.peachSoft }]}><Ionicons name="refresh-outline" size={19} color={colors.peachDeep} /></View><View style={{ flex: 1 }}><Text style={styles.rowTitle}>恢复示例数据</Text><Text style={styles.rowSub}>想重新体验时，用一组示例替换当前记录</Text></View><Ionicons name="chevron-forward" size={17} color={colors.lineStrong} /></Pressable>
          <View style={styles.divider} />
          <Pressable accessibilityRole="button" onPress={() => setConfirm('clear')} style={({ pressed }) => [styles.dataRow, pressed && { opacity: 0.72 }]}><View style={[styles.rowIcon, { backgroundColor: colors.dangerSoft }]}><Ionicons name="trash-outline" size={19} color={colors.danger} /></View><View style={{ flex: 1 }}><Text style={[styles.rowTitle, { color: colors.danger }]}>清空全部数据</Text><Text style={styles.rowSub}>从空白的货架、账本和水杯重新开始</Text></View><Ionicons name="chevron-forward" size={17} color={colors.lineStrong} /></Pressable>
        </View>

        <View style={styles.brand}><View style={styles.brandIcon}><Ionicons name="leaf" size={17} color={colors.peachDeep} /></View><Text style={styles.brandName}>妥妥 · 口袋生活管家</Text><Text style={styles.brandVersion}>Version 1.1.0 · Offline first · Made with care</Text></View>
      </ScrollView>

      <ConfirmModal visible={confirm !== null} title={confirm === 'clear' ? '清空所有生活记录？' : '恢复示例数据？'} message={confirm === 'clear' ? '库存、账单和饮水记录会被全部删除，且无法恢复；提醒与目标也会回到默认值。' : '当前的库存、账单、饮水记录和设置会被示例内容替换，方便重新体验全部功能。此操作无法撤销。'} confirmLabel={confirm === 'clear' ? '确认清空' : '恢复示例'} cancelLabel="先不操作" danger={confirm === 'clear'} onCancel={() => setConfirm(null)} onConfirm={performConfirmed} />
    </Screen>
  );
}

function SectionLabel({ icon, title, color }: { icon: keyof typeof Ionicons.glyphMap; title: string; color: string }) {
  return <View style={styles.sectionLabel}><View style={[styles.sectionIcon, { backgroundColor: `${color}1C` }]}><Ionicons name={icon} size={15} color={color} /></View><Text style={styles.sectionText}>{title}</Text></View>;
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.x5, paddingTop: spacing.x2, paddingBottom: 48 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: spacing.x4 },
  title: { fontFamily: fonts.heavy, fontWeight: '800', fontSize: 27, color: colors.ink, letterSpacing: -0.5 },
  subtitle: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted, marginTop: 1 },
  profile: { minHeight: 130, borderRadius: 30, padding: 17, flexDirection: 'row', alignItems: 'center', overflow: 'hidden', marginBottom: spacing.x4 },
  profileOrb: { position: 'absolute', right: -25, top: -45, width: 130, height: 130, borderRadius: 65, backgroundColor: 'rgba(255,255,255,0.32)' },
  profileMascot: { marginLeft: -10, marginRight: 7, marginTop: -10 },
  profileSmall: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 12, color: colors.peachDeep, marginBottom: 6 },
  nameInput: { backgroundColor: 'rgba(255,255,255,0.82)', borderColor: 'rgba(255,255,255,0.9)', fontFamily: fonts.heavy, fontWeight: '800', fontSize: 21 },
  sectionLabel: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 9, marginTop: 3, paddingHorizontal: 3 },
  sectionIcon: { width: 28, height: 28, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  sectionText: { fontFamily: fonts.bold, fontWeight: '800', fontSize: 14, color: colors.ink },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, paddingHorizontal: 15, paddingVertical: 4, marginBottom: spacing.x4 },
  statusRow: { minHeight: 70, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 9 },
  statusIcon: { width: 42, height: 42, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  rowTitle: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 14, color: colors.ink },
  rowSub: { fontFamily: fonts.regular, fontSize: 11.5, lineHeight: 17, color: colors.muted, marginTop: 2 },
  smallAction: { minHeight: 38, paddingHorizontal: 13, borderRadius: radius.pill, backgroundColor: colors.peachSoft, alignItems: 'center', justifyContent: 'center' },
  smallActionText: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 12, color: colors.peachDeep },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.line },
  webNotice: { flexDirection: 'row', alignItems: 'flex-start', gap: 7, backgroundColor: colors.skySoft, padding: 10, borderRadius: 15, marginBottom: 5, marginTop: 4 },
  webNoticeText: { flex: 1, fontFamily: fonts.regular, fontSize: 11, lineHeight: 17, color: '#39799F' },
  settingRow: { minHeight: 70, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 9 },
  rowIcon: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  subControl: { flexDirection: 'column', alignItems: 'stretch', backgroundColor: colors.bg, borderRadius: 18, padding: 11, marginBottom: 11 },
  subControlColumn: { backgroundColor: colors.bg, borderRadius: 18, padding: 12, marginBottom: 11 },
  subLabel: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 12.5, color: colors.ink },
  subHint: { fontFamily: fonts.regular, fontSize: 10.5, lineHeight: 16, color: colors.muted, marginTop: 2 },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 4, marginTop: 9 },
  stepBtn: { width: 38, height: 38, borderRadius: 13, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line },
  stepValue: { fontFamily: fonts.heavy, fontWeight: '800', fontSize: 17, color: colors.peachDeep, minWidth: 44, textAlign: 'center' },
  stepUnit: { fontFamily: fonts.medium, fontWeight: '600', fontSize: 11, color: colors.muted },
  timeRow: { flexDirection: 'row', gap: 9 },
  timeStepper: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 5 },
  timeValue: { fontFamily: fonts.heavy, fontWeight: '800', fontSize: 17, color: colors.mintDeep, minWidth: 62, textAlign: 'center', fontVariant: ['tabular-nums'] },
  goalHero: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 14 },
  goalLabel: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 12.5, color: colors.inkSoft },
  goalNumber: { fontFamily: fonts.heavy, fontWeight: '800', fontSize: 32, color: '#1F746A', letterSpacing: -0.7, marginTop: 1 },
  goalUnit: { fontFamily: fonts.bold, fontSize: 14, color: colors.mintDeep },
  goalStepper: { flexDirection: 'row', gap: 7 },
  goalBtn: { width: 44, height: 44, borderRadius: 16, backgroundColor: colors.mintSoft, alignItems: 'center', justifyContent: 'center' },
  goalRange: { height: 7, borderRadius: 4, backgroundColor: colors.bgDeep, overflow: 'hidden', marginTop: 9 },
  goalRangeFill: { height: '100%', borderRadius: 4, backgroundColor: colors.mint },
  goalRangeLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4, marginBottom: 8 },
  rangeText: { fontFamily: fonts.regular, fontSize: 9.5, color: colors.muted },
  weightRow: { flexDirection: 'row', gap: 9, alignItems: 'center', marginTop: 9, marginBottom: 14 },
  weightInputWrap: { width: 116, position: 'relative', justifyContent: 'center' },
  kgText: { position: 'absolute', right: 13, fontFamily: fonts.bold, fontWeight: '700', fontSize: 12, color: colors.muted },
  privacyHero: { flexDirection: 'row', alignItems: 'flex-start', gap: 11, paddingVertical: 15 },
  privacyIcon: { width: 44, height: 44, borderRadius: 16, backgroundColor: colors.lavenderSoft, alignItems: 'center', justifyContent: 'center' },
  privacyText: { fontFamily: fonts.regular, fontSize: 11.5, lineHeight: 18, color: colors.inkSoft, marginTop: 4 },
  dataRow: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 9 },
  brand: { alignItems: 'center', paddingVertical: 12 },
  brandIcon: { width: 38, height: 38, borderRadius: 14, backgroundColor: colors.peachSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 7 },
  brandName: { fontFamily: fonts.bold, fontWeight: '800', fontSize: 13, color: colors.inkSoft },
  brandVersion: { fontFamily: fonts.regular, fontSize: 10, color: colors.muted, marginTop: 4, letterSpacing: 0.3 },
});






