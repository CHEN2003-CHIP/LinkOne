import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FloatingMascot } from '@/components/Mascot';
import { SnackIcon } from '@/components/SnackIcon';
import { Card, IconButton, Screen, SectionHeader } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { formatDateWithWeekday, greetingForHour } from '@/domain/date';
import { formatMoney, monthlyExpenseTrend } from '@/domain/finance';
import { expiringCount, expiryCopy, urgentItems } from '@/domain/inventory';
import { todayWaterTotal, waterProgress } from '@/domain/water';
import { useAppStore } from '@/store/AppStore';
import { colors, fonts, radius, shadow, spacing } from '@/theme';

export default function TodayScreen() {
  const router = useRouter();
  const { show } = useToast();
  const store = useAppStore();
  const { items, transactions, waterLogs, settings, addWater } = store;
  const now = new Date();
  const today = toToday(now);
  const urgent = urgentItems(items, today);
  const alerts = expiringCount(items, today);
  const todayExpenses = transactions.filter((item) => item.type === 'expense' && item.date === today);
  const spentToday = todayExpenses.reduce((sum, item) => sum + item.amount, 0);
  const drank = todayWaterTotal(waterLogs, today);
  const progress = waterProgress(drank, settings.waterGoal);
  const trend = monthlyExpenseTrend(transactions, now.getFullYear(), now.getMonth()).slice(Math.max(0, now.getDate() - 7), now.getDate());
  const maxTrend = Math.max(...trend, 1);

  const addCup = () => {
    addWater(settings.cupSize || 300);
    show(`咕嘟！记下一杯 ${settings.cupSize || 300} ml`, 'info');
  };

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.date}>{formatDateWithWeekday(today)}</Text>
            <Text style={styles.greeting}>{greetingForHour(now.getHours())}，{settings.nickname}</Text>
          </View>
          <IconButton name="settings-outline" label="打开设置" onPress={() => router.push('/settings' as never)} backgroundColor={colors.white} />
        </View>

        <LinearGradient colors={['#FFE3D2', '#FFF1E5', '#FFF8EF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.hero, shadow.soft]}>
          <View style={styles.heroCopy}>
            <View style={styles.heroTag}><Ionicons name="sparkles" size={13} color={colors.peachDeep} /><Text style={styles.heroTagText}>今日小满签</Text></View>
            <Text style={styles.heroTitle}>把小小的日子{`\n`}过得有滋有味</Text>
            <Text style={styles.heroSub}>满满陪你照顾胃、钱包和身体</Text>
          </View>
          <View style={styles.heroMascot}><FloatingMascot mood="hello" size={136} /></View>
          <View style={styles.heroOrbOne} /><View style={styles.heroOrbTwo} />
        </LinearGradient>

        {urgent.length > 0 ? (
          <Pressable accessibilityRole="button" accessibilityLabel="查看临期食物" onPress={() => router.push('/shelf' as never)} style={({ pressed }) => [styles.alert, shadow.soft, pressed && styles.pressed]}>
            <View style={styles.alertIcon}><Ionicons name="time-outline" size={22} color={colors.warning} /></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.alertTitle}>{urgent.some((item) => item.expiryDate < today) ? '有食物在等你优先处理' : `${urgent.length} 样美味要优先吃掉啦`}</Text>
              <Text style={styles.alertBody} numberOfLines={1}>{urgent[0].name} · {expiryCopy(urgent[0], today)}{urgent.length > 1 ? `，另有 ${urgent.length - 1} 样` : ''}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.warning} />
          </Pressable>
        ) : (
          <View style={[styles.allGood, shadow.soft]}><View style={styles.allGoodIcon}><Ionicons name="leaf-outline" size={18} color={colors.leaf} /></View><Text style={styles.allGoodText}>货架状态很棒，满满帮你看着呢</Text></View>
        )}

        <View style={styles.sectionTop}>
          <SectionHeader title="今天的小日子" subtitle={alerts > 0 ? `${alerts} 样食物在 7 天内到期` : '慢慢来，把今天过舒服'} />
        </View>

        <View style={styles.grid}>
          <Pressable accessibilityRole="button" accessibilityLabel="查看本月账本" onPress={() => router.push('/ledger' as never)} style={({ pressed }) => [styles.statCard, shadow.card, pressed && styles.pressed]}>
            <View style={styles.statTop}><View style={[styles.statIcon, { backgroundColor: colors.peachSoft }]}><Ionicons name="wallet-outline" size={19} color={colors.peachDeep} /></View><Text style={styles.statLabel}>今日支出</Text></View>
            <Text style={styles.money}><Text style={styles.moneySymbol}>¥</Text>{formatMoney(spentToday, { symbol: false, decimals: true })}</Text>
            <View style={styles.spendFooter}>
              <Text style={styles.statHint}>{todayExpenses.length} 笔支出</Text>
              <View style={styles.bars}>{trend.map((value, index) => <View key={index} style={[styles.bar, { height: 4 + Math.max(4, (value / maxTrend) * 26), backgroundColor: index === trend.length - 1 ? colors.peach : '#FFD6C3' }]} />)}</View>
            </View>
          </Pressable>

          <Pressable accessibilityRole="button" accessibilityLabel="查看今日饮水" onPress={() => router.push('/water' as never)} style={({ pressed }) => [styles.statCard, shadow.card, { backgroundColor: colors.mintSoft }, pressed && styles.pressed]}>
            <View style={styles.statTop}><View style={[styles.statIcon, { backgroundColor: 'rgba(255,255,255,0.72)' }]}><Ionicons name="water" size={19} color={colors.mintDeep} /></View><Text style={[styles.statLabel, { color: colors.mintDeep }]}>今天喝水</Text></View>
            <Text style={[styles.money, { color: '#1E716A' }]}>{drank}<Text style={[styles.moneySymbol, { color: colors.mintDeep }]}> ml</Text></Text>
            <View style={styles.waterFoot}>
              <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` }]} /></View>
              <Text style={styles.statHint}>{Math.round(progress * 100)}% · 目标 {settings.waterGoal}</Text>
            </View>
          </Pressable>
        </View>

        <Card style={styles.shelfPulse} onPress={() => router.push('/shelf' as never)} accessibilityLabel="打开零食货架">
          <View style={styles.pulseHeader}><View><Text style={styles.pulseTitle}>货架小报</Text><Text style={styles.pulseSub}>库存 {items.filter((item) => !item.finishedAt && item.quantity > 0).length} 样 · {alerts} 样需留意</Text></View><View style={styles.pulseArrow}><Ionicons name="arrow-forward" size={18} color={colors.peachDeep} /></View></View>
          <View style={styles.pulseIcons}>
            {items.filter((item) => !item.finishedAt && item.quantity > 0).slice(0, 5).map((item) => (
              <View key={item.id} style={styles.pulseItem}>
                <View style={[styles.pulseBubble, { backgroundColor: item.expiryDate <= today ? colors.dangerSoft : colors.butterSoft }]}>
                  <SnackIcon icon={item.icon} size={34} />
                </View>
                <Text numberOfLines={1} style={styles.pulseName}>{item.name}</Text>
              </View>
            ))}
          </View>
        </Card>

        <Text style={styles.quickTitle}>随手记一下</Text>
        <View style={styles.quickRow}>
          <QuickAction icon="create-outline" label="记一笔" tint={colors.peach} soft={colors.peachSoft} onPress={() => router.push('/ledger?add=1' as never)} />
          <QuickAction icon="basket-outline" label="添零食" tint={colors.warning} soft={colors.butterSoft} onPress={() => router.push('/shelf?add=1' as never)} />
          <QuickAction icon="water-outline" label="喝一杯" tint={colors.mintDeep} soft={colors.mintSoft} onPress={addCup} />
        </View>
      </ScrollView>
    </Screen>
  );
}

function QuickAction({ icon, label, tint, soft, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; tint: string; soft: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.quick, pressed && styles.pressed]}>
      <View style={[styles.quickIcon, { backgroundColor: soft }]}><Ionicons name={icon} size={24} color={tint} /></View>
      <Text style={styles.quickLabel}>{label}</Text>
    </Pressable>
  );
}

function toToday(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.x5, paddingTop: spacing.x3, paddingBottom: 132 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.x4 },
  date: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 13, color: colors.peachDeep, marginBottom: 2 },
  greeting: { fontFamily: fonts.heavy, fontWeight: '800', fontSize: 28, letterSpacing: -0.7, color: colors.ink },
  hero: { minHeight: 184, borderRadius: 32, padding: spacing.x5, overflow: 'hidden', marginBottom: spacing.x4 },
  heroCopy: { width: '67%', zIndex: 2 },
  heroTag: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(255,255,255,0.72)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill, marginBottom: 12 },
  heroTagText: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 11, color: colors.peachDeep },
  heroTitle: { fontFamily: fonts.heavy, fontWeight: '800', fontSize: 23, lineHeight: 30, color: colors.ink, letterSpacing: -0.4 },
  heroSub: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 18, color: colors.inkSoft, marginTop: 8 },
  heroMascot: { position: 'absolute', right: 0, bottom: -5 },
  heroOrbOne: { position: 'absolute', right: -25, top: -30, width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(255,255,255,0.34)' },
  heroOrbTwo: { position: 'absolute', right: 55, bottom: -45, width: 90, height: 90, borderRadius: 45, backgroundColor: 'rgba(255,209,168,0.30)' },
  alert: { backgroundColor: colors.warningSoft, borderRadius: radius.lg, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: spacing.x5, borderWidth: 1, borderColor: '#FFE1B8' },
  alertIcon: { width: 44, height: 44, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.74)', alignItems: 'center', justifyContent: 'center' },
  alertTitle: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 14, color: colors.ink },
  alertBody: { fontFamily: fonts.regular, fontSize: 12, color: colors.warning, marginTop: 3 },
  allGood: { backgroundColor: colors.leafSoft, borderRadius: radius.lg, padding: 13, flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: spacing.x5 },
  allGoodIcon: { width: 34, height: 34, borderRadius: 12, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  allGoodText: { fontFamily: fonts.medium, fontSize: 13, color: '#397B55', fontWeight: '600' },
  sectionTop: { marginTop: 2 },
  grid: { flexDirection: 'row', gap: 12, marginBottom: 14 },
  statCard: { flex: 1, minHeight: 154, borderRadius: radius.lg, padding: 15, backgroundColor: colors.surface },
  statTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statIcon: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  statLabel: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 13, color: colors.inkSoft },
  money: { fontFamily: fonts.heavy, fontWeight: '800', fontSize: 25, color: colors.ink, marginTop: 13, letterSpacing: -0.7, fontVariant: ['tabular-nums'] },
  moneySymbol: { fontSize: 15, color: colors.peachDeep, fontWeight: '800' },
  spendFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 9 },
  statHint: { fontFamily: fonts.regular, fontSize: 11, color: colors.muted, marginTop: 5 },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: 32 },
  bar: { width: 5, borderRadius: 3 },
  waterFoot: { marginTop: 8 },
  progressTrack: { height: 7, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.8)', overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4, backgroundColor: colors.mint },
  shelfPulse: { marginBottom: spacing.x5, padding: 16 },
  pulseHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pulseTitle: { fontFamily: fonts.bold, fontSize: 16, fontWeight: '700', color: colors.ink },
  pulseSub: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted, marginTop: 2 },
  pulseArrow: { width: 36, height: 36, borderRadius: 13, backgroundColor: colors.peachMist, alignItems: 'center', justifyContent: 'center' },
  pulseIcons: { flexDirection: 'row', gap: 11, marginTop: 15 },
  pulseItem: { flex: 1, alignItems: 'center', minWidth: 0 },
  pulseBubble: { width: 46, height: 46, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  pulseName: { fontFamily: fonts.medium, fontWeight: '600', fontSize: 10, color: colors.inkSoft, marginTop: 6, maxWidth: '100%' },
  quickTitle: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 16, color: colors.ink, marginBottom: 10 },
  quickRow: { flexDirection: 'row', gap: 12 },
  quick: { flex: 1, alignItems: 'center', backgroundColor: colors.surface, paddingVertical: 13, borderRadius: radius.lg },
  quickIcon: { width: 46, height: 46, borderRadius: 17, alignItems: 'center', justifyContent: 'center', marginBottom: 7 },
  quickLabel: { fontFamily: fonts.bold, fontSize: 13, fontWeight: '700', color: colors.ink },
  pressed: { opacity: 0.86, transform: [{ scale: 0.975 }] },
});


