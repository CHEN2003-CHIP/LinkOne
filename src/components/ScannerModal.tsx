import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Linking, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IconButton, Pill, PrimaryButton } from '@/components/ui';
import { useAppStore } from '@/store/AppStore';
import { colors, fonts, radius, shadow, spacing } from '@/theme';
import type { BarcodeProduct } from '@/types';

export interface ScanDetection {
  barcode: string;
  product?: BarcodeProduct;
  matched: boolean;
}

interface Props {
  visible: boolean;
  onClose: () => void;
  onDetected: (result: ScanDetection) => void;
}

export function ScannerModal(props: Props) {
  if (Platform.OS === 'web') return <WebScanner {...props} />;
  return <NativeScanner {...props} />;
}

function useDetector(visible: boolean, onDetected: (result: ScanDetection) => void) {
  const { barcodeCatalog } = useAppStore();
  const [handled, setHandled] = useState(false);
  useEffect(() => { if (visible) setHandled(false); }, [visible]);
  const detect = (raw: string) => {
    const barcode = raw.trim();
    if (handled || barcode.length < 6) return;
    setHandled(true);
    const product = barcodeCatalog[barcode];
    if (Platform.OS !== 'web') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    onDetected({ barcode, product, matched: Boolean(product) });
  };
  return { detect, handled };
}

function NativeScanner({ visible, onClose, onDetected }: Props) {
  const [permission, requestPermission] = useCameraPermissions();
  const [manual, setManual] = useState('');
  const { detect, handled } = useDetector(visible, onDetected);
  const scan = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) { setManual(''); return; }
    const animation = Animated.loop(Animated.sequence([
      Animated.timing(scan, { toValue: 1, duration: 1700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(scan, { toValue: 0, duration: 1700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
    ]));
    animation.start();
    return () => animation.stop();
  }, [visible, scan]);

  const ask = async () => {
    try { await requestPermission(); } catch { /* Permission can be requested again from settings. */ }
  };

  const granted = permission?.granted === true;
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen" statusBarTranslucent onRequestClose={onClose}>
      <SafeAreaView style={styles.nativeRoot}>
        {visible && granted ? (
          <CameraView
            style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'qr'] }}
            onBarcodeScanned={handled ? undefined : ({ data }) => detect(data)}
          />
        ) : null}
        {granted ? <View style={styles.cameraDim} /> : null}
        <LinearGradient colors={['rgba(25,20,17,0.86)', 'rgba(25,20,17,0.05)', 'rgba(25,20,17,0.88)']} locations={[0, 0.48, 1]} style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }} pointerEvents="none" />

        <View style={styles.nativeHeader}>
          <IconButton name="close" label="关闭扫码" onPress={onClose} backgroundColor="rgba(255,255,255,0.16)" color={colors.white} />
          <View style={{ alignItems: 'center' }}><Text style={styles.whiteTitle}>扫一扫，快速入库</Text><Text style={styles.whiteSub}>对准包装上的条形码</Text></View>
          <View style={{ width: 44 }} />
        </View>

        <View style={styles.cameraStage}>
          {granted ? (
            <View style={styles.finder}>
              <View style={[styles.corner, styles.cornerTL]} /><View style={[styles.corner, styles.cornerTR]} /><View style={[styles.corner, styles.cornerBL]} /><View style={[styles.corner, styles.cornerBR]} />
              <Animated.View style={[styles.scanLine, { transform: [{ translateY: scan.interpolate({ inputRange: [0, 1], outputRange: [0, 128] }) }] }]} />
              <View style={styles.finderBadge}><Ionicons name="barcode-outline" size={18} color={colors.peachDeep} /><Text style={styles.finderBadgeText}>保持条码完整入框</Text></View>
            </View>
          ) : (
            <View style={styles.permissionCard}>
              <View style={styles.permissionArt}><Ionicons name="barcode-outline" size={62} color={colors.peach} /></View>
              <Text style={styles.permissionTitle}>{permission?.canAskAgain === false ? '相机权限还没有打开' : '让妥妥看一眼包装条码'}</Text>
              <Text style={styles.permissionText}>相机只用于识别条形码，不会拍照、录像或上传任何画面。</Text>
              {permission?.canAskAgain === false ? (
                <PrimaryButton label="去系统设置开启" icon="settings-outline" onPress={() => void Linking.openSettings()} style={{ alignSelf: 'stretch', marginTop: 18 }} />
              ) : (
                <PrimaryButton label="允许使用相机" icon="camera-outline" onPress={() => void ask()} style={{ alignSelf: 'stretch', marginTop: 18 }} />
              )}
              {permission === null ? <Text style={styles.permissionLoading}>正在检查相机权限…</Text> : null}
            </View>
          )}
        </View>

        <View style={[styles.manualCard, shadow.float]}>
          <View style={styles.manualTitleRow}><Ionicons name="keypad-outline" size={17} color={colors.peachDeep} /><Text style={styles.manualTitle}>扫不到？手动输入条码</Text></View>
          <View style={styles.manualRow}>
            <TextInput value={manual} onChangeText={(value) => setManual(value.replace(/[^0-9]/g, '').slice(0, 14))} placeholder="输入包装上的数字条码" placeholderTextColor={colors.muted} keyboardType="number-pad" style={styles.manualInput} returnKeyType="search" onSubmitEditing={() => detect(manual)} />
            <Pressable accessibilityRole="button" accessibilityLabel="查询条码" onPress={() => detect(manual)} style={[styles.detectButton, manual.length < 6 && { opacity: 0.45 }]}><Ionicons name="arrow-forward" size={22} color={colors.white} /></Pressable>
          </View>
          <Text style={styles.manualHint}>已内置常见示例商品，未命中的条码可在下一步手动补全并记住。</Text>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const BAR_WIDTHS = [2, 4, 1, 3, 2, 5, 1, 2, 4, 1, 3, 2, 1, 5, 2, 3, 1, 4, 2, 1, 5, 2, 4, 1, 3, 2, 5, 1, 2, 4, 1, 3, 2, 1, 4, 2, 3, 1, 5, 2];

function WebScanner({ visible, onClose, onDetected }: Props) {
  const [manual, setManual] = useState('');
  const { detect } = useDetector(visible, onDetected);
  useEffect(() => { if (visible) setManual(''); }, [visible]);
  const demo: { label: string; code: string }[] = [
    { label: '海盐薯片', code: '6901234567892' },
    { label: '厚乳酸奶', code: '6923456789012' },
    { label: '未知条码', code: '6999999999999' },
  ];
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.webRoot}>
        <Pressable style={styles.webBackdrop} onPress={onClose} accessibilityLabel="关闭扫码" />
        <View style={[styles.webSheet, shadow.float]}>
          <View style={styles.webHandle} />
          <View style={styles.webHeader}><View><Text style={styles.webTitle}>扫一扫，快速入库</Text><Text style={styles.webSub}>预览模式 · 点击示例体验离线识别</Text></View><IconButton name="close" label="关闭扫码" onPress={onClose} backgroundColor={colors.bgDeep} /></View>
          <View style={styles.viewfinder}>
            <View style={styles.viewfinderGlow} />
            <View style={[styles.corner, styles.cornerTL, { borderColor: colors.peach }]} /><View style={[styles.corner, styles.cornerTR, { borderColor: colors.peach }]} /><View style={[styles.corner, styles.cornerBL, { borderColor: colors.peach }]} /><View style={[styles.corner, styles.cornerBR, { borderColor: colors.peach }]} />
            <View style={styles.barcodeArt}>{BAR_WIDTHS.map((width, index) => <View key={index} style={[styles.barcodeBar, { width }]} />)}</View>
            <View style={styles.webScanHint}><Ionicons name="camera-outline" size={15} color={colors.peachDeep} /><Text style={styles.webScanHintText}>真机将在这里显示相机画面</Text></View>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 2 }}>
            {demo.map((item) => <Pill key={item.code} label={item.label} tone="peach" onPress={() => detect(item.code)} icon="barcode-outline" />)}
          </ScrollView>
          <Text style={styles.manualTitle}>或者手动输入条码</Text>
          <View style={styles.manualRow}>
            <TextInput value={manual} onChangeText={(value) => setManual(value.replace(/[^0-9]/g, '').slice(0, 14))} placeholder="输入 6–14 位数字条码" placeholderTextColor={colors.muted} keyboardType="number-pad" style={styles.webInput} onSubmitEditing={() => detect(manual)} />
            <Pressable accessibilityRole="button" accessibilityLabel="查询条码" onPress={() => detect(manual)} style={[styles.detectButton, manual.length < 6 && { opacity: 0.45 }]}><Ionicons name="arrow-forward" size={22} color={colors.white} /></Pressable>
          </View>
          <Text style={styles.webFootnote}>离线商品表未命中时，会保留条码并请你补全名称与到期日。</Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  nativeRoot: { flex: 1, backgroundColor: '#211C19' },
  cameraDim: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(20,16,14,0.12)' },
  nativeHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.x4, paddingTop: 8 },
  whiteTitle: { fontFamily: fonts.heavy, fontWeight: '800', fontSize: 18, color: colors.white },
  whiteSub: { fontFamily: fonts.medium, fontSize: 12, color: 'rgba(255,255,255,0.72)', marginTop: 2 },
  cameraStage: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.x5 },
  finder: { width: 282, height: 178, borderRadius: 26, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.04)' },
  corner: { position: 'absolute', width: 30, height: 30, borderColor: '#FF9A57' },
  cornerTL: { left: 0, top: 0, borderLeftWidth: 4, borderTopWidth: 4, borderTopLeftRadius: 12 },
  cornerTR: { right: 0, top: 0, borderRightWidth: 4, borderTopWidth: 4, borderTopRightRadius: 12 },
  cornerBL: { left: 0, bottom: 0, borderLeftWidth: 4, borderBottomWidth: 4, borderBottomLeftRadius: 12 },
  cornerBR: { right: 0, bottom: 0, borderRightWidth: 4, borderBottomWidth: 4, borderBottomRightRadius: 12 },
  scanLine: { position: 'absolute', top: 16, left: 12, right: 12, height: 3, borderRadius: 2, backgroundColor: '#FF8A3D', shadowColor: '#FF8A3D', shadowOpacity: 0.9, shadowRadius: 7, shadowOffset: { width: 0, height: 0 } },
  finderBadge: { position: 'absolute', bottom: -46, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.92)', paddingHorizontal: 12, paddingVertical: 7, borderRadius: radius.pill },
  finderBadgeText: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 12, color: colors.inkSoft },
  permissionCard: { backgroundColor: 'rgba(255,255,255,0.09)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', borderRadius: 30, padding: 24, alignItems: 'center', width: '100%', maxWidth: 360 },
  permissionArt: { width: 112, height: 112, borderRadius: 38, backgroundColor: 'rgba(255,138,101,0.16)', alignItems: 'center', justifyContent: 'center', marginBottom: 18 },
  permissionTitle: { fontFamily: fonts.heavy, fontWeight: '800', fontSize: 20, color: colors.white, textAlign: 'center' },
  permissionText: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 21, color: 'rgba(255,255,255,0.68)', textAlign: 'center', marginTop: 8 },
  permissionLoading: { color: 'rgba(255,255,255,0.65)', marginTop: 10, fontSize: 12 },
  manualCard: { marginHorizontal: spacing.x4, marginBottom: 12, backgroundColor: colors.surface, borderRadius: 26, padding: 16 },
  manualTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 9 },
  manualTitle: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 13, color: colors.ink },
  manualRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  manualInput: { flex: 1, height: 50, borderRadius: 17, backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.line, paddingHorizontal: 15, color: colors.ink, fontFamily: fonts.medium, fontSize: 15 },
  detectButton: { width: 50, height: 50, borderRadius: 17, backgroundColor: colors.peach, alignItems: 'center', justifyContent: 'center' },
  manualHint: { fontFamily: fonts.regular, fontSize: 11, lineHeight: 17, color: colors.muted, marginTop: 8 },
  webRoot: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  webBackdrop: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(45,36,31,0.46)' },
  webSheet: { width: '100%', maxWidth: 520, backgroundColor: colors.bg, borderTopLeftRadius: 32, borderTopRightRadius: 32, paddingHorizontal: spacing.x5, paddingBottom: 24 },
  webHandle: { alignSelf: 'center', width: 42, height: 5, borderRadius: 3, backgroundColor: colors.lineStrong, marginTop: 10, marginBottom: 12 },
  webHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  webTitle: { fontFamily: fonts.heavy, fontWeight: '800', fontSize: 22, color: colors.ink },
  webSub: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted, marginTop: 3 },
  viewfinder: { height: 190, borderRadius: 26, backgroundColor: '#2D2724', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', marginBottom: 14 },
  viewfinderGlow: { position: 'absolute', width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(255,138,101,0.19)' },
  barcodeArt: { flexDirection: 'row', alignItems: 'stretch', gap: 3, height: 76, paddingHorizontal: 11, paddingVertical: 5, backgroundColor: colors.white, borderRadius: 10 },
  barcodeBar: { backgroundColor: '#2D241F', borderRadius: 1 },
  webScanHint: { position: 'absolute', bottom: 14, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.white, paddingHorizontal: 11, paddingVertical: 6, borderRadius: radius.pill },
  webScanHintText: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 11, color: colors.inkSoft },
  webInput: { flex: 1, height: 50, borderRadius: 17, backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.line, paddingHorizontal: 15, color: colors.ink, fontFamily: fonts.medium, fontSize: 15 },
  webFootnote: { fontFamily: fonts.regular, fontSize: 11, lineHeight: 17, color: colors.muted, marginTop: 9 },
});



