import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FloatingMascot } from '@/components/Mascot';
import { Screen } from '@/components/ui';
import { formatDateWithWeekday, greetingForHour } from '@/domain/date';
import { formatMoney } from '@/domain/finance';
import { expiringCount, urgentItems } from '@/domain/inventory';
import { todayWaterTotal, waterProgress } from '@/domain/water';
import { useAppStore } from '@/store/AppStore';
import { colors, fonts, radius, shadow, spacing } from '@/theme';

export default function TodayScreen() {
  const router = useRouter();
  const { items, transactions, waterLogs, settings } = useAppStore();
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const urgent = urgentItems(items, today);
  const alerts = expiringCount(items, today);
  const todayExpenses = transactions.filter((item) => item.type === 'expense' && item.date === today);
  const spentToday = todayExpenses.reduce((sum, item) => sum + item.amount, 0);
  const drank = todayWaterTotal(waterLogs, today);
  const progress = waterProgress(drank, settings.waterGoal);
  const firstName = settings.nickname || '妥妥';
  const attention = urgent.length > 0 ? urgent.slice(0, 2).map((item) => item.name).join('、') : '每一格都整整齐齐';

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.hello}>嗨，{firstName}</Text>
            <Text style={styles.date}>{formatDateWithWeekday(today)} · {greetingForHour(now.getHours())}</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="打开设置" onPress={() => router.push('/settings' as never)} style={({ pressed }) => [styles.avatar, shadow.soft, pressed && styles.pressed]}>
            <View style={styles.avatarFace}><View style={styles.avatarEye} /><View style={styles.avatarEye} /></View>
          </Pressable>
        </View>

        <LinearGradient colors={['#B8B6FF', '#C8C1FF', '#D7C8FF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.hero, shadow.card]}>
          <View style={styles.heroOrb} /><View style={styles.heroBlob} />
          <View style={styles.heroCopy}>
            <View style={styles.chip}><Ionicons name="sparkles" size={12} color="#FFD65C" /><Text style={styles.chipText}>今日份妥妥</Text></View>
            <Text style={styles.heroTitle}>把日子，{`\n`}过得妥妥的。</Text>
            <Text style={styles.heroSub}>零食有数，花销有底，{`\n`}水分也要刚刚好。</Text>
          </View>
          <View style={styles.mascot}><FloatingMascot mood={alerts > 0 ? 'snack' : 'hello'} size={168} /></View>
          <View style={[styles.orbit, styles.orbitOne]}><Ionicons name="basket" size={22} color={colors.ink} /></View>
          <View style={[styles.orbit, styles.orbitTwo]}><Ionicons name="water" size={22} color={colors.ink} /></View>
        </LinearGradient>

        <View style={styles.section}><Text style={styles.sectionTitle}>今天的小事</Text><Text style={styles.sectionHint}>都帮你记好啦</Text></View>
        <View style={styles.bento}>
          <Pressable accessibilityRole="button" accessibilityLabel="查看货架" onPress={() => router.push('/shelf' as never)} style={({ pressed }) => [styles.smallCard, styles.foodCard, pressed && styles.pressed]}>
            <View style={styles.iconOrb}><Ionicons name="basket-outline" size={21} color={colors.ink} /></View>
            <Text style={styles.cardEyebrow}>PANTRY / 货架</Text>
            <Text style={styles.cardTitle}>{urgent.length > 0 ? `${urgent.length} 样快到期` : '货架很新鲜'}</Text>
            <Text style={styles.cardSub} numberOfLines={1}>{attention}</Text>
            <View style={styles.foodBlob} />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="查看喝水" onPress={() => router.push('/water' as never)} style={({ pressed }) => [styles.pressWrap, pressed && styles.pressed]}>
            <LinearGradient colors={['#FFD65C', '#FFB84D']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.smallCard}>
              <View style={styles.iconOrb}><Ionicons name="water-outline" size={21} color={colors.ink} /></View>
              <Text style={styles.cardEyebrow}>WATER / 喝水</Text>
              <Text style={styles.cardTitle}>{drank}<Text style={styles.cardUnit}> ml</Text></Text>
              <View style={styles.waterTrack}><View style={[styles.waterFill, { width: `${Math.round(progress * 100)}%` }]} /></View>
              <Text style={styles.cardSub}>目标 {settings.waterGoal} ml · {Math.round(progress * 100)}%</Text>
            </LinearGradient>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="查看账本" onPress={() => router.push('/ledger' as never)} style={({ pressed }) => [styles.walletCard, shadow.soft, pressed && styles.pressed]}>
            <View style={styles.walletIcon}><Ionicons name="wallet-outline" size={21} color="#FFB24F" /></View>
            <View style={{ flex: 1 }}><Text style={styles.walletLabel}>TODAY / 今日支出</Text><Text style={styles.walletAmount}>{formatMoney(spentToday)}</Text></View>
            <View style={styles.walletGo}><Ionicons name="arrow-forward" size={18} color={colors.ink} /></View>
          </Pressable>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.x5, paddingTop: spacing.x2, paddingBottom: 132 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.x3 },
  hello: { fontFamily: fonts.heavy, fontWeight: '800', fontSize: 28, lineHeight: 35, letterSpacing: -1, color: colors.ink },
  date: { fontFamily: fonts.medium, fontWeight: '600', fontSize: 12, color: colors.muted, marginTop: 2 },
  avatar: { width: 45, height: 45, borderRadius: 17, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  avatarFace: { width: 28, height: 26, borderRadius: 11, backgroundColor: colors.peach, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, transform: [{ rotate: '-4deg' }] },
  avatarEye: { width: 4.5, height: 11, borderRadius: 3, backgroundColor: '#FFF2D9', transform: [{ rotate: '-18deg' }] },
  hero: { minHeight: 224, borderRadius: 34, padding: 20, overflow: 'hidden', marginBottom: spacing.x4 },
  heroCopy: { width: 196, zIndex: 4 },
  chip: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colors.ink, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 6, marginBottom: 14 },
  chipText: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 10, color: colors.white },
  heroTitle: { fontFamily: fonts.heavy, fontWeight: '800', fontSize: 28, lineHeight: 34, color: colors.ink, letterSpacing: -1 },
  heroSub: { fontFamily: fonts.regular, fontSize: 11.5, lineHeight: 18, color: '#514E88', marginTop: 8 },
  heroOrb: { position: 'absolute', right: -54, top: -68, width: 192, height: 192, borderRadius: 96, backgroundColor: 'rgba(255,255,255,0.23)' },
  heroBlob: { position: 'absolute', right: 78, bottom: -78, width: 154, height: 154, borderRadius: 77, backgroundColor: 'rgba(255,116,55,0.16)' },
  mascot: { position: 'absolute', right: -5, bottom: -4, zIndex: 3 },
  orbit: { position: 'absolute', zIndex: 5, width: 47, height: 47, borderRadius: 17, alignItems: 'center', justifyContent: 'center', ...shadow.soft },
  orbitOne: { right: 130, top: 20, backgroundColor: colors.butter, transform: [{ rotate: '-8deg' }] },
  orbitTwo: { right: 18, top: 24, backgroundColor: colors.mint, transform: [{ rotate: '8deg' }] },
  section: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 2, marginBottom: 9 },
  sectionTitle: { fontFamily: fonts.heavy, fontWeight: '700', fontSize: 14, color: colors.ink },
  sectionHint: { fontFamily: fonts.regular, fontSize: 11, color: colors.muted },
  bento: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  pressWrap: { flex: 1, minWidth: 0 },
  smallCard: { flex: 1, minWidth: 0, minHeight: 157, borderRadius: 29, padding: 14, overflow: 'hidden' },
  foodCard: { backgroundColor: '#FFB0CF' },
  iconOrb: { width: 39, height: 39, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.45)', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  cardEyebrow: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 9, letterSpacing: 0.7, color: 'rgba(23,23,28,0.6)' },
  cardTitle: { fontFamily: fonts.heavy, fontWeight: '800', fontSize: 24, lineHeight: 30, letterSpacing: -0.9, color: colors.ink, marginTop: 4 },
  cardUnit: { fontSize: 11, fontWeight: '700', letterSpacing: 0 },
  cardSub: { fontFamily: fonts.medium, fontWeight: '600', fontSize: 10, color: 'rgba(23,23,28,0.64)', marginTop: 6 },
  foodBlob: { position: 'absolute', right: -20, bottom: -25, width: 86, height: 86, borderRadius: 28, backgroundColor: 'rgba(255,255,255,0.27)', transform: [{ rotate: '18deg' }] },
  waterTrack: { height: 5, borderRadius: 4, backgroundColor: 'rgba(23,23,28,0.17)', overflow: 'hidden', marginTop: 10 },
  waterFill: { height: '100%', borderRadius: 4, backgroundColor: colors.ink },
  walletCard: { width: '100%', minHeight: 68, backgroundColor: colors.ink, borderRadius: 29, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 11 },
  walletIcon: { width: 41, height: 41, borderRadius: 15, backgroundColor: '#2D2D36', alignItems: 'center', justifyContent: 'center' },
  walletLabel: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 8, letterSpacing: 1.1, color: 'rgba(255,255,255,0.56)' },
  walletAmount: { fontFamily: fonts.heavy, fontWeight: '800', fontSize: 22, color: colors.white, marginTop: 2, fontVariant: ['tabular-nums'] },
  walletGo: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.peach, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.88, transform: [{ scale: 0.975 }] },
});


