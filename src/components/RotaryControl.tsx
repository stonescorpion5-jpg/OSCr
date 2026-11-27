import React, { type ReactNode, useLayoutEffect, useRef, useState } from 'react';
import { PanResponder, type StyleProp, View, type ViewStyle } from 'react-native';

type Props = {
  accessibilityLabel: string;
  accessibilityValueText: string;
  children: ReactNode;
  disabled?: boolean;
  onChange: (value: number) => void;
  onDragStateChange?: (dragging: boolean) => void;
  step?: number;
  style?: StyleProp<ViewStyle>;
  value: number;
};

const clamp = (value: number) => Math.max(0, Math.min(1, value));

export default function RotaryControl({ accessibilityLabel, accessibilityValueText, children, disabled = false, onChange, onDragStateChange, step = 1 / 144, style, value }: Props) {
  const latest = useRef({ disabled, onChange, onDragStateChange, step, value });
  useLayoutEffect(() => { latest.current = { disabled, onChange, onDragStateChange, step, value }; }, [disabled, onChange, onDragStateChange, step, value]);
  const origin = useRef(0);
  const lastSent = useRef(value);
  const update = (next: number) => {
    const current = latest.current;
    const quantized = clamp(Math.round(next / current.step) * current.step);
    if (!current.disabled && quantized !== lastSent.current) {
      lastSent.current = quantized;
      current.onChange(quantized);
    }
  };
  // The responder reads current props through refs while a drag is active.
  // eslint-disable-next-line react-hooks/refs
  const [drag] = useState(() => PanResponder.create({
    onStartShouldSetPanResponder: () => !latest.current.disabled,
    onStartShouldSetPanResponderCapture: () => !latest.current.disabled,
    onMoveShouldSetPanResponder: () => !latest.current.disabled,
    onMoveShouldSetPanResponderCapture: () => !latest.current.disabled,
    onPanResponderGrant: () => {
      origin.current = latest.current.value;
      lastSent.current = latest.current.value;
      latest.current.onDragStateChange?.(true);
    },
    onPanResponderMove: (_, gesture) => update(origin.current - gesture.dy / 175),
    onPanResponderRelease: () => latest.current.onDragStateChange?.(false),
    onPanResponderTerminate: () => latest.current.onDragStateChange?.(false),
    onPanResponderTerminationRequest: () => false,
  }));

  return <View
    {...drag.panHandlers}
    accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
    accessibilityHint="Swipe up or down to adjust"
    accessibilityLabel={accessibilityLabel}
    accessibilityRole="adjustable"
    accessibilityState={{ disabled }}
    accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100), text: accessibilityValueText }}
    onAccessibilityAction={event => update(value + (event.nativeEvent.actionName === 'increment' ? step : -step))}
    style={style}
  >{children}</View>;
}
