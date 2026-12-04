export type FxParameterScale = {
  kind: 'linear' | 'log';
  min: number;
  max: number;
  unit?: 'ms' | 's' | 'Hz' | 'dB' | '%' | 'x';
  decimals?: number;
};
export type FxParameter = {
  label: string;
  defaultValue: number;
  group: string;
  scale?: FxParameterScale;
  options?: string[];
};
export type FxAlgorithm = { name: string; family: 'Reverb' | 'Delay' | 'Modulation' | 'Pitch' | 'Dynamics' | 'Utility'; parameters: FxParameter[] };

const normalized = (value: number, min: number, max: number, kind: FxParameterScale['kind']) => kind === 'log' ? Math.log(value / min) / Math.log(max / min) : (value - min) / (max - min);
const ranged = (group: string, label: string, min: number, max: number, value: number, unit?: FxParameterScale['unit'], kind: FxParameterScale['kind'] = 'linear', decimals = 0): FxParameter => ({ group, label, defaultValue: normalized(value, min, max, kind), scale: { kind, min, max, unit, decimals } });
const linear = (group: string, label: string, min: number, max: number, value: number, unit?: FxParameterScale['unit'], decimals = 0) => ranged(group, label, min, max, value, unit, 'linear', decimals);
const log = (group: string, label: string, min: number, max: number, value: number, unit?: FxParameterScale['unit'], decimals = 0) => ranged(group, label, min, max, value, unit, 'log', decimals);
const choice = (group: string, label: string, options: string[], defaultValue = 0): FxParameter => ({ group, label, options, defaultValue });
const algorithm = (name: string, parameters: FxParameter[], family: FxAlgorithm['family'] = 'Reverb'): FxAlgorithm => ({ name, family, parameters });

const reverbAlgorithms: FxAlgorithm[] = [
  algorithm('Hall Reverb', [
    linear('SPACE', 'Pre-delay', 0, 200, 35, 'ms'), log('SPACE', 'Decay', .2, 5, 2.2, 's', 1), linear('SPACE', 'Size', 2, 100, 68, '%'),
    log('TONE', 'Damping', 1000, 20000, 7000, 'Hz'), linear('TONE', 'Diffusion', 1, 30, 18), linear('TONE', 'Level', -12, 12, 0, 'dB', 1), log('TONE', 'Low cut', 10, 500, 80, 'Hz'), log('TONE', 'High cut', 200, 20000, 12000, 'Hz'),
    log('CHARACTER', 'Bass multiplier', .5, 2, 1, 'x', 2), linear('CHARACTER', 'Spread', 0, 50, 25), linear('MODULATION', 'Shape', 0, 250, 100), linear('MODULATION', 'Speed', 0, 100, 35, '%'),
  ]),
  algorithm('Ambience Reverb', [
    linear('SPACE', 'Pre-delay', 0, 200, 15, 'ms'), log('SPACE', 'Decay', .2, 7.3, 1.2, 's', 1), linear('SPACE', 'Size', 2, 100, 40, '%'),
    log('TONE', 'Damping', 1000, 20000, 9000, 'Hz'), linear('TONE', 'Diffusion', 1, 30, 20), linear('TONE', 'Level', -12, 12, 0, 'dB', 1), log('TONE', 'Low cut', 10, 500, 80, 'Hz'), log('TONE', 'High cut', 200, 20000, 14000, 'Hz'),
    linear('MODULATION', 'Modulation', 0, 100, 25, '%'), linear('OUTPUT', 'Tail gain', 0, 100, 70, '%'),
  ]),
  algorithm('Rich Plate', [
    linear('SPACE', 'Pre-delay', 0, 200, 25, 'ms'), log('SPACE', 'Decay', .3, 29, 2.4, 's', 1), linear('SPACE', 'Size', 4, 39, 24), linear('SPACE', 'Diffusion', 0, 100, 65, '%'),
    log('TONE', 'Damping', 1000, 20000, 8000, 'Hz'), linear('TONE', 'Level', -12, 12, 0, 'dB', 1), log('TONE', 'Low cut', 10, 500, 80, 'Hz'), log('TONE', 'High cut', 200, 20000, 14000, 'Hz'), log('TONE', 'Bass multiplier', .25, 4, 1, 'x', 2),
    linear('CHARACTER', 'Spread', 0, 50, 25), linear('CHARACTER', 'Attack', 0, 100, 35, '%'), linear('CHARACTER', 'Spin', 0, 100, 30, '%'),
    linear('ECHO', 'Echo left', 0, 1200, 180, 'ms'), linear('ECHO', 'Echo right', 0, 1200, 240, 'ms'), linear('ECHO', 'Echo feed left', -100, 100, 0, '%'), linear('ECHO', 'Echo feed right', -100, 100, 0, '%'),
  ]),
  ...(['Room Reverb', 'Chamber Reverb'] as const).map((name, roomIndex) => algorithm(name, [
    linear('SPACE', 'Pre-delay', 0, 200, roomIndex ? 25 : 15, 'ms'), log('SPACE', 'Decay', .3, 29, roomIndex ? 1.8 : 1.2, 's', 1), linear('SPACE', 'Size', 4, 76, roomIndex ? 42 : 34), linear('SPACE', 'Diffusion', 0, 100, 60, '%'),
    log('TONE', 'Damping', 1000, 20000, 8500, 'Hz'), linear('TONE', 'Level', -12, 12, 0, 'dB', 1), log('TONE', 'Low cut', 10, 500, 80, 'Hz'), log('TONE', 'High cut', 200, 20000, 14000, 'Hz'), log('TONE', 'Bass multiplier', .25, 4, 1, 'x', 2),
    linear('CHARACTER', 'Spread', 0, 50, 25), linear('CHARACTER', 'Shape', 0, 250, 100), linear('CHARACTER', 'Spin', 0, 100, 30, '%'),
    linear('REFLECTIONS', roomIndex ? 'Reflection left' : 'Echo left', 0, roomIndex ? 500 : 1200, roomIndex ? 90 : 160, 'ms'), linear('REFLECTIONS', roomIndex ? 'Reflection right' : 'Echo right', 0, roomIndex ? 500 : 1200, roomIndex ? 120 : 220, 'ms'), linear('REFLECTIONS', roomIndex ? 'Reflection gain left' : 'Echo feed left', roomIndex ? 0 : -100, 100, roomIndex ? 50 : 0, '%'), linear('REFLECTIONS', roomIndex ? 'Reflection gain right' : 'Echo feed right', roomIndex ? 0 : -100, 100, roomIndex ? 50 : 0, '%'),
  ])),
  algorithm('Plate Reverb', [
    linear('SPACE', 'Pre-delay', 0, 200, 25, 'ms'), log('SPACE', 'Decay', .5, 10, 2.2, 's', 1), linear('SPACE', 'Size', 2, 100, 56, '%'),
    log('TONE', 'Damping', 1000, 20000, 8000, 'Hz'), linear('TONE', 'Diffusion', 1, 30, 18), linear('TONE', 'Level', -12, 12, 0, 'dB', 1), log('TONE', 'Low cut', 10, 500, 80, 'Hz'), log('TONE', 'High cut', 200, 20000, 14000, 'Hz'),
    log('CHARACTER', 'Bass multiplier', .5, 2, 1, 'x', 2), log('CHARACTER', 'Crossover', 10, 500, 180, 'Hz'), linear('MODULATION', 'Modulation', 0, 50, 15), linear('MODULATION', 'Speed', 0, 100, 35, '%'),
  ]),
  algorithm('Vintage Reverb', [
    linear('SPACE', 'Pre-delay', 0, 120, 20, 'ms'), log('SPACE', 'Decay', .3, 4.5, 1.8, 's', 1), linear('SPACE', 'Modulation', 0, 100, 25, '%'), choice('CHARACTER', 'Vintage', ['Off', 'On'], 1), choice('CHARACTER', 'Position', ['Front', 'Rear']),
    linear('TONE', 'Level', -12, 12, 0, 'dB', 1), log('TONE', 'Low cut', 10, 500, 80, 'Hz'), log('TONE', 'High cut', 10000, 20000, 16000, 'Hz'), log('TONE', 'Low multiplier', .5, 2, 1, 'x', 2), log('TONE', 'High multiplier', .25, 1, .7, 'x', 2),
  ]),
  algorithm('Vintage Room', [
    linear('SPACE', 'Reverb delay', 0, 200, 20, 'ms'), log('SPACE', 'Decay', .1, 20, 1.5, 's', 1), linear('SPACE', 'Size', 0, 100, 45, '%'), linear('SPACE', 'Density', 1, 30, 18),
    linear('OUTPUT', 'Early reflection level', 0, 100, 55, '%'), linear('OUTPUT', 'Level', -12, 12, 0, 'dB', 1), log('TONE', 'Low multiplier', .1, 10, 1, 'x', 2), log('TONE', 'High multiplier', .1, 10, 1, 'x', 2), log('TONE', 'Low cut', 10, 500, 80, 'Hz'), log('TONE', 'High cut', 200, 20000, 14000, 'Hz'),
    linear('EARLY REFLECTIONS', 'Left delay', 0, 200, 25, 'ms'), linear('EARLY REFLECTIONS', 'Right delay', 0, 200, 35, 'ms'), choice('SPECIAL', 'Freeze', ['Off', 'On']),
  ]),
  algorithm('Gated Reverb', [
    linear('ENVELOPE', 'Pre-delay', 0, 200, 20, 'ms'), linear('ENVELOPE', 'Decay', 140, 1000, 450, 'ms'), linear('ENVELOPE', 'Attack', 0, 30, 5, 'ms'), linear('SPACE', 'Density', 1, 50, 30), linear('SPACE', 'Spread', 0, 100, 60, '%'),
    linear('OUTPUT', 'Level', -12, 12, 0, 'dB', 1), log('TONE', 'Low cut', 10, 500, 80, 'Hz'), log('TONE', 'High cut', 200, 20000, 12000, 'Hz'), linear('TONE', 'High shelf gain', -30, 0, -6, 'dB', 1), linear('SPACE', 'Diffusion', 1, 30, 18),
  ]),
  algorithm('Reverse Reverb', [
    linear('ENVELOPE', 'Pre-delay', 0, 200, 20, 'ms'), linear('ENVELOPE', 'Decay', 140, 1000, 550, 'ms'), linear('ENVELOPE', 'Rise', 0, 50, 25), linear('SPACE', 'Diffusion', 1, 30, 18), linear('SPACE', 'Spread', 0, 100, 60, '%'),
    linear('OUTPUT', 'Level', -12, 12, 0, 'dB', 1), log('TONE', 'Low cut', 10, 500, 80, 'Hz'), log('TONE', 'High cut', 200, 20000, 12000, 'Hz'), linear('TONE', 'High shelf gain', -30, 0, -6, 'dB', 1),
  ]),
];

export const fxParameterValue = (parameter: FxParameter, normalizedValue: number) => parameter.scale
  ? parameter.scale.kind === 'log'
    ? parameter.scale.min * Math.pow(parameter.scale.max / parameter.scale.min, normalizedValue)
    : parameter.scale.min + (parameter.scale.max - parameter.scale.min) * normalizedValue
  : normalizedValue;

export const fxParameterText = (parameter: FxParameter, value: number) => {
  if (parameter.options) return parameter.options[Math.max(0, Math.min(parameter.options.length - 1, Math.round(value)))] ?? parameter.options[0];
  if (!parameter.scale) return `${Math.round(value * 100)}%`;
  const actual = fxParameterValue(parameter, value);
  const decimals = parameter.scale.decimals ?? 0;
  if (parameter.scale.unit === 'Hz' && actual >= 1000) return `${(actual / 1000).toFixed(actual >= 10000 ? 0 : 1)} kHz`;
  const formatted = actual.toFixed(decimals);
  if (parameter.scale.unit === 'dB') return `${actual > 0 ? '+' : ''}${formatted} dB`;
  if (parameter.scale.unit === 'x') return `${formatted}×`;
  return `${formatted}${parameter.scale.unit ? ` ${parameter.scale.unit}` : ''}`;
};

// The XR18 exposes effect-dependent /fx/N/par slots. The grouped layouts keep
// the most useful performance controls together without forcing every effect
// into the same four-control template.
const percent = (group: string, label: string, value = 50) => linear(group, label, 0, 100, value, '%');
const centered = (group: string, label: string, min = -100, max = 100, value = 0, unit?: FxParameterScale['unit']) => linear(group, label, min, max, value, unit);
const toggle = (group: string, label: string, off = 'Off', on = 'On', defaultValue = 0) => choice(group, label, [off, on], defaultValue);
const section = (name: string, parameters: FxParameter[]) => parameters.map(parameter => ({ ...parameter, group: name }));
const dual = (parameters: FxParameter[]) => [...section('A', parameters), ...section('B', parameters)];
const factors = ['1/4', '3/8', '1/2', '2/3', '1', '4/3', '3/2', '2', '3'];
const geqFrequencies = ['20', '25', '31.5', '40', '50', '63', '80', '100', '125', '160', '200', '250', '315', '400', '500', '630', '800', '1k', '1.25k', '1.6k', '2k', '2.5k', '3.15k', '4k', '5k', '6.3k', '8k', '10k', '12.5k', '16k', '20k'];
const geq = (group: string) => [...geqFrequencies.map(label => linear(group, `${label} Hz`, -15, 15, 0, 'dB', 1)), linear(group, 'Master', -15, 15, 0, 'dB', 1)];
const pitch = (group: string) => [centered(group, 'Semitone', -12, 12), centered(group, 'Fine', -50, 50), log(group, 'Delay', 1, 500, 10, 'ms'), log(group, 'Low cut', 10, 500, 80, 'Hz'), log(group, 'High cut', 2000, 20000, 12000, 'Hz'), percent(group, 'Mix', 35)];
const fair = (group: string) => [toggle(group, 'Active'), linear(group, 'Input gain', -20, 0, -6, 'dB', 1), linear(group, 'Threshold', 0, 10, 5), linear(group, 'Time', 0, 6, 3), percent(group, 'Bias', 50), linear(group, 'Output gain', -18, 6, 0, 'dB', 1), centered(group, 'Balance')];
const leisure = (group: string) => [toggle(group, 'Active'), percent(group, 'Gain', 50), percent(group, 'Peak reduction', 35), choice(group, 'Mode', ['Compressor', 'Limiter']), linear(group, 'Output gain', -18, 6, 0, 'dB', 1)];
const ultimo = (group: string) => [toggle(group, 'Active'), linear(group, 'Input gain', -48, 0, -12, 'dB', 1), linear(group, 'Output gain', -48, 0, -6, 'dB', 1), linear(group, 'Attack', 1, 7, 3), linear(group, 'Release', 1, 7, 4), choice(group, 'Ratio', ['4:1', '8:1', '12:1', '20:1', 'All'])];
const enhancer = (group: string) => [linear(group, 'Output gain', -12, 12, 0, 'dB', 1), percent(group, 'Spread', 50), percent(group, 'Bass gain', 35), linear(group, 'Bass frequency', 1, 50, 25), percent(group, 'Mid gain', 35), linear(group, 'Mid Q', 1, 50, 25), percent(group, 'High gain', 35), linear(group, 'High frequency', 1, 50, 25), toggle(group, 'Solo')];
const exciter = (group: string) => [log(group, 'Tune', 1000, 10000, 4000, 'Hz'), percent(group, 'Peak', 35), percent(group, 'Zero fill', 25), centered(group, 'Timbre', -50, 50), percent(group, 'Harmonics', 40), percent(group, 'Mix', 50), toggle(group, 'Solo')];
const guitarAmp = (group: string) => ['Preamp', 'Buzz', 'Punch', 'Crunch', 'Drive', 'Low', 'High', 'Level'].map(label => linear(group, label, 0, 10, 5)).concat(toggle(group, 'Cabinet'));
const tubeStage = (group: string) => [percent(group, 'Drive', 35), linear(group, 'Even harmonics', 0, 50, 15), linear(group, 'Odd harmonics', 0, 50, 15), linear(group, 'Gain', -12, 12, 0, 'dB', 1), log(group, 'Low cut', 20, 200, 50, 'Hz'), log(group, 'High cut', 4000, 20000, 12000, 'Hz'), linear(group, 'Low gain', -12, 12, 0, 'dB', 1), log(group, 'Low frequency', 50, 400, 120, 'Hz'), linear(group, 'High gain', -12, 12, 0, 'dB', 1), log(group, 'High frequency', 1000, 10000, 4000, 'Hz')];
const combinator = (group: string) => {
  const parameters: FxParameter[] = [toggle(group, 'Active'), choice(group, 'Band solo', ['Off', 'Band 1', 'Band 2', 'Band 3', 'Band 4', 'Band 5']), percent(group, 'Mix', 100), linear(group, 'Attack', 0, 19, 5), log(group, 'Release', 20, 3000, 200, 'ms'), toggle(group, 'Auto release'), linear(group, 'SBC speed', 0, 10, 5), toggle(group, 'SBC'), centered(group, 'Crossover', -50, 50), choice(group, 'Crossover slope', ['12 dB', '48 dB']), choice(group, 'Ratio', ['1.1:1', '1.2:1', '1.3:1', '1.5:1', '1.7:1', '2:1', '2.5:1', '3:1', '3.5:1', '4:1', '5:1', '7:1', '10:1', 'Limit']), linear(group, 'Threshold', -40, 0, -18, 'dB', 1), linear(group, 'Gain', -10, 10, 0, 'dB', 1)];
  ['Low', 'Low-mid', 'Mid', 'High-mid', 'High'].forEach(band => parameters.push(linear(group, `${band} threshold`, -10, 10, 0, 'dB', 1), linear(group, `${band} gain`, -10, 10, 0, 'dB', 1), toggle(group, `${band} lock`, 'Unlocked', 'Locked')));
  parameters.push(choice(group, 'Meter', ['Gain reduction', 'SBC', 'Peak']));
  return parameters;
};

const delayCore = [linear('DELAY', 'Time', 1, 3000, 500, 'ms'), choice('DELAY', 'Pattern', ['1/4', '1/3', '3/8', '1/2', '2/3', '3/4', '1', '1/4X', '1/3X', '3/8X', '1/2X', '2/3X', '3/4X', '1X']), log('DELAY', 'Feedback high cut', 1000, 20000, 10000, 'Hz'), percent('DELAY', 'Feedback', 35), percent('DELAY', 'Cross feedback', 0), centered('DELAY', 'Balance')];
const chamberCore = [linear('CHAMBER', 'Pre-delay', 0, 200, 20, 'ms'), log('CHAMBER', 'Decay', .1, 5, 1.5, 's', 1), linear('CHAMBER', 'Size', 2, 100, 45, '%'), log('CHAMBER', 'Damping', 1000, 20000, 8000, 'Hz'), log('CHAMBER', 'Low cut', 10, 500, 80, 'Hz')];
const chorusCore = [log('MODULATION', 'Speed', .05, 4, .8, 'Hz', 2), percent('MODULATION', 'Depth', 45), log('MODULATION', 'Delay', .5, 50, 8, 'ms', 1), linear('MODULATION', 'Phase', 0, 180, 90), percent('MODULATION', 'Wave', 50)];
const flangerCore = [log('MODULATION', 'Speed', .05, 4, .7, 'Hz', 2), percent('MODULATION', 'Depth', 50), log('MODULATION', 'Delay', .5, 20, 4, 'ms', 1), linear('MODULATION', 'Phase', 0, 180, 90), centered('MODULATION', 'Feedback', -90, 90)];

export const fxAlgorithms: FxAlgorithm[] = [
  ...reverbAlgorithms,
  algorithm('Stereo Delay', [percent('OUTPUT', 'Mix', 35), linear('TIME', 'Time', 1, 3000, 500, 'ms'), choice('TIME', 'Mode', ['Stereo', 'Cross', 'Mono']), choice('TIME', 'Left factor', factors, 4), choice('TIME', 'Right factor', factors, 4), centered('TIME', 'L/R offset'), log('FILTER', 'Low cut', 10, 500, 80, 'Hz'), log('FILTER', 'High cut', 200, 20000, 12000, 'Hz'), log('FEEDBACK', 'Low cut', 10, 500, 80, 'Hz'), percent('FEEDBACK', 'Left', 35), percent('FEEDBACK', 'Right', 35), log('FEEDBACK', 'High cut', 200, 20000, 8000, 'Hz')], 'Delay'),
  algorithm('3-Tap Delay', [linear('BASE', 'Time', 1, 3000, 500, 'ms'), percent('BASE', 'Gain', 70), centered('BASE', 'Pan'), percent('BASE', 'Feedback', 30), log('FILTER', 'Low cut', 10, 500, 80, 'Hz'), log('FILTER', 'High cut', 200, 20000, 12000, 'Hz'), choice('TAP A', 'Factor', factors, 4), percent('TAP A', 'Gain', 55), centered('TAP A', 'Pan', -100, 100, -40), choice('TAP B', 'Factor', factors, 6), percent('TAP B', 'Gain', 45), centered('TAP B', 'Pan', -100, 100, 40), toggle('OUTPUT', 'Cross feed'), toggle('OUTPUT', 'Mono'), toggle('OUTPUT', 'Dry')], 'Delay'),
  algorithm('4-Tap Delay', [linear('BASE', 'Time', 1, 3000, 500, 'ms'), percent('BASE', 'Gain', 70), percent('BASE', 'Feedback', 30), log('FILTER', 'Low cut', 10, 500, 80, 'Hz'), log('FILTER', 'High cut', 200, 20000, 12000, 'Hz'), linear('TAPS', 'Spread', 0, 6, 3), choice('TAP A', 'Factor', factors, 3), percent('TAP A', 'Gain', 55), choice('TAP B', 'Factor', factors, 4), percent('TAP B', 'Gain', 50), choice('TAP C', 'Factor', factors, 6), percent('TAP C', 'Gain', 45), toggle('OUTPUT', 'Cross feed'), toggle('OUTPUT', 'Mono'), toggle('OUTPUT', 'Dry')], 'Delay'),
  algorithm('Stereo Chorus', [log('MOVEMENT', 'Speed', .05, 5, .8, 'Hz', 2), percent('LEFT', 'Depth', 45), percent('RIGHT', 'Depth', 45), log('LEFT', 'Delay', .5, 50, 8, 'ms', 1), log('RIGHT', 'Delay', .5, 50, 10, 'ms', 1), percent('OUTPUT', 'Mix', 35), log('FILTER', 'Low cut', 10, 500, 80, 'Hz'), log('FILTER', 'High cut', 200, 20000, 14000, 'Hz'), linear('MOVEMENT', 'Phase', 0, 180, 90), percent('MOVEMENT', 'Wave', 50), percent('OUTPUT', 'Spread', 70)], 'Modulation'),
  algorithm('Stereo Flanger', [log('MOVEMENT', 'Speed', .05, 5, .7, 'Hz', 2), percent('LEFT', 'Depth', 50), percent('RIGHT', 'Depth', 50), log('LEFT', 'Delay', .5, 20, 4, 'ms', 1), log('RIGHT', 'Delay', .5, 20, 5, 'ms', 1), percent('OUTPUT', 'Mix', 30), log('FILTER', 'Low cut', 10, 500, 80, 'Hz'), log('FILTER', 'High cut', 200, 20000, 14000, 'Hz'), linear('MOVEMENT', 'Phase', 0, 180, 90), log('FEEDBACK', 'Low cut', 10, 500, 80, 'Hz'), log('FEEDBACK', 'High cut', 200, 20000, 10000, 'Hz'), centered('FEEDBACK', 'Amount', -90, 90)], 'Modulation'),
  algorithm('Stereo Phaser', [log('MOVEMENT', 'Speed', .05, 5, .7, 'Hz', 2), percent('MOVEMENT', 'Depth', 50), linear('CHARACTER', 'Resonance', 0, 80, 30), linear('CHARACTER', 'Base', 0, 50, 20), linear('CHARACTER', 'Stages', 2, 12, 6), percent('OUTPUT', 'Mix', 35), centered('MOVEMENT', 'Wave', -50, 50), linear('MOVEMENT', 'Phase', 0, 180, 90), centered('ENVELOPE', 'Modulation'), log('ENVELOPE', 'Attack', 10, 1000, 50, 'ms'), log('ENVELOPE', 'Hold', 1, 2000, 100, 'ms'), log('ENVELOPE', 'Release', 10, 1000, 200, 'ms')], 'Modulation'),
  algorithm('Dimensional Chorus', [toggle('MODE', 'Active', 'Off', 'On', 1), choice('MODE', 'Routing', ['Mono', 'Stereo'], 1), toggle('MODE', 'Dry', 'Off', 'On', 1), toggle('BUTTONS', 'Mode 1'), toggle('BUTTONS', 'Mode 2'), toggle('BUTTONS', 'Mode 3'), toggle('BUTTONS', 'Mode 4')], 'Modulation'),
  algorithm('Mood Filter', [log('LFO', 'Speed', .05, 20, 1, 'Hz', 2), percent('LFO', 'Depth', 45), percent('FILTER', 'Resonance', 35), log('FILTER', 'Base frequency', 20, 15000, 800, 'Hz'), choice('FILTER', 'Mode', ['Low pass', 'High pass', 'Band pass', 'Notch']), percent('OUTPUT', 'Mix', 40), choice('LFO', 'Wave', ['Triangle', 'Sine', 'Saw', 'Reverse saw', 'Ramp', 'Square', 'Random']), linear('LFO', 'Phase', 0, 180, 90), centered('ENVELOPE', 'Modulation'), log('ENVELOPE', 'Attack', 10, 250, 40, 'ms'), log('ENVELOPE', 'Release', 10, 500, 120, 'ms'), percent('FILTER', 'Drive', 20), choice('FILTER', 'Poles', ['2-pole', '4-pole']), toggle('FILTER', 'Sidechain')], 'Modulation'),
  algorithm('Rotary Speaker', [log('SPEED', 'Low speed', .1, 4, .8, 'Hz', 2), log('SPEED', 'High speed', 2, 10, 6, 'Hz', 1), percent('SPEED', 'Acceleration', 50), percent('SPACE', 'Distance', 50), centered('OUTPUT', 'Balance'), percent('OUTPUT', 'Mix', 50), choice('SPEED', 'Motor', ['Run', 'Stop']), choice('SPEED', 'Rate', ['Slow', 'Fast'])], 'Modulation'),
  algorithm('Tremolo / Panner', [log('MOVEMENT', 'Speed', .05, 5, 1, 'Hz', 2), linear('MOVEMENT', 'Phase', 0, 180, 90), centered('MOVEMENT', 'Wave', -50, 50), percent('MOVEMENT', 'Depth', 60), percent('ENVELOPE', 'Speed', 50), percent('ENVELOPE', 'Depth', 0), log('ENVELOPE', 'Attack', 10, 1000, 50, 'ms'), log('ENVELOPE', 'Hold', 1, 2000, 100, 'ms'), log('ENVELOPE', 'Release', 10, 1000, 200, 'ms')], 'Modulation'),
  algorithm('Sub Octaver', dual([toggle('A', 'Active', 'Off', 'On', 1), choice('A', 'Range', ['Low', 'Mid', 'High']), percent('A', 'Dry', 60), percent('A', 'Octave -1', 45), percent('A', 'Octave -2', 20)]), 'Pitch'),
  algorithm('Delay + Chamber', [...delayCore, ...chamberCore, percent('OUTPUT', 'Mix', 35)], 'Delay'),
  algorithm('Chorus + Chamber', [...chorusCore, centered('MODULATION', 'Balance'), ...chamberCore, percent('OUTPUT', 'Mix', 35)], 'Modulation'),
  algorithm('Flanger + Chamber', [...flangerCore, centered('MODULATION', 'Balance'), ...chamberCore, percent('OUTPUT', 'Mix', 35)], 'Modulation'),
  algorithm('Delay + Chorus', [...delayCore, ...chorusCore, percent('OUTPUT', 'Mix', 35)], 'Delay'),
  algorithm('Delay + Flanger', [...delayCore, ...flangerCore, percent('OUTPUT', 'Mix', 35)], 'Delay'),
  algorithm('Modulation Delay', [linear('DELAY', 'Time', 1, 3000, 500, 'ms'), choice('DELAY', 'Factor', ['1', '1/2', '2/3', '3/2']), percent('DELAY', 'Feedback', 35), log('FILTER', 'Low cut', 10, 500, 80, 'Hz'), log('FILTER', 'High cut', 200, 20000, 12000, 'Hz'), percent('MODULATION', 'Depth', 40), log('MODULATION', 'Rate', .05, 10, 1, 'Hz', 2), choice('REVERB', 'Routing', ['Parallel', 'Serial']), choice('REVERB', 'Type', ['Ambience', 'Club', 'Hall']), linear('REVERB', 'Decay', 1, 10, 4), log('REVERB', 'Damping', 1000, 20000, 8000, 'Hz'), centered('OUTPUT', 'Balance'), percent('OUTPUT', 'Mix', 35)], 'Delay'),
  algorithm('Dual Graphic EQ', [...geq('A'), ...geq('B')], 'Utility'),
  algorithm('Stereo Graphic EQ', geq('EQ'), 'Utility'),
  algorithm('Dual TruEQ', [...geq('A'), ...geq('B')], 'Utility'),
  algorithm('Stereo TruEQ', geq('EQ'), 'Utility'),
  algorithm('Dual DeEsser', [percent('A', 'Low band', 25), percent('A', 'High band', 25), percent('B', 'Low band', 25), percent('B', 'High band', 25), choice('A', 'Voice', ['Female', 'Male']), choice('B', 'Voice', ['Female', 'Male'])], 'Dynamics'),
  algorithm('Stereo DeEsser', [percent('DETECTION', 'Low band', 25), percent('DETECTION', 'High band', 25), percent('DETECTION', 'Low band range', 25), percent('DETECTION', 'High band range', 25), choice('DETECTION', 'Voice', ['Female', 'Male']), choice('MODE', 'Routing', ['Stereo', 'M/S'])], 'Dynamics'),
  algorithm('Stereo Xtec EQ1', [toggle('EQ', 'Active'), linear('EQ', 'Gain', -12, 12, 0, 'dB', 1), linear('LOW', 'Boost', 0, 10, 0), choice('LOW', 'Frequency', ['Off', '30 Hz', '60 Hz', '100 Hz']), linear('LOW', 'Attenuation', 0, 10, 0), linear('HIGH', 'Width', 0, 10, 5), linear('HIGH', 'Boost', 0, 10, 0), choice('HIGH', 'Frequency', ['3 kHz', '4 kHz', '5 kHz', '8 kHz', '10 kHz', '12 kHz', '16 kHz']), linear('HIGH', 'Attenuation', 0, 10, 0), choice('HIGH', 'Attenuation frequency', ['5 kHz', '10 kHz', '20 kHz']), toggle('CHARACTER', 'Transformer')], 'Utility'),
  algorithm('Dual Xtec EQ1', dual([toggle('A', 'Active'), linear('A', 'Gain', -12, 12, 0, 'dB', 1), linear('A', 'Low boost', 0, 10, 0), choice('A', 'Low frequency', ['Off', '30 Hz', '60 Hz', '100 Hz']), linear('A', 'Low attenuation', 0, 10, 0), linear('A', 'High width', 0, 10, 5), linear('A', 'High boost', 0, 10, 0), choice('A', 'High frequency', ['3 kHz', '4 kHz', '5 kHz', '8 kHz', '10 kHz', '12 kHz', '16 kHz']), linear('A', 'High attenuation', 0, 10, 0), choice('A', 'Attenuation frequency', ['5 kHz', '10 kHz', '20 kHz']), toggle('A', 'Transformer')]), 'Utility'),
  algorithm('Stereo Xtec EQ5', [toggle('EQ', 'Active'), linear('EQ', 'Gain', -12, 12, 0, 'dB', 1), choice('LOW', 'Frequency', ['200 Hz', '300 Hz', '500 Hz', '700 Hz', '1 kHz']), linear('LOW', 'Boost', 0, 10, 0), choice('MID', 'Frequency', ['200 Hz', '300 Hz', '500 Hz', '700 Hz', '1 kHz', '1.5 kHz', '2 kHz', '3 kHz', '4 kHz', '5 kHz', '7 kHz']), linear('MID', 'Boost', 0, 10, 0), choice('HIGH', 'Frequency', ['1.5 kHz', '2 kHz', '3 kHz', '4 kHz', '5 kHz']), linear('HIGH', 'Boost', 0, 10, 0), toggle('CHARACTER', 'Transformer')], 'Utility'),
  algorithm('Dual Xtec EQ5', dual([toggle('A', 'Active'), linear('A', 'Gain', -12, 12, 0, 'dB', 1), choice('A', 'Low frequency', ['200 Hz', '300 Hz', '500 Hz', '700 Hz', '1 kHz']), linear('A', 'Low boost', 0, 10, 0), choice('A', 'Mid frequency', ['200 Hz', '300 Hz', '500 Hz', '700 Hz', '1 kHz', '1.5 kHz', '2 kHz', '3 kHz', '4 kHz', '5 kHz', '7 kHz']), linear('A', 'Mid boost', 0, 10, 0), choice('A', 'High frequency', ['1.5 kHz', '2 kHz', '3 kHz', '4 kHz', '5 kHz']), linear('A', 'High boost', 0, 10, 0), toggle('A', 'Transformer')]), 'Utility'),
  algorithm('Wave Designer', [centered('A', 'Attack'), centered('A', 'Sustain'), linear('A', 'Gain', -24, 24, 0, 'dB', 1), centered('B', 'Attack'), centered('B', 'Sustain'), linear('B', 'Gain', -24, 24, 0, 'dB', 1)], 'Dynamics'),
  algorithm('Precision Limiter', [linear('LIMITER', 'Input gain', 0, 18, 0, 'dB', 1), linear('LIMITER', 'Output gain', -18, 0, 0, 'dB', 1), percent('LIMITER', 'Squeeze', 0), linear('LIMITER', 'Knee', 0, 10, 5), log('TIMING', 'Attack', .05, 1, .2, 'ms', 2), log('TIMING', 'Release', 20, 2000, 200, 'ms'), toggle('MODE', 'Stereo link', 'Off', 'On', 1), toggle('MODE', 'Auto gain')], 'Dynamics'),
  algorithm('Stereo Combinator', combinator('STEREO'), 'Dynamics'),
  algorithm('Dual Combinator', [...combinator('A'), ...combinator('B')], 'Dynamics'),
  algorithm('Stereo Fair Compressor', fair('STEREO'), 'Dynamics'),
  algorithm('M/S Fair Compressor', [...fair('MID'), ...fair('SIDE')], 'Dynamics'),
  algorithm('Dual Fair Compressor', [...fair('A'), ...fair('B')], 'Dynamics'),
  algorithm('Stereo Leisure Compressor', leisure('STEREO'), 'Dynamics'),
  algorithm('Dual Leisure Compressor', [...leisure('A'), ...leisure('B')], 'Dynamics'),
  algorithm('Stereo Ultimo Compressor', ultimo('STEREO'), 'Dynamics'),
  algorithm('Dual Ultimo Compressor', [...ultimo('A'), ...ultimo('B')], 'Dynamics'),
  algorithm('Dual Enhancer', [...enhancer('A'), ...enhancer('B')], 'Utility'),
  algorithm('Stereo Enhancer', enhancer('STEREO'), 'Utility'),
  algorithm('Dual Exciter', [...exciter('A'), ...exciter('B')], 'Utility'),
  algorithm('Stereo Exciter', exciter('STEREO'), 'Utility'),
  algorithm('Stereo Imager', [centered('IMAGE', 'Balance'), centered('IMAGE', 'Mono pan'), centered('IMAGE', 'Stereo pan'), linear('SHELF', 'Gain', 0, 12, 0, 'dB', 1), log('SHELF', 'Frequency', 100, 1000, 300, 'Hz'), log('SHELF', 'Q', 1, 10, 3, undefined, 1), linear('OUTPUT', 'Gain', -12, 12, 0, 'dB', 1)], 'Utility'),
  algorithm('Edison EX1', [toggle('MODE', 'Active', 'Off', 'On', 1), choice('MODE', 'Input', ['Stereo', 'M/S']), choice('MODE', 'Output', ['Stereo', 'M/S']), centered('IMAGE', 'Stereo spread', -50, 50), centered('IMAGE', 'Low-mid spread', -50, 50), centered('IMAGE', 'Balance', -50, 50), centered('IMAGE', 'Center distance', -50, 50), linear('OUTPUT', 'Gain', -12, 12, 0, 'dB', 1)], 'Utility'),
  algorithm('Sound Maxer', dual([toggle('A', 'Active', 'Off', 'On', 1), linear('A', 'Low contour', 0, 10, 5), linear('A', 'Process', 0, 10, 5), linear('A', 'Output gain', -12, 12, 0, 'dB', 1)]), 'Utility'),
  algorithm('Dual Guitar Amp', [...guitarAmp('A'), ...guitarAmp('B')], 'Utility'),
  algorithm('Stereo Guitar Amp', guitarAmp('STEREO'), 'Utility'),
  algorithm('Dual Tube Stage', [...tubeStage('A'), ...tubeStage('B')], 'Utility'),
  algorithm('Stereo Tube Stage', tubeStage('STEREO'), 'Utility'),
  algorithm('Dual Pitch Shifter', [...pitch('A'), ...pitch('B')], 'Pitch'),
  algorithm('Stereo Pitch Shifter', pitch('STEREO'), 'Pitch'),
];

export const fxTypePath = (engine: number) => `/fx/${engine}/type`;
export const fxParameterPath = (engine: number, parameter: number) => `/fx/${engine}/par/${String(parameter).padStart(2, '0')}`;
export const fxPaths = () => Array.from({ length: 4 }, (_, engine) => [fxTypePath(engine + 1), ...Array.from({ length: 64 }, (_, parameter) => fxParameterPath(engine + 1, parameter + 1))]).flat();
