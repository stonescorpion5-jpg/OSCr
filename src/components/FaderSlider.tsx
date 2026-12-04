import React, { useLayoutEffect, useRef, useState } from 'react';
import { PanResponder, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

type Props = {
  accessibilityLabel: string;
  color: string;
  disabled?: boolean;
  onValueChange: (value: number) => void;
  orientation?: 'horizontal' | 'vertical';
  style?: StyleProp<ViewStyle>;
  value: number;
};

const clamp = (value: number) => Math.max(0, Math.min(1, value));

export default function FaderSlider({ accessibilityLabel, color, disabled = false, onValueChange, orientation = 'vertical', style, value }: Props) {
  const [size, setSize] = useState({ width: 1, height: 1 });
  const origin = useRef(value);
  const latest = useRef({ disabled, onValueChange, orientation, size, value });
  useLayoutEffect(() => { latest.current = { disabled, onValueChange, orientation, size, value }; }, [disabled, onValueChange, orientation, size, value]);
  // The stable responder reads current props from a ref for the duration of a drag.
  // eslint-disable-next-line react-hooks/refs
  const [drag] = useState(() => PanResponder.create({
    onStartShouldSetPanResponder: () => !latest.current.disabled,
    onStartShouldSetPanResponderCapture: () => !latest.current.disabled,
    onMoveShouldSetPanResponder: () => !latest.current.disabled,
    onMoveShouldSetPanResponderCapture: () => !latest.current.disabled,
    onPanResponderGrant: () => { origin.current = latest.current.value; },
    onPanResponderMove: (_, gesture) => {
      const current = latest.current;
      const travel = Math.max(1, current.orientation === 'vertical' ? current.size.height - 68 : current.size.width - 24);
      const delta = current.orientation === 'vertical' ? -gesture.dy / travel : gesture.dx / travel;
      current.onValueChange(clamp(origin.current + delta));
    },
    onPanResponderTerminationRequest: () => false,
  }));
  const vertical = orientation === 'vertical';
  const inset = vertical ? 34 : 12;
  const travel = Math.max(1, (vertical ? size.height - 68 : size.width - 24));
  const position = inset + clamp(value) * travel;
  return <View
    {...drag.panHandlers}
    accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
    accessibilityLabel={accessibilityLabel}
    accessibilityRole="adjustable"
    accessibilityState={{ disabled }}
    accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}
    onAccessibilityAction={event => !disabled && onValueChange(clamp(value + (event.nativeEvent.actionName === 'increment' ? .01 : -.01)))}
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
