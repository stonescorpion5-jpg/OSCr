import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { PanResponder, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

type Props = {
  accessibilityLabel: string;
  color: string;
  disabled?: boolean;
  onDragStateChange?: (dragging: boolean) => void;
  onValueChange: (value: number) => void;
  orientation?: 'horizontal' | 'vertical';
  style?: StyleProp<ViewStyle>;
  value: number;
};

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const UPDATE_INTERVAL_MS = 33;

export default function FaderSlider({ accessibilityLabel, color, disabled = false, onDragStateChange, onValueChange, orientation = 'vertical', style, value }: Props) {
  const [size, setSize] = useState({ width: 1, height: 1 });
  const [displayValue, setDisplayValue] = useState(value);
  const origin = useRef(value);
  const dragging = useRef(false);
  const pendingValue = useRef<number | null>(null);
  const updateTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastUpdate = useRef(0);
  const latest = useRef({ disabled, onDragStateChange, onValueChange, orientation, size, value });
  useLayoutEffect(() => { latest.current = { disabled, onDragStateChange, onValueChange, orientation, size, value }; }, [disabled, onDragStateChange, onValueChange, orientation, size, value]);
  useEffect(() => {
    if (!dragging.current) setDisplayValue(value);
  }, [value]);
  useEffect(() => () => { if (updateTimer.current) clearTimeout(updateTimer.current); }, []);
  const flushPendingValue = () => {
    if (updateTimer.current) { clearTimeout(updateTimer.current); updateTimer.current = null; }
    const next = pendingValue.current;
    pendingValue.current = null;
    if (next === null) return;
    lastUpdate.current = Date.now();
    latest.current.onValueChange(next);
  };
  const queueValueChange = (next: number) => {
    pendingValue.current = next;
    const delay = Math.max(0, UPDATE_INTERVAL_MS - (Date.now() - lastUpdate.current));
    if (delay === 0) flushPendingValue();
    else if (!updateTimer.current) updateTimer.current = setTimeout(flushPendingValue, delay);
  };
  // The stable responder reads current props from a ref for the duration of a drag.
  // eslint-disable-next-line react-hooks/refs
  const [drag] = useState(() => PanResponder.create({
    onStartShouldSetPanResponder: () => !latest.current.disabled,
    onStartShouldSetPanResponderCapture: () => !latest.current.disabled,
    onMoveShouldSetPanResponder: () => !latest.current.disabled,
    onMoveShouldSetPanResponderCapture: () => !latest.current.disabled,
    onPanResponderGrant: () => { dragging.current = true; latest.current.onDragStateChange?.(true); origin.current = latest.current.value; },
    onPanResponderMove: (_, gesture) => {
      const current = latest.current;
      const travel = Math.max(1, current.orientation === 'vertical' ? current.size.height - 68 : current.size.width - 24);
      const delta = current.orientation === 'vertical' ? -gesture.dy / travel : gesture.dx / travel;
      const next = clamp(origin.current + delta);
      setDisplayValue(next);
      queueValueChange(next);
    },
    onPanResponderRelease: () => { flushPendingValue(); dragging.current = false; latest.current.onDragStateChange?.(false); },
    onPanResponderTerminate: () => { flushPendingValue(); dragging.current = false; latest.current.onDragStateChange?.(false); },
    onPanResponderTerminationRequest: () => false,
  }));
  const vertical = orientation === 'vertical';
  const inset = vertical ? 34 : 12;
  const travel = Math.max(1, (vertical ? size.height - 68 : size.width - 24));
  const position = inset + clamp(displayValue) * travel;
  return <View
    {...drag.panHandlers}
    accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
    accessibilityLabel={accessibilityLabel}
    accessibilityRole="adjustable"
    accessibilityState={{ disabled }}
    accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}
    onAccessibilityAction={event => {
      if (disabled) return;
      const next = clamp(value + (event.nativeEvent.actionName === 'increment' ? .01 : -.01));
      setDisplayValue(next);
      onValueChange(next);
    }}
    onLayout={event => setSize({ width: event.nativeEvent.layout.width, height: event.nativeEvent.layout.height })}
    style={[s.root, style, disabled && s.disabled]}
  >
    <View style={[s.track, vertical ? s.verticalTrack : s.horizontalTrack]} />
    <View style={[s.fill, { backgroundColor: color }, vertical ? { bottom: inset, left: '50%', width: 4, marginLeft: -2, height: Math.max(0, position - inset) } : { left: inset, top: '50%', height: 4, marginTop: -2, width: Math.max(0, position - inset) }]} />
    <View style={[s.cap, vertical ? { left: '50%', bottom: position - 34, marginLeft: -18, width: 36, height: 68 } : { top: '50%', left: position - 8, marginTop: -17, width: 16, height: 34 }]}>
      <View style={[s.capFace, { borderColor: color }]}><View style={[s.capLine, { backgroundColor: color }, vertical ? { width: 20, height: 3 } : { width: 2, height: 22 }]} /></View>
    </View>
  </View>;
}

const s = StyleSheet.create({
  root: { position: 'relative' },
  disabled: { opacity: .35 },
  track: { position: 'absolute', borderRadius: 2, backgroundColor: '#303f4b' },
  verticalTrack: { top: 34, bottom: 34, left: '50%', width: 4, marginLeft: -2 },
  horizontalTrack: { left: 12, right: 12, top: '50%', height: 4, marginTop: -2 },
  fill: { position: 'absolute', borderRadius: 2 },
  cap: { position: 'absolute', padding: 2, borderRadius: 4, backgroundColor: '#0b1117', shadowColor: '#000', shadowOpacity: .45, shadowRadius: 3, shadowOffset: { width: 0, height: 2 }, elevation: 4 },
  capFace: { flex: 1, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderRadius: 2, backgroundColor: '#141c24' },
  capLine: { borderRadius: 1 },
});
