import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { CalendarModal } from '@/components/CalendarModal';
import { SnackIcon } from '@/components/SnackIcon';
import { useToast } from '@/components/Toast';
import { Field, Input, Pill, PrimaryButton, SheetModal } from '@/components/ui';
import { FOOD_CATEGORIES, FOOD_ICONS, FOOD_PRESETS, STORAGES, UNITS } from '@/data/catalog';
import { addDays, formatDateShort, parseDateKey, toDateKey } from '@/domain/date';
import { parseAmountToCents } from '@/domain/finance';
import { useAppStore } from '@/store/AppStore';
import { colors, fonts, radius, spacing } from '@/theme';
import type { FoodCategory, FoodIconKey, InventoryItem, Storage } from '@/types';

export interface InventoryPrefill {
  name?: string;
  icon?: FoodIconKey;
  category?: FoodCategory;
  unit?: string;
  barcode?: string;
  expiryOffsetDays?: number;
  storage?: Storage;
  quantity?: string;
}

interface Props {
  visible: boolean;
  onClose: () => void;
  initial?: InventoryItem | null;
  prefill?: InventoryPrefill | null;
}

export function InventoryFormModal({ visible, onClose, initial, prefill }: Props) {
  const { saveItem } = useAppStore();
  const { show } = useToast();
  const [name, setName] = useState('');
  const [icon, setIcon] = useState<FoodIconKey>('cookie');
  const [category, setCategory] = useState<FoodCategory>('snack');
  const [quantity, setQuantity] = useState('1');
  const [unit, setUnit] = useState('包');
  const [purchaseDate, setPurchaseDate] = useState(toDateKey());
  const [expiryDate, setExpiryDate] = useState(addDays(toDateKey(), 30));
  const [storage, setStorage] = useState<Storage>('pantry');
  const [note, setNote] = useState('');
  const [price, setPrice] = useState('');
  const [barcode, setBarcode] = useState<string | undefined>();
  const [dateTarget, setDateTarget] = useState<'purchase' | 'expiry' | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!visible) return;
    const today = toDateKey();
    setErrors({});
    if (initial) {
      setName(initial.name);
      setIcon(initial.icon);
      setCategory(initial.category);
      setQuantity(String(initial.quantity));
      setUnit(initial.unit);
      setPurchaseDate(initial.purchaseDate);
      setExpiryDate(initial.expiryDate);
      setStorage(initial.storage);
      setNote(initial.note ?? '');
      setPrice(initial.price ? (initial.price / 100).toFixed(2).replace(/\.00$/, '') : '');
      setBarcode(initial.barcode);
      return;
    }
    setName(prefill?.name ?? '');
    setIcon(prefill?.icon ?? 'cookie');
    setCategory(prefill?.category ?? 'snack');
    setQuantity(prefill?.quantity ?? '1');
    setUnit(prefill?.unit ?? '包');
    setPurchaseDate(today);
    setExpiryDate(addDays(today, prefill?.expiryOffsetDays ?? 30));
    setStorage(prefill?.storage ?? 'pantry');
    setNote('');
    setPrice('');
    setBarcode(prefill?.barcode);
  }, [visible, initial, prefill]);

  const adjustQuantity = (delta: number) => {
    const current = Number(quantity);
    const base = Number.isFinite(current) ? current : 1;
    const next = Math.max(0.5, Math.min(9999, Number((base + delta).toFixed(2))));
    setQuantity(String(next));
  };

  const applyPreset = (preset: (typeof FOOD_PRESETS)[number]) => {
    const today = toDateKey();
    setName(preset.name);
    setIcon(preset.icon);
    setCategory(preset.category);
    setUnit(preset.unit);
    setExpiryDate(addDays(today, preset.defaultDays));
    setPurchaseDate(today);
    setStorage(preset.storage ?? 'pantry');
    setErrors({});
  };

  const chooseIcon = (next: FoodIconKey) => {
    setIcon(next);
    const meta = FOOD_ICONS.find((entry) => entry.key === next);
    if (meta) setCategory(meta.category);
  };

  const submit = () => {
    const nextErrors: Record<string, string> = {};
    const parsedQuantity = Number(quantity);
    if (!name.trim()) nextErrors.name = '给美味起个名字吧';
    if (!Number.isFinite(parsedQuantity) || parsedQuantity <= 0 || parsedQuantity > 9999) nextErrors.quantity = '数量需要大于 0';
    if (parseDateKey(purchaseDate).getTime() > parseDateKey(expiryDate).getTime()) nextErrors.date = '购买日期不能晚于到期日';
    let priceInCents: number | undefined;
    if (price.trim()) {
      const parsed = parseAmountToCents(price);
      if (parsed === null) nextErrors.price = '请输入正确的价格，最多两位小数';
      else priceInCents = parsed;
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    saveItem({
      id: initial?.id,
      name: name.trim(),
      icon,
      category,
      quantity: Number(Number(parsedQuantity).toFixed(2)),
      unit,
      purchaseDate,
      expiryDate,
      storage,
      note: note.trim() || undefined,
      price: priceInCents,
      barcode,
    });
    show(initial ? '已经更新好啦' : `「${name.trim()}」已放上货架`);
    onClose();
  };

  return (
    <>
      <SheetModal
        visible={visible}
        onClose={onClose}
        title={initial ? '编辑食物' : '添一点好吃的'}
        maxHeight="94%"
        footer={<PrimaryButton label={initial ? '保存修改' : '放进货架'} icon="checkmark-circle-outline" onPress={submit} />}
      >
        {!initial ? (
          <View style={{ marginBottom: spacing.x4 }}>
            <Text style={styles.eyebrow}>常吃快捷填入</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalList}>
              {FOOD_PRESETS.map((preset) => (
                <Pressable key={preset.name} accessibilityRole="button" accessibilityLabel={`快捷填入 ${preset.name}`} onPress={() => applyPreset(preset)} style={({ pressed }) => [styles.preset, pressed && styles.pressed]}>
                  <View style={styles.presetIcon}><SnackIcon icon={preset.icon} size={32} /></View>
                  <Text style={styles.presetText}>{preset.name}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        ) : null}

        {barcode ? (
          <View style={styles.barcodeBanner}>
            <View style={styles.barcodeIcon}><Ionicons name="barcode-outline" size={21} color={colors.mintDeep} /></View>
            <View style={{ flex: 1 }}><Text style={styles.barcodeTitle}>条码已带入</Text><Text style={styles.barcodeValue}>{barcode}</Text></View>
            <Ionicons name="checkmark-circle" size={21} color={colors.mintDeep} />
          </View>
        ) : null}

        <Field label="食物名称" error={errors.name}>
          <Input value={name} onChangeText={(value) => { setName(value); if (errors.name) setErrors((old) => ({ ...old, name: '' })); }} placeholder="例如：海盐薯片、鲜牛奶、苹果" maxLength={24} returnKeyType="done" error={Boolean(errors.name)} />
        </Field>

        <Field label="挑一个专属图标" hint={FOOD_ICONS.find((entry) => entry.key === icon)?.label}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalList}>
            {FOOD_ICONS.map((entry) => {
              const selected = entry.key === icon;
              return (
                <Pressable key={entry.key} accessibilityRole="button" accessibilityLabel={`选择${entry.label}图标`} accessibilityState={{ selected }} onPress={() => chooseIcon(entry.key)} style={[styles.iconChoice, selected && styles.iconChoiceSelected]}>
                  <SnackIcon icon={entry.key} size={40} />
                </Pressable>
              );
            })}
          </ScrollView>
        </Field>

        <Field label="食物分类">
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalList}>
            {FOOD_CATEGORIES.map((entry) => <Pill key={entry.key} label={entry.label} icon={entry.glyph} selected={entry.key === category} onPress={() => setCategory(entry.key)} />)}
          </ScrollView>
        </Field>

        <View style={styles.twoColumns}>
          <View style={{ flex: 1 }}>
            <Field label="数量" error={errors.quantity}>
              <View style={styles.stepper}>
                <Pressable accessibilityRole="button" accessibilityLabel="减少数量" onPress={() => adjustQuantity(-1)} style={styles.stepButton}><Ionicons name="remove" size={20} color={colors.ink} /></Pressable>
                <Input value={quantity} onChangeText={setQuantity} keyboardType="decimal-pad" textAlign="center" style={styles.qtyInput} maxLength={7} error={Boolean(errors.quantity)} />
                <Pressable accessibilityRole="button" accessibilityLabel="增加数量" onPress={() => adjustQuantity(1)} style={styles.stepButton}><Ionicons name="add" size={20} color={colors.ink} /></Pressable>
              </View>
            </Field>
          </View>
          <View style={{ width: 94 }}>
            <Field label="单位">
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.unitScroller} contentContainerStyle={{ gap: 6 }}>
                {UNITS.map((entry) => <Pill key={entry} label={entry} selected={entry === unit} onPress={() => setUnit(entry)} tone="neutral" />)}
              </ScrollView>
            </Field>
          </View>
        </View>

        <View style={styles.twoColumns}>
          <View style={{ flex: 1 }}>
            <Field label="购买日期">
              <Pressable accessibilityRole="button" onPress={() => setDateTarget('purchase')} style={[styles.dateInput, errors.date && { borderColor: colors.danger }]}><Ionicons name="calendar-outline" size={17} color={colors.peachDeep} /><Text style={styles.dateText}>{formatDateShort(purchaseDate)}</Text></Pressable>
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="到期日期" hint="必填">
              <Pressable accessibilityRole="button" onPress={() => setDateTarget('expiry')} style={[styles.dateInput, errors.date && { borderColor: colors.danger }]}><Ionicons name="hourglass-outline" size={17} color={colors.warning} /><Text style={styles.dateText}>{formatDateShort(expiryDate)}</Text></Pressable>
            </Field>
          </View>
        </View>
        {errors.date ? <Text style={styles.inlineError}>{errors.date}</Text> : null}

        <Field label="存放位置">
          <View style={styles.storageRow}>
            {STORAGES.map((entry) => {
              const selected = storage === entry.key;
              return <Pressable key={entry.key} accessibilityRole="button" accessibilityState={{ selected }} onPress={() => setStorage(entry.key)} style={[styles.storageItem, selected && styles.storageSelected]}><Ionicons name={entry.glyph} size={18} color={selected ? colors.peachDeep : colors.muted} /><Text style={[styles.storageText, selected && { color: colors.peachDeep }]}>{entry.label}</Text></Pressable>;
            })}
          </View>
        </Field>

        <Field label="入手价格" hint="选填 · 元" error={errors.price}>
          <View style={styles.priceWrap}><Text style={styles.priceSymbol}>¥</Text><Input value={price} onChangeText={setPrice} placeholder="0.00" keyboardType="decimal-pad" maxLength={10} style={styles.priceInput} error={Boolean(errors.price)} /></View>
        </Field>

        <Field label="小备注" hint={`${note.length}/40`}>
          <Input value={note} onChangeText={(value) => setNote(value.slice(0, 40))} placeholder="口味、开封后保存方式，或想吃它的理由…" multiline maxLength={40} style={styles.noteInput} textAlignVertical="top" />
        </Field>
      </SheetModal>
      <CalendarModal visible={dateTarget !== null} value={dateTarget === 'purchase' ? purchaseDate : expiryDate} onClose={() => setDateTarget(null)} onSelect={(value) => { if (dateTarget === 'purchase') setPurchaseDate(value); else setExpiryDate(value); setErrors((old) => ({ ...old, date: '' })); }} title={dateTarget === 'purchase' ? '购买日期' : '什么时候到期'} />
    </>
  );
}

const styles = StyleSheet.create({
  eyebrow: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 13, color: colors.inkSoft, marginBottom: 9 },
  horizontalList: { gap: 9, paddingRight: 12, paddingVertical: 2 },
  preset: { width: 82, backgroundColor: colors.white, borderRadius: radius.md, paddingVertical: 9, paddingHorizontal: 5, alignItems: 'center', borderWidth: 1, borderColor: colors.line },
  presetIcon: { width: 44, height: 44, borderRadius: 16, backgroundColor: colors.butterSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 5 },
  presetText: { fontFamily: fonts.bold, fontSize: 11, fontWeight: '700', color: colors.ink, textAlign: 'center' },
  pressed: { opacity: 0.8, transform: [{ scale: 0.96 }] },
  barcodeBanner: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.mintSoft, borderRadius: radius.md, padding: 11, marginBottom: spacing.x4 },
  barcodeIcon: { width: 38, height: 38, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.75)', alignItems: 'center', justifyContent: 'center' },
  barcodeTitle: { fontFamily: fonts.bold, fontWeight: '700', color: colors.mintDeep, fontSize: 13 },
  barcodeValue: { fontFamily: fonts.medium, color: colors.inkSoft, fontSize: 11, marginTop: 1, letterSpacing: 0.7 },
  iconChoice: { width: 54, height: 54, borderRadius: 19, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: colors.line },
  iconChoiceSelected: { backgroundColor: colors.peachSoft, borderColor: colors.peach },
  twoColumns: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  stepButton: { width: 44, height: 52, borderRadius: 16, backgroundColor: colors.peachMist, alignItems: 'center', justifyContent: 'center' },
  qtyInput: { flex: 1, minWidth: 45, paddingHorizontal: 4 },
  unitScroller: { maxHeight: 52 },
  dateInput: { minHeight: 52, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.line, backgroundColor: colors.white, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 13, gap: 8 },
  dateText: { fontFamily: fonts.bold, fontWeight: '700', color: colors.ink, fontSize: 14 },
  inlineError: { color: colors.danger, fontSize: 12, marginTop: -9, marginBottom: 13 },
  storageRow: { flexDirection: 'row', gap: 8 },
  storageItem: { flex: 1, minHeight: 48, borderRadius: 16, backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 },
  storageSelected: { backgroundColor: colors.peachMist, borderColor: colors.peach },
  storageText: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 13, color: colors.muted },
  priceWrap: { position: 'relative', justifyContent: 'center' },
  priceSymbol: { position: 'absolute', left: 16, zIndex: 2, fontFamily: fonts.bold, fontWeight: '800', color: colors.peachDeep, fontSize: 16 },
  priceInput: { paddingLeft: 34 },
  noteInput: { minHeight: 88, paddingTop: 14 },
});

