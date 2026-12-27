import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CalendarModal } from '@/components/CalendarModal';
import { useToast } from '@/components/Toast';
import { Field, Input, Pill, PrimaryButton, SegmentedControl, SheetModal } from '@/components/ui';
import { ACCOUNTS, EXPENSE_CATEGORIES, INCOME_CATEGORIES, categoryMeta } from '@/data/catalog';
import { formatDateShort, toDateKey } from '@/domain/date';
import { formatAmountInput, parseAmountToCents } from '@/domain/finance';
import { useAppStore } from '@/store/AppStore';
import { colors, fonts, radius, spacing } from '@/theme';
import type { Transaction } from '@/types';

interface Props {
  visible: boolean;
  onClose: () => void;
  initial?: Transaction | null;
  onDeleteRequest?: (transaction: Transaction) => void;
}

export function TransactionFormModal({ visible, onClose, initial, onDeleteRequest }: Props) {
  const { saveTransaction } = useAppStore();
  const { show } = useToast();
  const [type, setType] = useState<Transaction['type']>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('餐饮');
  const [account, setAccount] = useState('微信');
  const [date, setDate] = useState(toDateKey());
  const [note, setNote] = useState('');
  const [dateOpen, setDateOpen] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!visible) return;
    setErrors({});
    if (initial) {
      setType(initial.type);
      setAmount(formatAmountInput(initial.amount));
      setCategory(initial.category);
      setAccount(initial.account);
      setDate(initial.date);
      setNote(initial.note ?? '');
    } else {
      setType('expense');
      setAmount('');
      setCategory('餐饮');
      setAccount('微信');
      setDate(toDateKey());
      setNote('');
    }
  }, [visible, initial]);

  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const switchType = (next: Transaction['type']) => {
    setType(next);
    setCategory(next === 'expense' ? '餐饮' : '工资');
    setErrors({});
  };

  const submit = () => {
    const cents = parseAmountToCents(amount);
    if (cents === null) {
      setErrors({ amount: amount.trim() ? '请输入正确的金额，最多两位小数' : '先输入这笔账的金额吧' });
      return;
    }
    saveTransaction({ id: initial?.id, type, amount: cents, category, account, note: note.trim() || undefined, date });
    show(initial ? '账单已经更新好啦' : type === 'expense' ? `记下了一笔支出 ${formatMoneyText(cents)}` : `记下了一笔收入 ${formatMoneyText(cents)}`);
    onClose();
  };

  const meta = categoryMeta(category, type);

  return (
    <>
      <SheetModal
        visible={visible}
        onClose={onClose}
        title={initial ? '编辑这笔账' : '记一笔'}
        footer={
          <View>
            <PrimaryButton label={initial ? '保存修改' : '记下这笔'} icon="checkmark-circle-outline" onPress={submit} />
            {initial && onDeleteRequest ? <Pressable accessibilityRole="button" onPress={() => onDeleteRequest(initial)} style={styles.deleteLink}><Ionicons name="trash-outline" size={16} color={colors.danger} /><Text style={styles.deleteText}>删除这笔账单</Text></Pressable> : null}
          </View>
        }
      >
        <View style={{ marginBottom: spacing.x4 }}><SegmentedControl options={[{ value: 'expense', label: '支出', icon: 'arrow-up-circle-outline' }, { value: 'income', label: '收入', icon: 'arrow-down-circle-outline' }]} value={type} onChange={switchType} /></View>

        <View style={[styles.amountCard, { backgroundColor: type === 'expense' ? colors.peachMist : colors.mintMist }]}>
          <Text style={[styles.amountLabel, { color: type === 'expense' ? colors.peachDeep : colors.mintDeep }]}>{type === 'expense' ? '花了多少' : '收入多少'}</Text>
          <View style={styles.amountRow}>
            <Text style={[styles.currency, { color: type === 'expense' ? colors.peachDeep : colors.mintDeep }]}>¥</Text>
            <Input value={amount} onChangeText={(value) => { setAmount(value.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1')); if (errors.amount) setErrors({}); }} placeholder="0.00" keyboardType="decimal-pad" maxLength={10} style={[styles.amountInput, { color: type === 'expense' ? colors.ink : '#1F746A' }]} error={Boolean(errors.amount)} autoFocus={!initial} />
          </View>
          {errors.amount ? <Text style={styles.errorText}>{errors.amount}</Text> : null}
        </View>

        <Field label="花在了哪里" hint={meta.key}>
          <View style={styles.categoryGrid}>
            {categories.map((entry) => {
              const selected = entry.key === category;
              return (
                <Pressable key={entry.key} accessibilityRole="button" accessibilityLabel={entry.key} accessibilityState={{ selected }} onPress={() => setCategory(entry.key)} style={({ pressed }) => [styles.categoryItem, pressed && { opacity: 0.75 }]}>
                  <View style={[styles.categoryIcon, { backgroundColor: entry.soft }, selected && { borderWidth: 2.5, borderColor: entry.color }]}><Ionicons name={entry.glyph as keyof typeof Ionicons.glyphMap} size={22} color={entry.color} /></View>
                  <Text style={[styles.categoryText, selected && { color: entry.color, fontWeight: '800' }]}>{entry.key}</Text>
                </Pressable>
              );
            })}
          </View>
        </Field>

        <Field label="付款账户">
          <View style={styles.wrap}>
            {ACCOUNTS.map((entry) => <Pill key={entry} label={entry} selected={account === entry} onPress={() => setAccount(entry)} tone={type === 'expense' ? 'peach' : 'mint'} />)}
          </View>
        </Field>

        <Field label="日期">
          <Pressable accessibilityRole="button" accessibilityLabel={`选择日期，当前${formatDateShort(date)}`} onPress={() => setDateOpen(true)} style={styles.dateInput}><View style={styles.dateIcon}><Ionicons name="calendar-outline" size={18} color={colors.peachDeep} /></View><Text style={styles.dateText}>{formatDateShort(date)}</Text><Text style={styles.dateHint}>点按更换</Text><Ionicons name="chevron-forward" size={17} color={colors.lineStrong} /></Pressable>
        </Field>

        <Field label="写点备注" hint={`${note.length}/40`}>
          <Input value={note} onChangeText={(value) => setNote(value.slice(0, 40))} placeholder={type === 'expense' ? '比如：和朋友吃了一顿火锅' : '比如：本月兼职工资'} maxLength={40} returnKeyType="done" />
        </Field>
        <View style={styles.tip}><Ionicons name="lock-closed-outline" size={14} color={colors.muted} /><Text style={styles.tipText}>这笔账只保存在你的设备里，随时可以回来修改。</Text></View>
      </SheetModal>
      <CalendarModal visible={dateOpen} value={date} onClose={() => setDateOpen(false)} onSelect={setDate} title="这笔账的日期" />
    </>
  );
}

function formatMoneyText(cents: number) {
  return `¥${(cents / 100).toFixed(2)}`;
}

const styles = StyleSheet.create({
  amountCard: { borderRadius: 26, paddingHorizontal: 18, paddingTop: 13, paddingBottom: 12, marginBottom: spacing.x4, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.8)' },
  amountLabel: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 12 },
  amountRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  currency: { fontFamily: fonts.heavy, fontWeight: '800', fontSize: 28, marginRight: 7 },
  amountInput: { flex: 1, minHeight: 58, backgroundColor: 'transparent', borderWidth: 0, paddingHorizontal: 0, fontFamily: fonts.heavy, fontWeight: '800', fontSize: 36, letterSpacing: -1 },
  errorText: { color: colors.danger, fontFamily: fonts.medium, fontSize: 12, marginTop: 2 },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -3 },
  categoryItem: { width: '20%', alignItems: 'center', paddingVertical: 5 },
  categoryIcon: { width: 48, height: 48, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  categoryText: { fontFamily: fonts.medium, fontWeight: '600', fontSize: 11.5, color: colors.inkSoft, marginTop: 5 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  dateInput: { minHeight: 54, borderRadius: radius.md, backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.line, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 11 },
  dateIcon: { width: 34, height: 34, borderRadius: 12, backgroundColor: colors.peachMist, alignItems: 'center', justifyContent: 'center' },
  dateText: { flex: 1, fontFamily: fonts.bold, fontWeight: '700', fontSize: 15, color: colors.ink },
  dateHint: { fontFamily: fonts.regular, fontSize: 11, color: colors.muted },
  tip: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingBottom: 10 },
  tipText: { fontFamily: fonts.regular, fontSize: 11.5, color: colors.muted },
  deleteLink: { minHeight: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  deleteText: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 13, color: colors.danger },
});
