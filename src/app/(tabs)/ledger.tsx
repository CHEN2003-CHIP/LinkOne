import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { DonutChart, TrendChart } from '@/components/Charts';
import { ConfirmModal } from '@/components/ConfirmModal';
import { TransactionFormModal } from '@/components/TransactionFormModal';
import { useToast } from '@/components/Toast';
import { EmptyState, PrimaryButton, Screen, SegmentedControl } from '@/components/ui';
import { categoryMeta } from '@/data/catalog';
import { addMonths, formatClock, formatDateWithWeekday, monthTitle } from '@/domain/date';
import { expenseBreakdown, formatMoney, groupTransactionsByDay, monthlyExpenseTrend, percentChange, summarizeTransactions, transactionsForMonth } from '@/domain/finance';
import { useAppStore } from '@/store/AppStore';
import { colors, fonts, radius, shadow, spacing } from '@/theme';
import type { Transaction } from '@/types';

type TypeFilter = 'all' | 'expense' | 'income';

export default function LedgerScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ add?: string }>();
  const { show } = useToast();
  const { transactions, deleteTransaction } = useAppStore();
  const now = new Date();
  const [view, setView] = useState({ year: now.getFullYear(), monthIndex: now.getMonth() });
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Transaction | null>(null);
  const handledAdd = useRef(false);

  const monthTransactions = useMemo(() => transactionsForMonth(transactions, view.year, view.monthIndex), [transactions, view]);
  const summary = useMemo(() => summarizeTransactions(monthTransactions), [monthTransactions]);
  const trend = useMemo(() => monthlyExpenseTrend(transactions, view.year, view.monthIndex), [transactions, view]);
  const breakdown = useMemo(() => expenseBreakdown(monthTransactions), [monthTransactions]);
  const previous = addMonths(view.year, view.monthIndex, -1);
  const previousExpense = useMemo(() => summarizeTransactions(transactionsForMonth(transactions, previous.year, previous.monthIndex)).expense, [transactions, previous.year, previous.monthIndex]);
  const change = percentChange(summary.expense, previousExpense);
  const isCurrentMonth = view.year === now.getFullYear() && view.monthIndex === now.getMonth();

  useEffect(() => {
    let latest: number | null = null;
    for (let index = trend.length - 1; index >= 0; index -= 1) { if (trend[index] > 0) { latest = index; break; } }
    setSelectedDay(latest);
    setCategoryFilter('all');
    setSearch('');
    setTypeFilter('all');
    setShowAllCategories(false);
  }, [view.year, view.monthIndex]);

  useEffect(() => {
    if (params.add === '1' && !handledAdd.current) {
      handledAdd.current = true;
      setEditing(null);
      setFormOpen(true);
      router.setParams({ add: '' });
    } else if (params.add !== '1') handledAdd.current = false;
  }, [params.add]);

  const filtered = useMemo(() => {
    let list = [...monthTransactions];
    if (typeFilter !== 'all') list = list.filter((item) => item.type === typeFilter);
    if (categoryFilter !== 'all') list = list.filter((item) => item.category === categoryFilter);
    const keyword = search.trim().toLowerCase();
    if (keyword) list = list.filter((item) => `${item.category} ${item.note ?? ''} ${item.account}`.toLowerCase().includes(keyword));
    return list;
  }, [categoryFilter, monthTransactions, search, typeFilter]);
  const groups = useMemo(() => groupTransactionsByDay(filtered), [filtered]);
  const selectedAmount = selectedDay !== null ? trend[selectedDay] ?? 0 : 0;
  const legend = showAllCategories ? breakdown : breakdown.slice(0, 5);
  const donutData = breakdown.map((slice) => ({ value: slice.amount, color: categoryMeta(slice.key, 'expense').color }));

  const moveMonth = (delta: number) => {
    const next = addMonths(view.year, view.monthIndex, delta);
    if (delta > 0 && next.year === now.getFullYear() && next.monthIndex > now.getMonth()) return;
    if (next.year > now.getFullYear()) return;
    setView(next);
  };

  const handleDeleteRequest = (transaction: Transaction) => {
    setFormOpen(false);
    setEditing(null);
    setDeleteTarget(transaction);
  };

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}><Text style={styles.eyebrow}>LEDGER · 每一笔都算数</Text><Text style={styles.title}>小账本</Text><Text style={styles.subtitle}>{monthTitle(view.year, view.monthIndex)} · 手动记下，清楚生活</Text></View>
          <PrimaryButton label="记一笔" icon="add" small onPress={() => { setEditing(null); setFormOpen(true); }} />
        </View>

        <View style={styles.monthBar}>
          <Pressable accessibilityRole="button" accessibilityLabel="上个月" onPress={() => moveMonth(-1)} style={styles.monthArrow}><Ionicons name="chevron-back" size={20} color={colors.ink} /></Pressable>
          <Pressable accessibilityRole="button" onPress={() => setView({ year: now.getFullYear(), monthIndex: now.getMonth() })} style={styles.monthLabel}><Ionicons name="calendar-clear-outline" size={15} color={colors.peachDeep} /><Text style={styles.monthText}>{monthTitle(view.year, view.monthIndex)}</Text>{!isCurrentMonth ? <Text style={styles.backToday}>回本月</Text> : null}</Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="下个月" onPress={() => moveMonth(1)} style={[styles.monthArrow, isCurrentMonth && { opacity: 0.3 }]}><Ionicons name="chevron-forward" size={20} color={colors.ink} /></Pressable>
        </View>

        <LinearGradient colors={['#43362F', '#2D241F']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.summaryCard, shadow.card]}>
          <View style={styles.summaryOrb} /><View style={styles.summaryOrbSmall} />
          <Text style={styles.balanceLabel}>本月结余</Text>
          <Text style={[styles.balance, summary.balance < 0 && { color: '#FFB6A3' }]} numberOfLines={1} adjustsFontSizeToFit>{formatMoney(summary.balance)}</Text>
          <View style={styles.summaryBottom}>
            <View style={styles.summaryMetric}><View style={[styles.summaryDot, { backgroundColor: '#FF9678' }]} /><View><Text style={styles.summarySmall}>支出</Text><Text style={styles.summaryValue}>{formatMoney(summary.expense)}</Text></View></View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryMetric}><View style={[styles.summaryDot, { backgroundColor: colors.mint }]} /><View><Text style={styles.summarySmall}>收入</Text><Text style={styles.summaryValue}>{formatMoney(summary.income)}</Text></View></View>
          </View>
          <View style={styles.comparePill}><Ionicons name={change !== null && change > 0 ? 'trending-up-outline' : 'leaf-outline'} size={13} color="#FFD0A9" /><Text style={styles.compareText}>{change === null ? (previousExpense > 0 ? '上月支出为零，保持得不错' : '从上个月开始，慢慢建立记账习惯') : change === 0 ? '与上月支出持平，刚刚好' : change > 0 ? `比上月多花 ${change}%，看看花在了哪里` : `比上月少花 ${Math.abs(change)}%，继续保持呀`}</Text></View>
        </LinearGradient>

        <View style={[styles.card, shadow.card]}>
          <View style={styles.cardHeader}><View><Text style={styles.cardTitle}>支出趋势</Text><Text style={styles.cardSub}>点按或滑动曲线，查看每天的支出</Text></View>{selectedDay !== null ? <View style={styles.dayPill}><Text style={styles.dayPillText}>{view.monthIndex + 1}月{selectedDay + 1}日 · {formatMoney(selectedAmount)}</Text></View> : null}</View>
          {summary.expense > 0 ? <TrendChart values={trend} selectedIndex={selectedDay} onSelect={(index) => setSelectedDay(index)} /> : <View style={styles.chartEmpty}><Ionicons name="analytics-outline" size={28} color={colors.lineStrong} /><Text style={styles.chartEmptyText}>记下支出后，这里会长出一条小曲线</Text></View>}
        </View>

        <View style={[styles.card, shadow.card, { marginBottom: spacing.x5 }]}>
          <View style={styles.cardHeader}><View><Text style={styles.cardTitle}>钱都花在哪儿</Text><Text style={styles.cardSub}>点按分类，只看这一类账单</Text></View></View>
          {breakdown.length > 0 ? (
            <>
              <View style={styles.breakdownRow}>
                <DonutChart data={donutData} total={summary.expense} />
                <View style={styles.legend}>
                  {legend.map((slice) => {
                    const meta = categoryMeta(slice.key, 'expense');
                    const active = categoryFilter === slice.key;
                    return (
                      <Pressable key={slice.key} accessibilityRole="button" accessibilityLabel={`筛选${slice.key}支出`} onPress={() => { setTypeFilter('expense'); setCategoryFilter(active ? 'all' : slice.key); }} style={({ pressed }) => [styles.legendRow, active && styles.legendRowActive, pressed && { opacity: 0.72 }]}>
                        <View style={[styles.legendDot, { backgroundColor: meta.color }]} />
                        <Text style={[styles.legendName, active && { color: meta.color }]} numberOfLines={1}>{slice.key}</Text>
                        <Text style={styles.legendPercent}>{Math.round(slice.percentage * 100)}%</Text>
                      </Pressable>
                    );
                  })}
                  {breakdown.length > 5 ? <Pressable onPress={() => setShowAllCategories((value) => !value)} style={styles.moreCategories}><Text style={styles.moreCategoriesText}>{showAllCategories ? '收起' : `展开其余 ${breakdown.length - 5} 类`}</Text><Ionicons name={showAllCategories ? 'chevron-up' : 'chevron-down'} size={13} color={colors.peachDeep} /></Pressable> : null}
                </View>
              </View>
              <View style={styles.breakdownFootnote}><View style={styles.breakdownFootnoteIcon}><Ionicons name="pie-chart-outline" size={14} color={colors.peachDeep} /></View><Text style={styles.breakdownFootnoteText}>共 {monthTransactions.filter((item) => item.type === 'expense').length} 笔支出，最大一笔花在「{breakdown[0].key}」</Text></View>
            </>
          ) : <View style={styles.chartEmpty}><Ionicons name="pie-chart-outline" size={28} color={colors.lineStrong} /><Text style={styles.chartEmptyText}>还没有支出分类，记一笔就能看见占比</Text></View>}
        </View>

        <View style={styles.billsHeader}><View><Text style={styles.billsTitle}>账单记录</Text><Text style={styles.billsSub}>{monthTitle(view.year, view.monthIndex)} · 共 {filtered.length} 笔</Text></View>{filtered.length > 0 ? <Text style={styles.billsTotal}>支出 {formatMoney(filtered.filter((item) => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0))}</Text> : null}</View>

        <View style={styles.searchBox}><Ionicons name="search-outline" size={18} color={colors.muted} /><TextInput value={search} onChangeText={setSearch} placeholder="搜备注、分类或账户" placeholderTextColor={colors.muted} style={styles.searchInput} />{search ? <Pressable onPress={() => setSearch('')} accessibilityLabel="清空搜索" hitSlop={8}><Ionicons name="close-circle" size={18} color={colors.lineStrong} /></Pressable> : null}</View>
        <View style={styles.filterRow}>
          <View style={{ width: 190 }}><SegmentedControl options={[{ value: 'all', label: '全部' }, { value: 'expense', label: '支出' }, { value: 'income', label: '收入' }]} value={typeFilter} onChange={(value) => { setTypeFilter(value); if (value === 'income' && categoryFilter !== 'all' && ['工资', '奖金', '兼职', '理财', '退款'].includes(categoryFilter)) { /* keep valid income category */ } else if (value !== 'expense' && !['all', '工资', '奖金', '兼职', '理财', '退款'].includes(categoryFilter)) setCategoryFilter('all'); }} /></View>
          {categoryFilter !== 'all' ? <Pressable onPress={() => setCategoryFilter('all')} style={styles.activeFilter}><Text style={styles.activeFilterText}>{categoryFilter}</Text><Ionicons name="close" size={14} color={colors.peachDeep} /></Pressable> : null}
        </View>

        {groups.length === 0 ? (
          <View style={[styles.card, shadow.card]}><EmptyState icon={monthTransactions.length === 0 ? 'receipt-outline' : 'search-outline'} title={monthTransactions.length === 0 ? '这个月还没有账单' : '没有符合条件的账单'} description={monthTransactions.length === 0 ? '不用记得很完美，从今天的第一笔开始就好。' : '换个筛选条件或关键词再找找看。'} actionLabel={monthTransactions.length === 0 ? '记第一笔' : search || categoryFilter !== 'all' || typeFilter !== 'all' ? '清除筛选' : undefined} onAction={() => { if (monthTransactions.length === 0) { setEditing(null); setFormOpen(true); } else { setSearch(''); setCategoryFilter('all'); setTypeFilter('all'); } }} /></View>
        ) : groups.map((group) => (
          <View key={group.dateKey} style={{ marginBottom: spacing.x4 }}>
            <View style={styles.dayHeader}><Text style={styles.dayTitle}>{formatDateWithWeekday(group.dateKey)}</Text><View style={styles.dayTotals}>{group.expense > 0 ? <Text style={styles.dayTotal}>支 {formatMoney(group.expense, { decimals: false })}</Text> : null}{group.income > 0 ? <Text style={[styles.dayTotal, { color: colors.mintDeep }]}>收 {formatMoney(group.income, { decimals: false })}</Text> : null}</View></View>
            <View style={[styles.dayCard, shadow.soft]}>
              {group.items.map((item, index) => {
                const meta = categoryMeta(item.category, item.type);
                return (
                  <React.Fragment key={item.id}>
                    <Pressable accessibilityRole="button" accessibilityLabel={`${item.type === 'expense' ? '支出' : '收入'} ${item.note ?? item.category} ${formatMoney(item.amount)}`} onPress={() => { setEditing(item); setFormOpen(true); }} style={({ pressed }) => [styles.billRow, pressed && { backgroundColor: colors.peachMist }]}>
                      <View style={[styles.billIcon, { backgroundColor: meta.soft }]}><Ionicons name={meta.glyph as keyof typeof Ionicons.glyphMap} size={21} color={meta.color} /></View>
                      <View style={{ flex: 1, minWidth: 0 }}><Text style={styles.billName} numberOfLines={1}>{item.note || item.category}</Text><Text style={styles.billMeta} numberOfLines={1}>{item.note ? `${item.category} · ` : ''}{item.account} · {formatClock(item.createdAt)}</Text></View>
                      <Text style={[styles.billAmount, item.type === 'income' && { color: colors.mintDeep }]}>{item.type === 'income' ? '+' : '-'}{formatMoney(item.amount)}</Text>
                    </Pressable>
                    {index < group.items.length - 1 ? <View style={styles.rowDivider} /> : null}
                  </React.Fragment>
                );
              })}
            </View>
          </View>
        ))}
      </ScrollView>

      <TransactionFormModal visible={formOpen} initial={editing} onClose={() => { setFormOpen(false); setEditing(null); }} onDeleteRequest={handleDeleteRequest} />
      <ConfirmModal visible={Boolean(deleteTarget)} title="要删除这笔账单吗？" message={deleteTarget ? `${deleteTarget.note || deleteTarget.category} · ${formatMoney(deleteTarget.amount)}。删除后，本月统计和图表也会一起更新。` : ''} confirmLabel="删除账单" danger onCancel={() => setDeleteTarget(null)} onConfirm={() => { if (deleteTarget) { deleteTransaction(deleteTarget.id); show('这笔账单已删除', 'info'); } setDeleteTarget(null); }} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.x5, paddingTop: spacing.x3, paddingBottom: 132 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: spacing.x3 },
  eyebrow: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 11, color: colors.peachDeep, letterSpacing: 0.7, marginBottom: 2 },
  title: { fontFamily: fonts.heavy, fontWeight: '800', fontSize: 28, letterSpacing: -0.7, color: colors.ink },
  subtitle: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted, marginTop: 3 },
  monthBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  monthArrow: { width: 42, height: 42, borderRadius: 15, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  monthLabel: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 42, paddingHorizontal: 12 },
  monthText: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 15, color: colors.ink },
  backToday: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 10.5, color: colors.peachDeep, backgroundColor: colors.peachSoft, paddingHorizontal: 7, paddingVertical: 3, borderRadius: radius.pill },
  summaryCard: { borderRadius: 30, padding: 21, marginBottom: spacing.x4, overflow: 'hidden' },
  summaryOrb: { position: 'absolute', right: -45, top: -50, width: 160, height: 160, borderRadius: 80, backgroundColor: 'rgba(255,138,101,0.12)' },
  summaryOrbSmall: { position: 'absolute', right: 50, bottom: -55, width: 115, height: 115, borderRadius: 58, backgroundColor: 'rgba(85,199,184,0.08)' },
  balanceLabel: { fontFamily: fonts.medium, fontWeight: '600', fontSize: 12.5, color: 'rgba(255,255,255,0.62)' },
  balance: { fontFamily: fonts.heavy, fontWeight: '800', fontSize: 34, letterSpacing: -1, color: colors.white, marginTop: 2, fontVariant: ['tabular-nums'] },
  summaryBottom: { flexDirection: 'row', alignItems: 'center', gap: 18, marginTop: 17 },
  summaryMetric: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  summaryDot: { width: 8, height: 8, borderRadius: 4 },
  summarySmall: { fontFamily: fonts.medium, fontSize: 10.5, color: 'rgba(255,255,255,0.55)' },
  summaryValue: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 15, color: colors.white, marginTop: 2 },
  summaryDivider: { width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.13)' },
  comparePill: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(255,255,255,0.08)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: radius.pill, marginTop: 15 },
  compareText: { fontFamily: fonts.medium, fontSize: 10.5, color: '#FFD0A9' },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: 16, marginBottom: spacing.x4 },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  cardTitle: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 17, color: colors.ink },
  cardSub: { fontFamily: fonts.regular, fontSize: 11.5, color: colors.muted, marginTop: 2 },
  dayPill: { backgroundColor: colors.peachMist, paddingHorizontal: 9, paddingVertical: 6, borderRadius: radius.pill },
  dayPillText: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 10.5, color: colors.peachDeep },
  chartEmpty: { height: 150, alignItems: 'center', justifyContent: 'center', gap: 8 },
  chartEmptyText: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted },
  breakdownRow: { flexDirection: 'row', alignItems: 'center', gap: 11, marginTop: 13 },
  legend: { flex: 1, gap: 3 },
  legendRow: { minHeight: 27, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 5, borderRadius: 9 },
  legendRowActive: { backgroundColor: colors.bgDeep },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendName: { flex: 1, fontFamily: fonts.medium, fontWeight: '600', fontSize: 12, color: colors.inkSoft },
  legendPercent: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 11.5, color: colors.ink },
  moreCategories: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingLeft: 5, minHeight: 26 },
  moreCategoriesText: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 10.5, color: colors.peachDeep },
  breakdownFootnote: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: colors.bg, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 8, marginTop: 12 },
  breakdownFootnoteIcon: { width: 26, height: 26, borderRadius: 9, backgroundColor: colors.peachSoft, alignItems: 'center', justifyContent: 'center' },
  breakdownFootnoteText: { flex: 1, fontFamily: fonts.medium, fontSize: 11, color: colors.inkSoft },
  billsHeader: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 11 },
  billsTitle: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 19, color: colors.ink },
  billsSub: { fontFamily: fonts.regular, fontSize: 11.5, color: colors.muted, marginTop: 2 },
  billsTotal: { fontFamily: fonts.medium, fontSize: 11, color: colors.muted },
  searchBox: { height: 48, borderRadius: 17, backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.line, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 13, marginBottom: 10 },
  searchInput: { flex: 1, height: '100%', fontFamily: fonts.medium, fontSize: 13.5, color: colors.ink },
  filterRow: { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 15 },
  activeFilter: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: colors.peachSoft, paddingHorizontal: 10, minHeight: 36, borderRadius: radius.pill },
  activeFilterText: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 12, color: colors.peachDeep },
  dayHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4, marginBottom: 7 },
  dayTitle: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 12.5, color: colors.inkSoft },
  dayTotals: { flexDirection: 'row', gap: 9 },
  dayTotal: { fontFamily: fonts.medium, fontSize: 10.5, color: colors.muted },
  dayCard: { backgroundColor: colors.surface, borderRadius: radius.lg, paddingHorizontal: 13, overflow: 'hidden' },
  billRow: { minHeight: 70, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  billIcon: { width: 44, height: 44, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  billName: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 14, color: colors.ink },
  billMeta: { fontFamily: fonts.regular, fontSize: 11, color: colors.muted, marginTop: 3 },
  billAmount: { fontFamily: fonts.heavy, fontWeight: '800', fontSize: 15.5, color: colors.ink, fontVariant: ['tabular-nums'] },
  rowDivider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.line, marginLeft: 54 },
});

