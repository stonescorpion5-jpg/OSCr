import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';
import RotaryControl from './RotaryControl';
import type { useMixer } from '../mixer/useMixer';
import { fxAlgorithms, fxParameterPath, fxTypePath } from '../mixer/fx';

type Props = { mixer: ReturnType<typeof useMixer>; visible: boolean; onClose: () => void };
const engineColor = ['#6de0bc', '#7caaff', '#c49bff', '#f0bc73'];

export default function FxRack({ mixer, visible, onClose }: Props) {
  const [engine, setEngine] = useState(1);
  const [picker, setPicker] = useState(false);
  const type = mixer.values[fxTypePath(engine)];
  const algorithm = useMemo(() => fxAlgorithms[typeof type === 'number' && type >= 0 && type < fxAlgorithms.length ? type : engine - 1] ?? fxAlgorithms[0], [engine, type]);
  const color = engineColor[engine - 1];
  const changeAlgorithm = (index: number) => {
    mixer.write(fxTypePath(engine), index, 'i');
    fxAlgorithms[index].parameters.forEach((parameter, number) => mixer.write(fxParameterPath(engine, number + 1), parameter.defaultValue));
    setPicker(false);
  };
  const parameterGroups = algorithm.parameters.reduce<{ name: string; parameters: typeof algorithm.parameters }[]>((groups, parameter) => {
    const group = groups.find(item => item.name === parameter.group);
    if (group) group.parameters.push(parameter); else groups.push({ name: parameter.group, parameters: [parameter] });
    return groups;
  }, []);
  return <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
    <View style={s.root}>
      <View style={s.header}><View><Text style={s.eyebrow}>XR18 / EFFECTS</Text><Text style={s.title}>FX Rack</Text></View><Pressable accessibilityRole="button" accessibilityLabel="Close FX rack" onPress={onClose} style={s.close}><Text style={s.closeText}>Done</Text></Pressable></View>
      <ScrollView contentContainerStyle={s.content}>
        <Text style={s.help}>Four true-stereo engines. Sends feed an engine; its return strip sets the effect level in the mix.</Text>
        <View style={s.engines}>{[1, 2, 3, 4].map(number => {
          const selected = engine === number;
          const selectedType = mixer.values[fxTypePath(number)];
          const selectedAlgorithm = fxAlgorithms[typeof selectedType === 'number' && selectedType >= 0 && selectedType < fxAlgorithms.length ? selectedType : number - 1] ?? fxAlgorithms[0];
          return <Pressable key={number} accessibilityRole="tab" accessibilityState={{ selected }} onPress={() => setEngine(number)} style={[s.engine, selected && { borderColor: engineColor[number - 1], backgroundColor: '#18252c' }]}><Text style={[s.engineName, { color: engineColor[number - 1] }]}>FX {number}</Text><Text style={s.engineType}>{selectedAlgorithm.name}</Text><Text style={s.engineFamily}>{selectedAlgorithm.family}</Text></Pressable>;
        })}</View>
        <View style={[s.editor, { borderColor: color }]}>
          <Text style={[s.eyebrow, { color }]}>FX {engine} / ALGORITHM</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={`Choose effect type, currently ${algorithm.name}`} onPress={() => setPicker(true)} style={s.algorithm}><View><Text style={s.algorithmName}>{algorithm.name}</Text><Text style={s.engineFamily}>{algorithm.family}</Text></View><Text style={[s.change, { color }]}>Change ›</Text></Pressable>
          <Text style={s.section}>PARAMETERS</Text>
          {parameterGroups.map(group => <View key={group.name} style={s.parameterGroup}><Text style={s.groupTitle}>{group.name}</Text><View style={s.parameters}>{group.parameters.map(parameter => {
            const index = algorithm.parameters.indexOf(parameter);
            const path = fxParameterPath(engine, index + 1);
            const raw = mixer.values[path]; const value = typeof raw === 'number' ? raw : parameter.defaultValue;
            const angle = -2.35 + value * 4.7;
            return <RotaryControl key={parameter.label} accessibilityLabel={`FX ${engine} ${parameter.label}`} accessibilityValueText={`${Math.round(value * 100)} percent`} value={value} onChange={next => mixer.write(path, next)} style={s.parameter}><Text style={s.parameterLabel}>{parameter.label}</Text><Text style={[s.parameterValue, { color }]}>{Math.round(value * 100)}%</Text><Svg width={88} height={88} viewBox="0 0 100 100" pointerEvents="none"><Circle cx={50} cy={50} r={41} fill="#172632" stroke="#354b5c" strokeWidth={3} /><Circle cx={50} cy={50} r={30} fill="#203747" /><Line x1={50 + Math.sin(angle) * 22} y1={50 - Math.cos(angle) * 22} x2={50 + Math.sin(angle) * 36} y2={50 - Math.cos(angle) * 36} stroke={color} strokeWidth={4} strokeLinecap="round" /></Svg><Text style={s.adjust}>DRAG UP / DOWN</Text></RotaryControl>;
          })}</View></View>)}
          <Text style={s.note}>Parameter labels are tailored to the selected algorithm. The XR18 stores each engine’s controls as its effect-specific parameter slots.</Text>
        </View>
      </ScrollView>
      <Modal visible={picker} transparent animationType="fade" onRequestClose={() => setPicker(false)}><View style={s.backdrop}><View style={s.picker}><Text style={s.section}>CHOOSE FX {engine} ALGORITHM</Text><ScrollView contentContainerStyle={s.options}>{fxAlgorithms.map((option, index) => <Pressable key={option.name} accessibilityRole="button" accessibilityState={{ selected: option.name === algorithm.name }} onPress={() => changeAlgorithm(index)} style={[s.option, option.name === algorithm.name && { borderColor: color, backgroundColor: '#1b2b31' }]}><Text style={[s.optionName, option.name === algorithm.name && { color }]}>{option.name}</Text><Text style={s.engineFamily}>{option.family}</Text></Pressable>)}</ScrollView></View></View></Modal>
    </View>
  </Modal>;
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0b1015' }, header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1, borderColor: '#26323d', backgroundColor: '#141c24' }, eyebrow: { color: '#8b9ba9', fontSize: 10, fontWeight: '700', letterSpacing: 1.8 }, title: { color: '#edf4f6', fontSize: 25, fontWeight: '700', marginTop: 4 }, close: { borderWidth: 1, borderColor: '#405363', borderRadius: 8, paddingHorizontal: 16, paddingVertical: 11, backgroundColor: '#1b2630' }, closeText: { color: '#edf4f6', fontSize: 13, fontWeight: '700' }, content: { padding: 18, gap: 18, alignSelf: 'center', width: '100%', maxWidth: 850 }, help: { color: '#8b9ba9', fontSize: 13, lineHeight: 20 }, engines: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, engine: { flex: 1, minWidth: 130, borderWidth: 1, borderColor: '#26323d', borderRadius: 8, backgroundColor: '#141c24', padding: 13, gap: 4 }, engineName: { fontSize: 11, fontWeight: '800', letterSpacing: 1 }, engineType: { color: '#edf4f6', fontSize: 13, fontWeight: '700' }, engineFamily: { color: '#8b9ba9', fontSize: 11 }, editor: { borderWidth: 1, borderRadius: 12, backgroundColor: '#141c24', padding: 18, gap: 18 }, algorithm: { minHeight: 68, borderWidth: 1, borderColor: '#405363', borderRadius: 8, backgroundColor: '#1b2630', paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, algorithmName: { color: '#edf4f6', fontSize: 19, fontWeight: '700', marginBottom: 3 }, change: { fontSize: 13, fontWeight: '700' }, section: { color: '#b5c4d2', fontSize: 11, fontWeight: '800', letterSpacing: 1.5 }, parameterGroup: { gap: 8 }, groupTitle: { color: '#718592', fontSize: 10, fontWeight: '700', letterSpacing: 1.2 }, parameters: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 }, parameter: { flexBasis: 150, flexGrow: 1, minWidth: 130, borderWidth: 1, borderColor: '#26323d', borderRadius: 8, backgroundColor: '#0e151c', padding: 13, gap: 5, alignItems: 'center' }, parameterLabel: { color: '#b5c4d2', fontSize: 12, fontWeight: '600' }, parameterValue: { fontSize: 13, fontWeight: '700', fontVariant: ['tabular-nums'] }, adjust: { color: '#718592', fontSize: 8, fontWeight: '700', letterSpacing: .7 }, note: { color: '#718592', fontSize: 11, lineHeight: 17 }, backdrop: { flex: 1, backgroundColor: '#000b', alignItems: 'center', justifyContent: 'center', padding: 20 }, picker: { width: '100%', maxWidth: 460, maxHeight: '80%', borderRadius: 12, padding: 18, gap: 14, borderWidth: 1, borderColor: '#405363', backgroundColor: '#0e151c' }, options: { gap: 8 }, option: { borderWidth: 1, borderColor: '#334351', borderRadius: 7, backgroundColor: '#1b2630', padding: 13, gap: 3 }, optionName: { color: '#edf4f6', fontSize: 14, fontWeight: '700' },
});
