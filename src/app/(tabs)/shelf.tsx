import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { ConfirmModal } from '@/components/ConfirmModal';
import { InventoryFormModal, InventoryPrefill } from '@/components/InventoryFormModal';
import { ScannerModal } from '@/components/ScannerModal';
import { SnackIcon } from '@/components/SnackIcon';
import { useToast } from '@/components/Toast';
import { Card, EmptyState, IconButton, Pill, PrimaryButton, Screen, SegmentedControl, SheetModal } from '@/components/ui';
import { FOOD_CATEGORIES, foodCategoryMeta, iconLabel, STORAGES } from '@/data/catalog';
import { formatDateShort, formatFullDate, toDateKey } from '@/domain/date';
import { formatMoney } from '@/domain/finance';
import { activeItems, expiryCopy, finishedItems, inventoryStatus, sortByExpiry, statusCopy } from '@/domain/inventory';
import { useAppStore } from '@/store/AppStore';
import { colors, fonts, radius, shadow, spacing } from '@/theme';
import type { FoodCategory, InventoryItem, InventoryStatus } from '@/types';

type ViewMode = 'shelf' | 'list';
type StatusFilter = 'all' | 'expiring' | 'expired' | 'finished';

const STATUS_FILTERS: { key: StatusFilter; label: string }[] = [
  { key: 'all', label: '全部' }, { key: 'expiring', label: '快到期' }, { key: 'expired', label: '已过期' }, { key: 'finished', label: '已吃完' },
];

function statusVisual(status: InventoryStatus) {
  if (status === 'expired') return { color: colors.danger, background: colors.dangerSoft };
  if (status === 'expiring') return { color: colors.warning, background: colors.warningSoft };
  if (status === 'finished') return { color: colors.muted, background: colors.bgDeep };
  return { color: colors.leaf, background: colors.leafSoft };
}

export default function ShelfScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ add?: string }>();
  const { show } = useToast();
  const store = useAppStore();
  const { items, consumeItem, restoreItem, deleteItem } = store;
  const [mode, setMode] = useState<ViewMode>('shelf');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | FoodCategory>('all');
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<InventoryItem | null>(null);
  const [prefill, setPrefill] = useState<InventoryPrefill | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const handledAdd = useRef(false);
  const today = toDateKey();
  const activeSorted = useMemo(() => sortByExpiry(activeItems(items)), [items]);
  const finished = useMemo(() => finishedItems(items).sort((a, b) => (b.finishedAt ?? '').localeCompare(a.finishedAt ?? '')), [items]);
  const selected = items.find((item) => item.id === selectedId) ?? null;

  useEffect(() => {
    if (params.add === '1' && !handledAdd.current) {
      handledAdd.current = true;
      openAdd();
      router.setParams({ add: '' });
    } else if (params.add !== '1') {
      handledAdd.current = false;
    }
  }, [params.add]);

  function openAdd() {
    setEditing(null);
    setPrefill(null);
    setFormOpen(true);
  }

  function openEdit(item: InventoryItem) {
    setSelectedId(null);
    setEditing(item);
    setPrefill(null);
    setFormOpen(true);
  }

  const filtered = useMemo(() => {
    let list: InventoryItem[];
    if (statusFilter === 'finished') list = finished;
    else {
      list = activeSorted.filter((item) => statusFilter === 'all' || inventoryStatus(item, today) === statusFilter);
    }
    if (categoryFilter !== 'all') list = list.filter((item) => item.category === categoryFilter);
    const keyword = search.trim().toLowerCase();
    if (keyword) list = list.filter((item) => `${item.name} ${iconLabel(item.icon)} ${foodCategoryMeta(item.category).label} ${item.note ?? ''}`.toLowerCase().includes(keyword));
    return list;
  }, [activeSorted, categoryFilter, finished, search, statusFilter, today]);

  const onDetected = (result: { barcode: string; product?: { name: string; icon: InventoryItem['icon']; category: FoodCategory; unit: string; brand?: string }; matched: boolean }) => {
    setScannerOpen(false);
    setEditing(null);
    setPrefill(result.matched && result.product ? {
      name: result.product.name,
      icon: result.product.icon,
      category: result.product.category,
      unit: result.product.unit,
      barcode: result.barcode,
      expiryOffsetDays: ['bakery', 'dairy'].includes(result.product.category) ? 7 : 90,
      storage: ['dairy', 'fruit'].includes(result.product.category) ? 'fridge' : 'pantry',
    } : { barcode: result.barcode, expiryOffsetDays: 30 });
    setFormOpen(true);
  };

  const consume = () => {
    if (!selected) return;
    const remaining = Math.max(0, Number((selected.quantity - 1).toFixed(2)));
    consumeItem(selected.id, 1);
    show(remaining === 0 ? `「${selected.name}」吃完啦，已收进回忆` : `吃掉 1 ${selected.unit}，还剩 ${remaining} ${selected.unit}`, 'success');
  };

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}><Text style={styles.eyebrow}>PANTRY · 妥妥的小仓库</Text><Text style={styles.title}>我的货架</Text><Text style={styles.subtitle}>库存 {activeSorted.length} 样 · {activeSorted.filter((item) => ['expired', 'expiring'].includes(inventoryStatus(item, today))).length} 样需留意</Text></View>
          <View style={styles.headerActions}>
            <IconButton name="barcode-outline" label="扫码入库" onPress={() => setScannerOpen(true)} backgroundColor={colors.butterSoft} color={colors.ink} size={22} />
            <PrimaryButton label="入库" icon="add" small onPress={openAdd} />
          </View>
        </View>

        <View style={styles.toolbar}>
          <View style={{ width: 166 }}><SegmentedControl options={[{ value: 'shelf', label: '货架', icon: 'grid-outline' }, { value: 'list', label: '清单', icon: 'list-outline' }]} value={mode} onChange={setMode} /></View>
          <View style={styles.sortHint}><Ionicons name="hourglass-outline" size={13} color={colors.muted} /><Text style={styles.sortText}>按到期先后</Text></View>
        </View>

        {mode === 'shelf' ? (
          activeSorted.length === 0 ? (
            <Card style={{ marginTop: spacing.x2 }}><EmptyState icon="basket-outline" title="货架还空空的" description="把刚买回来的零食、牛奶或水果放上来，妥妥会替你记住保质期。" actionLabel="添加第一样" onAction={openAdd} /></Card>
          ) : (
            <ShelfCabinets items={activeSorted} today={today} onPressItem={(item) => setSelectedId(item.id)} onAdd={openAdd} />
          )
        ) : (
          <View>
            <View style={styles.searchBox}><Ionicons name="search-outline" size={19} color={colors.muted} /><TextInput value={search} onChangeText={setSearch} placeholder="搜搜看：薯片、酸奶、苹果…" placeholderTextColor={colors.muted} style={styles.searchInput} returnKeyType="search" />{search ? <Pressable onPress={() => setSearch('')} accessibilityLabel="清空搜索" hitSlop={8}><Ionicons name="close-circle" size={19} color={colors.lineStrong} /></Pressable> : null}</View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              {STATUS_FILTERS.map((filter) => <Pill key={filter.key} label={filter.label} selected={statusFilter === filter.key} onPress={() => setStatusFilter(filter.key)} tone="neutral" />)}
            </ScrollView>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.chips, { marginBottom: 14 }]}>
              <Pill label="全部类别" selected={categoryFilter === 'all'} onPress={() => setCategoryFilter('all')} tone="peach" />
              {FOOD_CATEGORIES.map((category) => <Pill key={category.key} label={category.label} selected={categoryFilter === category.key} onPress={() => setCategoryFilter(category.key)} tone="peach" />)}
            </ScrollView>
            {filtered.length === 0 ? (
              <Card><EmptyState icon="search-outline" title={search ? '没有找到这样美味' : '这个分类暂时空着'} description={search ? '换个关键词，或者清空搜索再看看。' : '调整筛选条件，或把新买的美味放上货架吧。'} actionLabel={statusFilter === 'all' && categoryFilter === 'all' && !search ? '添加食物' : undefined} onAction={openAdd} /></Card>
            ) : filtered.map((item) => <InventoryRow key={item.id} item={item} today={today} onPress={() => setSelectedId(item.id)} />)}
          </View>
        )}

        {mode === 'shelf' && activeSorted.length > 0 ? (
          <View style={styles.shelfLegend}><View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: colors.leaf }]} /><Text style={styles.legendText}>新鲜</Text></View><View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: colors.warning }]} /><Text style={styles.legendText}>7 天内到期</Text></View><View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: colors.danger }]} /><Text style={styles.legendText}>已过期</Text></View></View>
        ) : null}
      </ScrollView>

      <ScannerModal visible={scannerOpen} onClose={() => setScannerOpen(false)} onDetected={onDetected} />
      <InventoryFormModal visible={formOpen} initial={editing} prefill={prefill} onClose={() => { setFormOpen(false); setEditing(null); setPrefill(null); }} />

      <ItemDetail
        item={selected}
        today={today}
        onClose={() => setSelectedId(null)}
        onConsume={consume}
        onEdit={() => selected && openEdit(selected)}
        onDelete={() => setDeleteOpen(true)}
        onRestore={() => { if (selected) { restoreItem(selected.id); show(`「${selected.name}」重新回到货架啦`); } }}
      />
      <ConfirmModal
        visible={deleteOpen && Boolean(selected)}
        title="要把这项库存删掉吗？"
        message={selected ? `「${selected.name}」的记录会被永久移除，之后无法恢复。` : ''}
        confirmLabel="删除库存"
        danger
        onCancel={() => setDeleteOpen(false)}
        onConfirm={() => { if (selected) { deleteItem(selected.id); show('这条库存记录已删除', 'info'); } setDeleteOpen(false); setSelectedId(null); }}
      />
    </Screen>
  );
}

function ShelfCabinets({ items, today, onPressItem, onAdd }: { items: InventoryItem[]; today: string; onPressItem: (item: InventoryItem) => void; onAdd: () => void }) {
  const rows: InventoryItem[][] = [];
  for (let index = 0; index < items.length; index += 3) rows.push(items.slice(index, index + 3));
  const cabinets: InventoryItem[][][] = [];
  for (let index = 0; index < rows.length; index += 2) cabinets.push(rows.slice(index, index + 2));
  const lastItemIndex = items.length - 1;
  return (
    <>
      {cabinets.map((cabinetRows, cabinetIndex) => (
        <LinearGradient key={cabinetIndex} colors={['#FBFAFF', '#F1EFFF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.cabinet, shadow.card]}>
          <View style={styles.cabinetTop}><View style={styles.cabinetLabel}><Ionicons name="sparkles" size={13} color={colors.peachDeep} /><Text style={styles.cabinetLabelText}>{cabinetIndex === 0 ? '妥妥的小食光' : '囤货第二格'}</Text></View><View style={styles.cabinetDots}><View style={[styles.cabinetDot, { backgroundColor: colors.peach }]} /><View style={[styles.cabinetDot, { backgroundColor: colors.butter }]} /><View style={[styles.cabinetDot, { backgroundColor: colors.mint }]} /></View></View>
          {cabinetRows.map((row, rowIndex) => (
            <View key={rowIndex}>
              <View style={styles.shelfRow}>
                {[0, 1, 2].map((slotIndex) => {
                  const item = row[slotIndex];
                  if (item) return <ProductTile key={item.id} item={item} today={today} onPress={() => onPressItem(item)} />;
                  const itemOrdinal = (cabinetIndex * 2 + rowIndex) * 3 + slotIndex;
                  const showAdd = itemOrdinal === items.length;
                  return <View key={`empty_${slotIndex}`} style={styles.productSlot}>{showAdd ? <Pressable accessibilityRole="button" accessibilityLabel="再添一样食物" onPress={onAdd} style={({ pressed }) => [styles.addSlot, pressed && { opacity: 0.7 }]}><Ionicons name="add" size={26} color={colors.peach} /><Text style={styles.addSlotText}>再添一样</Text></Pressable> : null}</View>;
                })}
              </View>
              <View style={styles.plankWrap}>
                <LinearGradient colors={['#3A3A43', '#222229', '#111115']} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={[styles.plank, shadow.soft]} />
                <View style={styles.brackets}><View style={styles.bracket} /><View style={styles.bracket} /></View>
              </View>
            </View>
          ))}
          {rows.length === 0 || lastItemIndex < 0 ? null : null}
        </LinearGradient>
      ))}
    </>
  );
}

function ProductTile({ item, today, onPress }: { item: InventoryItem; today: string; onPress: () => void }) {
  const status = inventoryStatus(item, today);
  const visual = statusVisual(status);
  const category = foodCategoryMeta(item.category);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${item.name}，${item.quantity}${item.unit}，${statusCopy(status)}`} onPress={onPress} style={({ pressed }) => [styles.productSlot, styles.productTile, pressed && styles.tilePressed]}>
      <View style={styles.stickerWrap}>
        <View style={[styles.stickerBlob, { backgroundColor: category.soft }]}><SnackIcon icon={item.icon} size={62} /></View>
        <View style={[styles.statusBadge, { backgroundColor: visual.background, borderColor: 'rgba(255,255,255,0.9)' }]}><View style={[styles.statusDot, { backgroundColor: visual.color }]} /><Text style={[styles.statusBadgeText, { color: visual.color }]}>{statusCopy(status)}</Text></View>
      </View>
      <Text numberOfLines={2} style={styles.productName}>{item.name}</Text>
      <Text style={styles.productQty}>{item.quantity} {item.unit}</Text>
    </Pressable>
  );
}

function InventoryRow({ item, today, onPress }: { item: InventoryItem; today: string; onPress: () => void }) {
  const status = inventoryStatus(item, today);
  const visual = statusVisual(status);
  const category = foodCategoryMeta(item.category);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${item.name}，${statusCopy(status)}`} onPress={onPress} style={({ pressed }) => [styles.listCard, shadow.soft, { opacity: status === 'finished' ? 0.72 : 1 }, pressed && styles.tilePressed]}>
      <View style={[styles.listIcon, { backgroundColor: category.soft }]}><SnackIcon icon={item.icon} size={50} /></View>
      <View style={{ flex: 1, minWidth: 0 }}><Text style={styles.listName} numberOfLines={1}>{item.name}</Text><Text style={styles.listMeta} numberOfLines={1}>{category.label} · {item.quantity} {item.unit} · {formatDateShort(item.expiryDate)}到期</Text><View style={[styles.listStatus, { backgroundColor: visual.background }]}><Ionicons name={status === 'fresh' ? 'leaf-outline' : status === 'finished' ? 'checkmark-done-outline' : 'time-outline'} size={12} color={visual.color} /><Text style={[styles.listStatusText, { color: visual.color }]}>{statusCopy(status)}{status !== 'finished' ? ` · ${expiryCopy(item, today)}` : ''}</Text></View></View>
      <Ionicons name="chevron-forward" size={18} color={colors.lineStrong} />
    </Pressable>
  );
}

function ItemDetail({ item, today, onClose, onConsume, onEdit, onDelete, onRestore }: { item: InventoryItem | null; today: string; onClose: () => void; onConsume: () => void; onEdit: () => void; onDelete: () => void; onRestore: () => void }) {
  if (!item) return <SheetModal visible={false} onClose={onClose} title="食物详情">{null}</SheetModal>;
  const status = inventoryStatus(item, today);
  const visual = statusVisual(status);
  const category = foodCategoryMeta(item.category);
  const storage = STORAGES.find((entry) => entry.key === item.storage) ?? STORAGES[0];
  const isFinished = status === 'finished';
  return (
    <SheetModal
      visible
      onClose={onClose}
      title="食物详情"
      footer={
        <View>
          {isFinished ? <PrimaryButton label="重新放回货架" icon="refresh-outline" tone="mint" onPress={onRestore} /> : <PrimaryButton label={`吃掉 1 ${item.unit}`} icon="restaurant-outline" tone="mint" onPress={onConsume} />}
          <View style={styles.detailActions}>
            <Pressable accessibilityRole="button" onPress={onEdit} style={styles.detailSecondary}><Ionicons name="create-outline" size={18} color={colors.ink} /><Text style={styles.detailSecondaryText}>编辑</Text></Pressable>
            <Pressable accessibilityRole="button" onPress={onDelete} style={styles.detailSecondary}><Ionicons name="trash-outline" size={18} color={colors.danger} /><Text style={[styles.detailSecondaryText, { color: colors.danger }]}>删除</Text></Pressable>
          </View>
        </View>
      }
    >
      <View style={styles.detailHero}>
        <View style={[styles.detailSticker, { backgroundColor: category.soft }]}><SnackIcon icon={item.icon} size={98} /></View>
        <View style={[styles.detailStatus, { backgroundColor: visual.background }]}><View style={[styles.statusDot, { backgroundColor: visual.color }]} /><Text style={[styles.detailStatusText, { color: visual.color }]}>{statusCopy(status)}</Text></View>
        <Text style={styles.detailName}>{item.name}</Text>
        <Text style={styles.detailSub}>{category.label} · {iconLabel(item.icon)} · {storage.label}存放</Text>
      </View>
      <View style={[styles.expiryCard, { backgroundColor: visual.background }]}>
        <View style={[styles.expiryIcon, { backgroundColor: 'rgba(255,255,255,0.72)' }]}><Ionicons name="hourglass-outline" size={23} color={visual.color} /></View>
        <View style={{ flex: 1 }}><Text style={[styles.expiryLabel, { color: visual.color }]}>{isFinished ? '已经在之前吃完啦' : expiryCopy(item, today)}</Text><Text style={styles.expiryDate}>{formatFullDate(item.expiryDate)}到期</Text></View>
      </View>
      <View style={styles.metricRow}>
        <View style={styles.metricCard}><Text style={styles.metricLabel}>现在还有</Text><Text style={styles.metricValue}>{item.quantity}<Text style={styles.metricUnit}> {item.unit}</Text></Text></View>
        <View style={styles.metricCard}><Text style={styles.metricLabel}>入手价格</Text><Text style={styles.metricValue}>{item.price ? formatMoney(item.price) : '未记录'}</Text></View>
      </View>
      <View style={styles.metaCard}>
        <View style={styles.metaRow}><View style={styles.metaIcon}><Ionicons name="cart-outline" size={17} color={colors.peachDeep} /></View><Text style={styles.metaLabel}>购买日期</Text><Text style={styles.metaValue}>{formatDateShort(item.purchaseDate)}</Text></View>
        <View style={styles.metaDivider} />
        <View style={styles.metaRow}><View style={[styles.metaIcon, { backgroundColor: colors.skySoft }]}><Ionicons name="snow-outline" size={17} color={colors.sky} /></View><Text style={styles.metaLabel}>存放位置</Text><Text style={styles.metaValue}>{storage.label}</Text></View>
        {item.barcode ? <><View style={styles.metaDivider} /><View style={styles.metaRow}><View style={[styles.metaIcon, { backgroundColor: colors.mintSoft }]}><Ionicons name="barcode-outline" size={17} color={colors.mintDeep} /></View><Text style={styles.metaLabel}>商品条码</Text><Text style={styles.metaValue}>{item.barcode}</Text></View></> : null}
      </View>
      {item.note ? <View style={styles.noteCard}><Ionicons name="chatbubble-ellipses-outline" size={17} color={colors.berry} /><Text style={styles.noteText}>{item.note}</Text></View> : null}
      <Text style={styles.detailFootnote}>到期提醒会按你的设置在本机提前送达；如果已经吃完，记得点一下「吃掉」哦。</Text>
    </SheetModal>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.x5, paddingTop: spacing.x3, paddingBottom: 132 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: spacing.x4 },
  eyebrow: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 11, color: colors.peachDeep, letterSpacing: 0.7, marginBottom: 2 },
  title: { fontFamily: fonts.heavy, fontWeight: '800', fontSize: 28, letterSpacing: -0.7, color: colors.ink },
  subtitle: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted, marginTop: 3 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  toolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.x4 },
  sortHint: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  sortText: { fontFamily: fonts.medium, fontSize: 11, color: colors.muted },
  cabinet: { borderRadius: 32, paddingHorizontal: 10, paddingTop: 15, paddingBottom: 8, marginBottom: spacing.x4, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(23,23,28,0.08)' },
  cabinetTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8, marginBottom: 3 },
  cabinetLabel: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  cabinetLabelText: { fontFamily: fonts.bold, fontWeight: '800', fontSize: 12, color: colors.ink },
  cabinetDots: { flexDirection: 'row', gap: 4 },
  cabinetDot: { width: 6, height: 6, borderRadius: 3 },
  shelfRow: { flexDirection: 'row', alignItems: 'flex-end', minHeight: 139, paddingHorizontal: 0 },
  productSlot: { width: '33.3333%', paddingHorizontal: 3 },
  productTile: { alignItems: 'center', paddingBottom: 5 },
  tilePressed: { opacity: 0.82, transform: [{ scale: 0.965 }] },
  stickerWrap: { width: 76, height: 75, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  stickerBlob: { width: 70, height: 69, borderRadius: 25, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-3deg' }], borderWidth: 1.5, borderColor: 'rgba(23,23,28,0.1)' },
  statusBadge: { position: 'absolute', top: -2, right: -8, minHeight: 19, paddingHorizontal: 5, borderRadius: 8, borderWidth: 1.5, flexDirection: 'row', alignItems: 'center', gap: 3 },
  statusDot: { width: 5, height: 5, borderRadius: 3 },
  statusBadgeText: { fontFamily: fonts.bold, fontWeight: '800', fontSize: 8.5 },
  productName: { fontFamily: fonts.bold, fontWeight: '800', fontSize: 12.5, lineHeight: 17, color: colors.ink, textAlign: 'center', marginTop: 1, maxWidth: '100%' },
  productQty: { fontFamily: fonts.medium, fontWeight: '600', fontSize: 10.5, color: colors.muted, marginTop: 1 },
  addSlot: { height: 105, marginTop: 15, borderRadius: 22, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.peach, backgroundColor: 'rgba(255,240,230,0.68)', alignItems: 'center', justifyContent: 'center', gap: 4 },
  addSlotText: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 10.5, color: colors.peachDeep },
  plankWrap: { marginTop: 1, marginHorizontal: -4 },
  plank: { height: 15, borderRadius: 8, borderTopWidth: 2, borderTopColor: 'rgba(255,255,255,0.16)' },
  brackets: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 25 },
  bracket: { width: 11, height: 10, borderBottomLeftRadius: 4, borderBottomRightRadius: 4, backgroundColor: colors.ink, opacity: 0.92 },
  shelfRowSpacer: { height: 17 },
  shelfLegend: { flexDirection: 'row', justifyContent: 'center', gap: 17, marginTop: 2 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 7, height: 7, borderRadius: 4 },
  legendText: { fontFamily: fonts.medium, fontSize: 11, color: colors.muted },
  searchBox: { height: 50, borderRadius: 18, backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.line, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, marginBottom: 11 },
  searchInput: { flex: 1, height: '100%', fontFamily: fonts.medium, fontSize: 14, color: colors.ink },
  chips: { gap: 7, paddingRight: 12, paddingVertical: 2, marginBottom: 10 },
  listCard: { minHeight: 82, backgroundColor: colors.surface, borderRadius: radius.lg, padding: 11, flexDirection: 'row', alignItems: 'center', gap: 11, marginBottom: 10 },
  listIcon: { width: 58, height: 58, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  listName: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 15, color: colors.ink },
  listMeta: { fontFamily: fonts.regular, fontSize: 11.5, color: colors.muted, marginTop: 2 },
  listStatus: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 8, marginTop: 5 },
  listStatusText: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 10 },
  detailHero: { alignItems: 'center', paddingTop: 3, paddingBottom: 18 },
  detailSticker: { width: 132, height: 132, borderRadius: 44, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-3deg' }] },
  detailStatus: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill, marginTop: 12 },
  detailStatusText: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 12 },
  detailName: { fontFamily: fonts.heavy, fontWeight: '800', fontSize: 26, color: colors.ink, marginTop: 7, textAlign: 'center' },
  detailSub: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted, marginTop: 4, textAlign: 'center' },
  expiryCard: { borderRadius: 22, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  expiryIcon: { width: 44, height: 44, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  expiryLabel: { fontFamily: fonts.bold, fontWeight: '800', fontSize: 16 },
  expiryDate: { fontFamily: fonts.regular, fontSize: 12, color: colors.inkSoft, marginTop: 2 },
  metricRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  metricCard: { flex: 1, backgroundColor: colors.white, borderRadius: 21, padding: 14, borderWidth: 1, borderColor: colors.line },
  metricLabel: { fontFamily: fonts.medium, fontSize: 11.5, color: colors.muted },
  metricValue: { fontFamily: fonts.heavy, fontWeight: '800', fontSize: 19, color: colors.ink, marginTop: 5 },
  metricUnit: { fontSize: 12, color: colors.muted, fontWeight: '600' },
  metaCard: { backgroundColor: colors.white, borderRadius: 22, paddingHorizontal: 14, borderWidth: 1, borderColor: colors.line },
  metaRow: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 9 },
  metaIcon: { width: 32, height: 32, borderRadius: 11, backgroundColor: colors.peachMist, alignItems: 'center', justifyContent: 'center' },
  metaLabel: { flex: 1, fontFamily: fonts.medium, fontSize: 13, color: colors.inkSoft },
  metaValue: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 13, color: colors.ink, maxWidth: '52%' },
  metaDivider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.line },
  noteCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 9, backgroundColor: colors.berrySoft, borderRadius: 20, padding: 14, marginTop: 12 },
  noteText: { flex: 1, fontFamily: fonts.regular, fontSize: 13, lineHeight: 20, color: colors.inkSoft },
  detailFootnote: { fontFamily: fonts.regular, fontSize: 11.5, lineHeight: 18, color: colors.muted, textAlign: 'center', marginTop: 14, paddingHorizontal: 8 },
  detailActions: { flexDirection: 'row', gap: 9, marginTop: 8 },
  detailSecondary: { flex: 1, minHeight: 46, borderRadius: radius.pill, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  detailSecondaryText: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 13, color: colors.ink },
});





