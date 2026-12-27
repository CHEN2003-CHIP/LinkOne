import { Ionicons } from '@expo/vector-icons';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, shadow } from '@/theme';

type Tone = 'success' | 'info' | 'warning';
interface ToastValue { show: (message: string, tone?: Tone) => void }
const ToastContext = createContext<ToastValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [message, setMessage] = useState('');
  const [tone, setTone] = useState<Tone>('success');
  const progress = useRef(new Animated.Value(0)).current;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hide = useCallback(() => {
    Animated.timing(progress, { toValue: 0, duration: 180, useNativeDriver: true }).start();
  }, [progress]);

  const show = useCallback((nextMessage: string, nextTone: Tone = 'success') => {
    if (timer.current) clearTimeout(timer.current);
    setMessage(nextMessage);
    setTone(nextTone);
    progress.stopAnimation();
    Animated.spring(progress, { toValue: 1, friction: 8, tension: 80, useNativeDriver: true }).start();
    timer.current = setTimeout(hide, 2200);
  }, [hide, progress]);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const value = useMemo(() => ({ show }), [show]);
  const accent = tone === 'success' ? colors.mintDeep : tone === 'warning' ? colors.warning : colors.sky;
  const icon = tone === 'success' ? 'checkmark-circle' : tone === 'warning' ? 'alert-circle' : 'information-circle';

  return (
    <ToastContext.Provider value={value}>
      {children}
      <View pointerEvents="none" style={styles.layer}>
        <Animated.View style={[styles.toast, shadow.float, { opacity: progress, transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }] }]}>
          <View style={[styles.iconWrap, { backgroundColor: `${accent}20` }]}>
            <Ionicons name={icon} size={20} color={accent} />
          </View>
          <Text style={styles.text}>{message}</Text>
        </Animated.View>
      </View>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside ToastProvider');
  return context;
}

const styles = StyleSheet.create({
  layer: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 108, zIndex: 1000 },
  toast: { maxWidth: 380, marginHorizontal: 24, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.ink, paddingVertical: 10, paddingLeft: 10, paddingRight: 18, borderRadius: radius.pill },
  iconWrap: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.12)' },
  text: { color: colors.white, fontFamily: fonts.bold, fontWeight: '700', fontSize: 14, flexShrink: 1 },
});

