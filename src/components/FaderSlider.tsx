/* Reanimated worklets access shared values only after a gesture runs on the UI thread. */
/* eslint-disable react-hooks/exhaustive-deps, react-hooks/immutability, react-hooks/purity, react-hooks/refs */
import React, { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { type LayoutChangeEvent, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

type Props = {
  accessibilityLabel: string;
  color: string;
  disabled?: boolean;
  doubleTapValue?: number;
  onDragStateChange?: (dragging: boolean) => void;
  onValueChange: (value: number) => void;
  orientation?: 'horizontal' | 'vertical';
  style?: StyleProp<ViewStyle>;
  value: number;
};

const UPDATE_INTERVAL_MS = 33;
const clamp = (value: number) => Math.max(0, Math.min(1, value));

export default function FaderSlider({ accessibilityLabel, color, disabled = false, doubleTapValue, onDragStateChange, onValueChange, orientation = 'vertical', style, value }: Props) {
  const vertical = orientation === 'vertical';
  const displayValue = useSharedValue(clamp(value));
  const origin = useSharedValue(clamp(value));
  const travel = useSharedValue(1);
  const lastUpdateAt = useSharedValue(-UPDATE_INTERVAL_MS);
  const dragging = useRef(false);
  const latest = useRef({ onDragStateChange, onValueChange });
  useLayoutEffect(() => { latest.current = { onDragStateChange, onValueChange }; }, [onDragStateChange, onValueChange]);
  useEffect(() => {
    if (!dragging.current) displayValue.value = clamp(value);
  }, [displayValue, value]);

  const reportDragState = (active: boolean) => {
    dragging.current = active;
    latest.current.onDragStateChange?.(active);
  };
  const reportValue = (next: number) => latest.current.onValueChange(clamp(next));
  const handleDoubleTap = () => {
    if (doubleTapValue !== undefined) reportValue(doubleTapValue);
  };
  const onLayout = (event: LayoutChangeEvent) => {
    const length = vertical ? event.nativeEvent.layout.height - 68 : event.nativeEvent.layout.width - 24;
    travel.value = Math.max(1, length);
  };

  const pan = useMemo(() => Gesture.Pan()
    .enabled(!disabled)
    .minDistance(0)
    .onBegin(() => {
      origin.value = displayValue.value;
      lastUpdateAt.value = -UPDATE_INTERVAL_MS;
      runOnJS(reportDragState)(true);
    })
    .onUpdate(event => {
      const delta = vertical ? -event.translationY / travel.value : event.translationX / travel.value;
      const next = Math.max(0, Math.min(1, origin.value + delta));
      displayValue.value = next;
      const now = Date.now();
      if (now - lastUpdateAt.value >= UPDATE_INTERVAL_MS) {
        lastUpdateAt.value = now;
        runOnJS(reportValue)(next);
      }
    })
    .onFinalize(() => {
      runOnJS(reportValue)(displayValue.value);
      runOnJS(reportDragState)(false);
    }), [disabled, displayValue, lastUpdateAt, origin, reportDragState, reportValue, travel, vertical]);
  const doubleTap = useMemo(() => Gesture.Tap()
    .enabled(!disabled && doubleTapValue !== undefined)
    .numberOfTaps(2)
    .maxDuration(220)
    .onEnd((_, success) => {
      if (!success || doubleTapValue === undefined) return;
      displayValue.value = Math.max(0, Math.min(1, doubleTapValue));
      runOnJS(handleDoubleTap)();
    }), [disabled, displayValue, doubleTapValue, handleDoubleTap]);
  const gesture = useMemo(() => Gesture.Simultaneous(pan, doubleTap), [doubleTap, pan]);

  const capStyle = useAnimatedStyle(() => vertical
    ? { bottom: displayValue.value * travel.value }
    : { left: 4 + displayValue.value * travel.value });
  const fillStyle = useAnimatedStyle(() => vertical
    ? { height: displayValue.value * travel.value }
    : { width: displayValue.value * travel.value });

  return <Animated.View onLayout={onLayout} style={[s.root, style, disabled && s.disabled]}>
      <View style={[s.track, vertical ? s.verticalTrack : s.horizontalTrack]} />
      <Animated.View style={[s.fill, { backgroundColor: color }, vertical ? s.verticalFill : s.horizontalFill, fillStyle]} />
      <GestureDetector gesture={gesture}>
        <Animated.View
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          accessibilityLabel={accessibilityLabel}
          accessibilityRole="adjustable"
          accessibilityState={{ disabled }}
          accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}
          onAccessibilityAction={event => {
            if (disabled) return;
            const next = clamp(value + (event.nativeEvent.actionName === 'increment' ? .01 : -.01));
            displayValue.value = next;
            onValueChange(next);
          }}
          style={[s.cap, vertical ? s.verticalCap : s.horizontalCap, capStyle]}
        >
          <View style={[s.capFace, { borderColor: color }]}><View style={[s.capLine, { backgroundColor: color }, vertical ? s.verticalCapLine : s.horizontalCapLine]} /></View>
        </Animated.View>
      </GestureDetector>
    </Animated.View>;
}

const s = StyleSheet.create({
  root: { position: 'relative' },
  disabled: { opacity: .35 },
  track: { position: 'absolute', borderRadius: 2, backgroundColor: '#303f4b' },
  verticalTrack: { top: 34, bottom: 34, left: '50%', width: 4, marginLeft: -2 },
  horizontalTrack: { left: 12, right: 12, top: '50%', height: 4, marginTop: -2 },
  fill: { position: 'absolute', borderRadius: 2 },
  verticalFill: { bottom: 34, left: '50%', width: 4, marginLeft: -2 },
  horizontalFill: { left: 12, top: '50%', height: 4, marginTop: -2 },
  cap: { position: 'absolute', padding: 2, borderRadius: 4, backgroundColor: '#0b1117', shadowColor: '#000', shadowOpacity: .45, shadowRadius: 3, shadowOffset: { width: 0, height: 2 }, elevation: 4 },
  verticalCap: { left: '50%', marginLeft: -18, width: 36, height: 68 },
  horizontalCap: { top: '50%', marginTop: -17, width: 16, height: 34 },
  capFace: { flex: 1, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderRadius: 2, backgroundColor: '#141c24' },
  capLine: { borderRadius: 1 },
  verticalCapLine: { width: 20, height: 3 },
  horizontalCapLine: { width: 2, height: 22 },
});
