import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';
import RotaryControl from './RotaryControl';
import type { useMixer } from '../mixer/useMixer';
import { fxAlgorithms, fxParameterPath, fxParameterText, fxTypePath } from '../mixer/fx';

type Props = { mixer: ReturnType<typeof useMixer> };
const engineColor = ['#6de0bc', '#7caaff', '#c49bff', '#f0bc73'];

export default function FxRack({ mixer }: Props) {
  const [engine, setEngine] = useState(1);
  const [effectPicker, setEffectPicker] = useState(false);
  const [expandedTypes, setExpandedTypes] = useState<string[]>(['Reverb']);
  const type = mixer.values[fxTypePath(engine)];
  const algorithm = useMemo(() => fxAlgorithms[typeof type === 'number' && type >= 0 && type < fxAlgorithms.length ? type : engine - 1] ?? fxAlgorithms[0], [engine, type]);
  const color = engineColor[engine - 1];
  const effectTypes = ['Reverb', 'Delay', 'Modulation', 'Pitch', 'Dynamics', 'Utility'];
  const categoriesFor = (option: typeof fxAlgorithms[number]) => {
    if (option.name === 'Delay + Chamber') return ['Delay', 'Reverb'];
    if (option.name === 'Chorus + Chamber' || option.name === 'Flanger + Chamber') return ['Modulation', 'Reverb'];
    if (option.name === 'Delay + Chorus' || option.name === 'Delay + Flanger' || option.name === 'Modulation Delay') return ['Delay', 'Modulation'];
    return [option.family];
  };
  const changeAlgorithm = (index: number) => {
    mixer.write(fxTypePath(engine), index, 'i');
    fxAlgorithms[index].parameters.forEach((parameter, number) => mixer.write(fxParameterPath(engine, number + 1), parameter.defaultValue, parameter.options ? 'i' : 'f'));
    setExpandedTypes([fxAlgorithms[index].family]);
    setEffectPicker(false);
  };
  const toggleType = (typeName: string) => setExpandedTypes(current => current.includes(typeName) ? current.filter(item => item !== typeName) : [...current, typeName]);
  const parameterGroups = algorithm.parameters.reduce<{ name: string; parameters: typeof algorithm.parameters }[]>((groups, parameter) => {
    const group = groups.find(item => item.name === parameter.group);
    if (group) group.parameters.push(parameter); else groups.push({ name: parameter.group, parameters: [parameter] });
    return groups;
  }, []);
  return <View style={s.root}>
      <ScrollView contentContainerStyle={s.content}>
        <View><Text style={s.eyebrow}>XR18 / EFFECTS</Text><Text style={s.title}>FX Rack</Text></View>
        <Text style={s.help}>Four true-stereo engines. Sends feed an engine; its return strip sets the effect level in the mix.</Text>
        <View style={s.engines}>{[1, 2, 3, 4].map(number => {
          const selected = engine === number;
          const selectedType = mixer.values[fxTypePath(number)];
          const selectedAlgorithm = fxAlgorithms[typeof selectedType === 'number' && selectedType >= 0 && selectedType < fxAlgorithms.length ? selectedType : number - 1] ?? fxAlgorithms[0];
          return <Pressable key={number} accessibilityRole="tab" accessibilityState={{ selected }} onPress={() => setEngine(number)} style={[s.engine, selected && { borderColor: engineColor[number - 1], backgroundColor: '#18252c' }]}><Text style={[s.engineName, { color: engineColor[number - 1] }]}>FX {number}</Text><Text style={s.engineType}>{selectedAlgorithm.name}</Text><Text style={s.engineFamily}>{selectedAlgorithm.family}</Text></Pressable>;
        })}</View>
        <View style={[s.editor, { borderColor: color }]}>
          <Text style={[s.eyebrow, { color }]}>FX {engine} / ALGORITHM</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={`Choose effect, currently ${algorithm.name}`} onPress={() => { setExpandedTypes(categoriesFor(algorithm)); setEffectPicker(true); }} style={s.effectSelect}><View><Text style={s.dropdownLabel}>EFFECT</Text><Text style={s.effectName}>{algorithm.name}</Text><Text style={s.engineFamily}>{categoriesFor(algorithm).join(' + ')}</Text></View><Text style={[s.chevron, { color }]}>›</Text></Pressable>
          <Text style={s.section}>PARAMETERS</Text>
          {parameterGroups.map(group => <View key={group.name} style={s.parameterGroup}><Text style={s.groupTitle}>{group.name}</Text><View style={s.parameters}>{group.parameters.map(parameter => {
            const index = algorithm.parameters.indexOf(parameter);
            const path = fxParameterPath(engine, index + 1);
            const raw = mixer.values[path]; const value = typeof raw === 'number' ? raw : parameter.defaultValue;
            const valueText = fxParameterText(parameter, value);
            if (parameter.options) {
              const nextValue = (Math.round(value) + 1) % parameter.options.length;
              return <Pressable key={parameter.label} accessibilityRole="button" accessibilityLabel={`FX ${engine} ${parameter.label}`} accessibilityValue={{ text: valueText }} onPress={() => mixer.write(path, nextValue, 'i')} style={[s.parameter, s.choiceParameter]}><Text style={s.parameterLabel}>{parameter.label}</Text><Text style={[s.choiceValue, { color }]}>{valueText}</Text><Text style={s.adjust}>TAP TO CHANGE</Text></Pressable>;
            }
            const angle = -2.35 + value * 4.7;
            return <RotaryControl key={parameter.label} accessibilityLabel={`FX ${engine} ${parameter.label}`} accessibilityValueText={valueText} value={value} onChange={next => mixer.write(path, next)} style={s.parameter}><Text style={s.parameterLabel}>{parameter.label}</Text><Text style={[s.parameterValue, { color }]}>{valueText}</Text><Svg width={88} height={88} viewBox="0 0 100 100" pointerEvents="none"><Circle cx={50} cy={50} r={41} fill="#172632" stroke="#354b5c" strokeWidth={3} /><Circle cx={50} cy={50} r={30} fill="#203747" /><Line x1={50 + Math.sin(angle) * 22} y1={50 - Math.cos(angle) * 22} x2={50 + Math.sin(angle) * 36} y2={50 - Math.cos(angle) * 36} stroke={color} strokeWidth={4} strokeLinecap="round" /></Svg><Text style={s.adjust}>DRAG UP / DOWN</Text></RotaryControl>;
          })}</View></View>)}
          <Text style={s.note}>Parameter labels are tailored to the selected algorithm. The XR18 stores each engine’s controls as its effect-specific parameter slots.</Text>
        </View>
      </ScrollView>
      <Modal visible={effectPicker} transparent animationType="fade" onRequestClose={() => setEffectPicker(false)}><View style={s.backdrop}><View style={s.picker}><View style={s.pickerHeader}><Text style={s.section}>CHOOSE FX {engine} EFFECT</Text><Pressable accessibilityRole="button" accessibilityLabel="Close effect selector" onPress={() => setEffectPicker(false)}><Text style={s.close}>Done</Text></Pressable></View><ScrollView contentContainerStyle={s.tree}>{effectTypes.map(typeName => { const expanded = expandedTypes.includes(typeName); const effects = fxAlgorithms.map((option, index) => ({ option, index })).filter(({ option }) => categoriesFor(option).includes(typeName)); return <View key={typeName} style={s.treeGroup}><Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={() => toggleType(typeName)} style={[s.treeType, expanded && { borderColor: color }]}><Text style={s.treeTypeName}>{typeName} Effects</Text><Text style={s.count}>{effects.length}</Text><View style={s.treeChevronBox}><View style={[s.treeChevron, expanded ? s.treeChevronUp : s.treeChevronDown, { borderColor: expanded ? color : '#8b9ba9' }]} /></View></Pressable>{expanded && <View style={s.treeChildren}>{effects.map(({ option, index }) => <Pressable key={`${typeName}-${option.name}`} accessibilityRole="button" accessibilityState={{ selected: option.name === algorithm.name }} onPress={() => changeAlgorithm(index)} style={[s.treeEffect, option.name === algorithm.name && { borderColor: color, backgroundColor: '#1b2b31' }]}><View style={[s.branch, { backgroundColor: option.name === algorithm.name ? color : '#405363' }]} /><View style={{ flex: 1 }}><Text style={[s.optionName, option.name === algorithm.name && { color }]}>{option.name}</Text>{categoriesFor(option).length > 1 && <Text style={s.engineFamily}>{categoriesFor(option).join(' + ')}</Text>}</View></Pressable>)}</View>}</View>; })}</ScrollView></View></View></Modal>
    </View>;
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0b1015' }, eyebrow: { color: '#8b9ba9', fontSize: 10, fontWeight: '700', letterSpacing: 1.8 }, title: { color: '#edf4f6', fontSize: 25, fontWeight: '700', marginTop: 4 }, content: { padding: 18, gap: 18, alignSelf: 'center', width: '100%', maxWidth: 850 }, help: { color: '#8b9ba9', fontSize: 13, lineHeight: 20 }, engines: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, engine: { flex: 1, minWidth: 130, borderWidth: 1, borderColor: '#26323d', borderRadius: 8, backgroundColor: '#141c24', padding: 13, gap: 4 }, engineName: { fontSize: 11, fontWeight: '800', letterSpacing: 1 }, engineType: { color: '#edf4f6', fontSize: 13, fontWeight: '700' }, engineFamily: { color: '#8b9ba9', fontSize: 11 }, editor: { borderWidth: 1, borderRadius: 12, backgroundColor: '#141c24', padding: 18, gap: 18 }, effectSelect: { minHeight: 70, borderWidth: 1, borderColor: '#405363', borderRadius: 8, backgroundColor: '#1b2630', paddingHorizontal: 14, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, effectName: { color: '#edf4f6', fontSize: 17, fontWeight: '700', marginVertical: 3 }, chevron: { fontSize: 28, fontWeight: '400' }, dropdownLabel: { color: '#718592', fontSize: 9, fontWeight: '700', letterSpacing: 1 }, section: { color: '#b5c4d2', fontSize: 11, fontWeight: '800', letterSpacing: 1.5 }, parameterGroup: { gap: 8 }, groupTitle: { color: '#718592', fontSize: 10, fontWeight: '700', letterSpacing: 1.2 }, parameters: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 }, parameter: { flexBasis: 150, flexGrow: 1, minWidth: 130, borderWidth: 1, borderColor: '#26323d', borderRadius: 8, backgroundColor: '#0e151c', padding: 13, gap: 5, alignItems: 'center' }, parameterLabel: { color: '#b5c4d2', fontSize: 12, fontWeight: '600' }, parameterValue: { fontSize: 13, fontWeight: '700', fontVariant: ['tabular-nums'] }, adjust: { color: '#718592', fontSize: 8, fontWeight: '700', letterSpacing: .7 }, note: { color: '#718592', fontSize: 11, lineHeight: 17 }, backdrop: { flex: 1, backgroundColor: '#000b', alignItems: 'center', justifyContent: 'center', padding: 20 }, picker: { width: '100%', maxWidth: 520, maxHeight: '86%', borderRadius: 12, padding: 18, gap: 14, borderWidth: 1, borderColor: '#405363', backgroundColor: '#0e151c' }, pickerHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }, close: { color: '#edf4f6', fontSize: 13, fontWeight: '700', padding: 8 }, tree: { gap: 8 }, treeGroup: { gap: 5 }, treeType: { minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 14, borderWidth: 1, borderColor: '#334351', borderRadius: 7, backgroundColor: '#1b2630' }, treeTypeName: { color: '#edf4f6', fontSize: 17, fontWeight: '700' }, treeChevronBox: { position: 'absolute', left: '50%', top: '50%', width: 22, height: 22, marginLeft: -11, marginTop: -11, alignItems: 'center', justifyContent: 'center' }, treeChevron: { width: 9, height: 9, borderRightWidth: 2, borderBottomWidth: 2 }, treeChevronDown: { transform: [{ rotate: '45deg' }] }, treeChevronUp: { transform: [{ rotate: '225deg' }] }, count: { marginLeft: 'auto', color: '#718592', fontSize: 11 }, treeChildren: { gap: 5, marginLeft: 18, paddingLeft: 10, borderLeftWidth: 1, borderLeftColor: '#334351' }, treeEffect: { minHeight: 46, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderWidth: 1, borderColor: '#26323d', borderRadius: 6, backgroundColor: '#141c24' }, branch: { width: 6, height: 6, borderRadius: 3 }, optionName: { color: '#edf4f6', fontSize: 14, fontWeight: '700' },
  choiceParameter: { minHeight: 154, justifyContent: 'center' }, choiceValue: { fontSize: 20, fontWeight: '800', marginVertical: 18 },
});
