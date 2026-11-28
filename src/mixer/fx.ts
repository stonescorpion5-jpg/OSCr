export type FxParameter = { label: string; defaultValue: number; group: string };
export type FxAlgorithm = { name: string; family: 'Reverb' | 'Delay' | 'Modulation' | 'Pitch' | 'Dynamics' | 'Utility'; parameters: FxParameter[] };

const p = (group: string, entries: [string, number][]): FxParameter[] => entries.map(([label, defaultValue]) => ({ group, label, defaultValue }));
const reverb = (name: string, d: [number, number, number, number, number, number]): FxAlgorithm => ({ name, family: 'Reverb', parameters: [...p('SPACE', [['Decay', d[0]], ['Pre-delay', d[1]], ['Size', d[2]]]), ...p('TONE', [['Low cut', d[3]], ['Damping', d[4]], ['Mix', d[5]]])] });
const effect = (name: string, family: FxAlgorithm['family'], groups: [string, [string, number][]][]): FxAlgorithm => ({ name, family, parameters: groups.flatMap(([group, parameters]) => p(group, parameters)) });

// The XR18 exposes effect-dependent /fx/N/par slots. The grouped layouts keep
// the most useful performance controls together without forcing every effect
// into the same four-control template.
export const fxAlgorithms: FxAlgorithm[] = [
  reverb('Hall Reverb', [.58, .22, .68, .18, .55, .32]), reverb('Ambience Reverb', [.32, .08, .4, .2, .62, .28]), reverb('Rich Plate', [.52, .16, .58, .16, .48, .3]), reverb('Room Reverb', [.35, .12, .42, .2, .58, .25]), reverb('Chamber Reverb', [.44, .14, .5, .18, .52, .28]), reverb('Vintage Reverb', [.48, .1, .55, .22, .45, .3]), reverb('Vintage Room', [.36, .06, .43, .2, .57, .25]), reverb('Plate Reverb', [.46, .16, .56, .16, .5, .28]),
  { name: 'Stereo Delay', family: 'Delay', parameters: [...p('TIME', [['Left time', .36], ['Right time', .44], ['Sync', .5]]), ...p('REPEATS', [['Feedback', .42], ['Cross feedback', .2]]), ...p('TONE / MIX', [['High cut', .62], ['Mix', .35]])] },
  { name: '3-Tap Delay', family: 'Delay', parameters: [...p('TAPS', [['Tap 1 time', .22], ['Tap 2 time', .42], ['Tap 3 time', .62], ['Tap 1 level', .7], ['Tap 2 level', .52], ['Tap 3 level', .38]]), ...p('OUTPUT', [['Feedback', .28], ['Mix', .34]])] },
  { name: 'Ping-Pong Delay', family: 'Delay', parameters: [...p('TIME', [['Time', .38], ['Spread', .65]]), ...p('REPEATS', [['Feedback', .43], ['Ducking', .2]]), ...p('TONE / MIX', [['High cut', .6], ['Mix', .34]])] },
  { name: 'Tape Delay', family: 'Delay', parameters: [...p('TIME', [['Time', .36], ['Wow', .18], ['Flutter', .16]]), ...p('REPEATS', [['Feedback', .44], ['Saturation', .28]]), ...p('TONE / MIX', [['Tone', .55], ['Mix', .32]])] },
  { name: 'Stereo Chorus', family: 'Modulation', parameters: [...p('MOVEMENT', [['Rate', .3], ['Depth', .48], ['Delay', .35]]), ...p('TONE / MIX', [['Tone', .56], ['Stereo width', .72], ['Mix', .28]])] },
  { name: 'Stereo Flanger', family: 'Modulation', parameters: [...p('MOVEMENT', [['Rate', .28], ['Depth', .52], ['Manual', .42]]), ...p('CHARACTER', [['Feedback', .4], ['Phase', .5], ['Mix', .24]])] },
  { name: 'Stereo Phaser', family: 'Modulation', parameters: [...p('MOVEMENT', [['Rate', .24], ['Depth', .5], ['Stages', .45]]), ...p('CHARACTER', [['Feedback', .36], ['Color', .54], ['Mix', .25]])] },
  { name: 'Rotary Speaker', family: 'Modulation', parameters: [...p('SPEED', [['Slow speed', .25], ['Fast speed', .72], ['Acceleration', .48]]), ...p('TONE / MIX', [['Horn balance', .58], ['Drive', .22], ['Mix', .5]])] },
  { name: 'Stereo Tremolo', family: 'Modulation', parameters: [...p('MOVEMENT', [['Rate', .35], ['Depth', .54], ['Shape', .5]]), ...p('OUTPUT', [['Stereo phase', .5], ['Level', .65]])] },
  { name: 'Stereo Pitch Shifter', family: 'Pitch', parameters: [...p('PITCH', [['Semitones', .58], ['Fine tune', .5], ['Delay', .12]]), ...p('VOICE', [['Feedback', .1], ['Tone', .58], ['Mix', .3]])] },
  { name: 'Dual Pitch Shifter', family: 'Pitch', parameters: [...p('PITCH', [['Voice 1 pitch', .42], ['Voice 2 pitch', .62], ['Voice 1 level', .58], ['Voice 2 level', .54]]), ...p('OUTPUT', [['Delay', .12], ['Feedback', .08], ['Mix', .32]])] },
  { name: 'Stereo Graphic EQ', family: 'Utility', parameters: [...p('LOW', [['63 Hz', .5], ['125 Hz', .5], ['250 Hz', .5]]), ...p('MID', [['500 Hz', .5], ['1 kHz', .5], ['2 kHz', .5]]), ...p('HIGH', [['4 kHz', .5], ['8 kHz', .5]])] },
  { name: 'Compressor', family: 'Dynamics', parameters: [...p('DYNAMICS', [['Threshold', .46], ['Ratio', .42], ['Attack', .22], ['Release', .42]]), ...p('OUTPUT', [['Knee', .4], ['Makeup gain', .5], ['Mix', 1]])] },
  { name: 'Stereo DeEsser', family: 'Dynamics', parameters: [...p('DETECTION', [['Frequency', .58], ['Bandwidth', .42], ['Threshold', .48]]), ...p('OUTPUT', [['Range', .45], ['Listen', 0], ['Mix', 1]])] },
  { name: 'Stereo Enhancer', family: 'Utility', parameters: [...p('TONE', [['Low enhance', .35], ['High enhance', .52], ['Frequency', .56]]), ...p('OUTPUT', [['Output level', .6], ['Mix', .65]])] },
  { name: 'Stereo Exciter', family: 'Utility', parameters: [...p('HARMONICS', [['Tune', .58], ['Drive', .3], ['Blend', .42]]), ...p('TONE / OUTPUT', [['Low cut', .2], ['Output level', .6], ['Mix', .6]])] },
  reverb('Gated Reverb', [.38, .1, .5, .2, .5, .3]), reverb('Reverse Reverb', [.42, .12, .5, .18, .52, .3]),
  effect('Rhythm Delay', 'Delay', [['TIME', [['Time', .35], ['Pattern', .48], ['Spread', .55]]], ['REPEATS', [['Feedback', .4], ['Ducking', .2]]], ['TONE / MIX', [['High cut', .62], ['Mix', .34]]]]),
  effect('Dimensional Chorus', 'Modulation', [['VOICE', [['Mode', .45], ['Depth', .46], ['Rate', .25]]], ['OUTPUT', [['Stereo width', .75], ['Mix', .3]]]]),
  effect('Mood Filter', 'Modulation', [['FILTER', [['Cutoff', .52], ['Resonance', .35], ['Envelope', .48]]], ['MOVEMENT', [['LFO rate', .3], ['LFO depth', .42], ['Mix', .4]]]]),
  effect('Sub Octaver', 'Pitch', [['OCTAVES', [['Octave down', .5], ['Direct', .55], ['Tracking', .52]]], ['TONE / OUTPUT', [['Low cut', .18], ['Tone', .5], ['Mix', .5]]]]),
  effect('Delay + Chamber', 'Delay', [['DELAY', [['Time', .34], ['Feedback', .35], ['Delay mix', .32]]], ['REVERB', [['Decay', .42], ['Pre-delay', .14], ['Reverb mix', .3]]]]),
  effect('Chorus + Chamber', 'Modulation', [['CHORUS', [['Rate', .28], ['Depth', .45], ['Chorus mix', .28]]], ['REVERB', [['Decay', .4], ['Damping', .5], ['Reverb mix', .26]]]]),
  effect('Flanger + Chamber', 'Modulation', [['FLANGER', [['Rate', .26], ['Depth', .48], ['Feedback', .35]]], ['REVERB', [['Decay', .4], ['Damping', .5], ['Mix', .27]]]]),
  effect('Delay + Chorus', 'Delay', [['DELAY', [['Time', .35], ['Feedback', .38], ['Delay mix', .3]]], ['CHORUS', [['Rate', .28], ['Depth', .45], ['Chorus mix', .25]]]]),
  effect('Delay + Flanger', 'Delay', [['DELAY', [['Time', .35], ['Feedback', .38], ['Delay mix', .3]]], ['FLANGER', [['Rate', .26], ['Depth', .45], ['Flanger mix', .24]]]]),
  effect('Modulation Delay', 'Delay', [['DELAY', [['Time', .36], ['Feedback', .4], ['Spread', .6]]], ['MODULATION', [['Rate', .28], ['Depth', .42], ['Reverb type', .5], ['Mix', .34]]]]),
  effect('Dual Graphic EQ', 'Utility', [['A', [['Low', .5], ['Low mid', .5], ['High mid', .5], ['High', .5]]], ['B', [['Low', .5], ['Low mid', .5], ['High mid', .5]]]]),
  effect('Dual DeEsser', 'Dynamics', [['A', [['Frequency', .58], ['Threshold', .48], ['Range', .45]]], ['B', [['Frequency', .58], ['Threshold', .48], ['Range', .45]]]]),
  effect('Dual TruEQ', 'Utility', [['A', [['Low', .5], ['Low mid', .5], ['High mid', .5], ['High', .5]]], ['B', [['Low', .5], ['Low mid', .5], ['High mid', .5]]]]),
  effect('Stereo TruEQ', 'Utility', [['EQ', [['Low', .5], ['Low mid', .5], ['High mid', .5], ['High', .5]]], ['OUTPUT', [['Level', .6], ['Mix', 1]]]]),
  effect('Stereo Xtec EQ1', 'Utility', [['LOW', [['Low frequency', .45], ['Low gain', .5]]], ['HIGH', [['High frequency', .6], ['High gain', .5]]], ['OUTPUT', [['Level', .6], ['Mix', 1]]]]),
  effect('Dual Xtec EQ1', 'Utility', [['A', [['Low gain', .5], ['High gain', .5], ['Level', .6]]], ['B', [['Low gain', .5], ['High gain', .5], ['Level', .6]]]]),
  effect('Stereo Xtec EQ5', 'Utility', [['LOW / MID', [['Low gain', .5], ['Low mid gain', .5], ['High mid gain', .5]]], ['HIGH', [['High gain', .5], ['Presence', .5], ['Level', .6]]]]),
  effect('Dual Xtec EQ5', 'Utility', [['A', [['Low', .5], ['Low mid', .5], ['High mid', .5], ['High', .5]]], ['B', [['Low', .5], ['Low mid', .5], ['High mid', .5], ['High', .5]]]]),
  effect('Wave Designer', 'Dynamics', [['TRANSIENT', [['Attack', .5], ['Sustain', .5], ['Release', .4]]], ['OUTPUT', [['Output gain', .6], ['Mix', 1]]]]),
  effect('Precision Limiter', 'Dynamics', [['LIMITING', [['Threshold', .5], ['Release', .4], ['Look-ahead', .3]]], ['OUTPUT', [['Output gain', .6], ['Mix', 1]]]]),
  effect('Combinator', 'Dynamics', [['DYNAMICS', [['Threshold', .5], ['Ratio', .45], ['Attack', .25], ['Release', .42]]], ['OUTPUT', [['Makeup gain', .5], ['Mix', 1]]]]),
  effect('Fair Compressor', 'Dynamics', [['COMPRESSION', [['Input', .5], ['Threshold', .46], ['Time constant', .42], ['Sidechain', .45]]], ['OUTPUT', [['Output gain', .58], ['Mix', 1]]]]),
  effect('Leisure Compressor', 'Dynamics', [['COMPRESSION', [['Input', .5], ['Threshold', .46], ['Attack', .25], ['Release', .42]]], ['OUTPUT', [['Output gain', .58], ['Mix', 1]]]]),
  effect('Ultimo Compressor', 'Dynamics', [['COMPRESSION', [['Input', .5], ['Ratio', .45], ['Attack', .25], ['Release', .42]]], ['OUTPUT', [['Output gain', .58], ['Mix', 1]]]]),
  effect('M/S Fair Compressor', 'Dynamics', [['MID', [['Input', .5], ['Threshold', .46], ['Output', .58]]], ['SIDE', [['Input', .5], ['Threshold', .46], ['Output', .58]]]]),
  effect('Dual Fair Compressor', 'Dynamics', [['A', [['Input', .5], ['Threshold', .46], ['Output', .58]]], ['B', [['Input', .5], ['Threshold', .46], ['Output', .58]]]]),
  effect('Dual Leisure Compressor', 'Dynamics', [['A', [['Input', .5], ['Threshold', .46], ['Output', .58]]], ['B', [['Input', .5], ['Threshold', .46], ['Output', .58]]]]),
  effect('Stereo Ultimo Compressor', 'Dynamics', [['COMPRESSION', [['Input', .5], ['Ratio', .45], ['Attack', .25], ['Release', .42]]], ['OUTPUT', [['Output gain', .58], ['Mix', 1]]]]),
  effect('Stereo Imager', 'Utility', [['IMAGE', [['Width', .6], ['Mono below', .3], ['Bass trim', .5]]], ['OUTPUT', [['Output level', .6], ['Mix', 1]]]]),
  effect('Edison EX1', 'Utility', [['CHARACTER', [['Drive', .3], ['Bass', .5], ['Treble', .55]]], ['OUTPUT', [['Level', .6], ['Mix', .6]]]]),
  effect('Sound Maxer', 'Utility', [['ENHANCEMENT', [['Bass', .45], ['Clarity', .5], ['Drive', .28]]], ['OUTPUT', [['Level', .6], ['Mix', .65]]]]),
  effect('Guitar Amp', 'Utility', [['AMP', [['Gain', .35], ['Bass', .5], ['Mid', .5], ['Treble', .55]]], ['CABINET / OUTPUT', [['Cabinet', .5], ['Presence', .5], ['Level', .6], ['Mix', 1]]]]),
  effect('Tube Stage', 'Utility', [['TUBE', [['Drive', .32], ['Bias', .5], ['Tone', .55]]], ['OUTPUT', [['Low cut', .18], ['Level', .6], ['Mix', .7]]]]),
  effect('Dual Enhancer', 'Utility', [['A', [['Low enhance', .35], ['High enhance', .52], ['Level', .6]]], ['B', [['Low enhance', .35], ['High enhance', .52], ['Level', .6]]]]),
  effect('Dual Exciter', 'Utility', [['A', [['Tune', .58], ['Drive', .3], ['Level', .6]]], ['B', [['Tune', .58], ['Drive', .3], ['Level', .6]]]]),
  effect('Dual Guitar Amp', 'Utility', [['A', [['Gain', .35], ['Bass', .5], ['Treble', .55]]], ['B', [['Gain', .35], ['Bass', .5], ['Treble', .55]]]]),
  effect('Stereo Guitar Amp', 'Utility', [['AMP', [['Gain', .35], ['Bass', .5], ['Mid', .5], ['Treble', .55]]], ['OUTPUT', [['Cabinet', .5], ['Level', .6], ['Mix', 1]]]]),
  effect('Dual Tube Stage', 'Utility', [['A', [['Drive', .32], ['Bias', .5], ['Level', .6]]], ['B', [['Drive', .32], ['Bias', .5], ['Level', .6]]]]),
  effect('Stereo Tube Stage', 'Utility', [['TUBE', [['Drive', .32], ['Bias', .5], ['Tone', .55]]], ['OUTPUT', [['Level', .6], ['Mix', .7]]]]),
];

export const fxTypePath = (engine: number) => `/fx/${engine}/type`;
export const fxParameterPath = (engine: number, parameter: number) => `/fx/${engine}/par/${String(parameter).padStart(2, '0')}`;
export const fxPaths = () => Array.from({ length: 4 }, (_, engine) => [fxTypePath(engine + 1), ...Array.from({ length: 8 }, (_, parameter) => fxParameterPath(engine + 1, parameter + 1))]).flat();
