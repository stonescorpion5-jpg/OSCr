export type FxAlgorithm = {
  name: string;
  family: 'Reverb' | 'Delay' | 'Modulation' | 'Utility';
  parameters: { label: string; defaultValue: number }[];
};

// X AIR exposes the selected engine algorithm and its controls beneath /fx/N.
// The parameter slots are deliberately kept generic: their exact meaning changes
// with the algorithm loaded into the engine.
export const fxAlgorithms: FxAlgorithm[] = [
  { name: 'Hall Reverb', family: 'Reverb', parameters: [{ label: 'Decay', defaultValue: .58 }, { label: 'Pre-delay', defaultValue: .22 }, { label: 'Tone', defaultValue: .62 }, { label: 'Mix', defaultValue: .32 }] },
  { name: 'Plate Reverb', family: 'Reverb', parameters: [{ label: 'Decay', defaultValue: .46 }, { label: 'Pre-delay', defaultValue: .16 }, { label: 'Damping', defaultValue: .55 }, { label: 'Mix', defaultValue: .28 }] },
  { name: 'Room Reverb', family: 'Reverb', parameters: [{ label: 'Decay', defaultValue: .35 }, { label: 'Pre-delay', defaultValue: .12 }, { label: 'Tone', defaultValue: .58 }, { label: 'Mix', defaultValue: .25 }] },
  { name: 'Stereo Delay', family: 'Delay', parameters: [{ label: 'Time', defaultValue: .38 }, { label: 'Feedback', defaultValue: .42 }, { label: 'Tone', defaultValue: .55 }, { label: 'Mix', defaultValue: .35 }] },
  { name: 'Tap Delay', family: 'Delay', parameters: [{ label: 'Time', defaultValue: .32 }, { label: 'Feedback', defaultValue: .38 }, { label: 'Spread', defaultValue: .5 }, { label: 'Mix', defaultValue: .32 }] },
  { name: 'Chorus', family: 'Modulation', parameters: [{ label: 'Rate', defaultValue: .3 }, { label: 'Depth', defaultValue: .48 }, { label: 'Tone', defaultValue: .56 }, { label: 'Mix', defaultValue: .28 }] },
  { name: 'Flanger', family: 'Modulation', parameters: [{ label: 'Rate', defaultValue: .28 }, { label: 'Depth', defaultValue: .52 }, { label: 'Feedback', defaultValue: .4 }, { label: 'Mix', defaultValue: .24 }] },
  { name: 'Graphic EQ', family: 'Utility', parameters: [{ label: 'Low', defaultValue: .5 }, { label: 'Low mid', defaultValue: .5 }, { label: 'High mid', defaultValue: .5 }, { label: 'High', defaultValue: .5 }] },
];

export const fxTypePath = (engine: number) => `/fx/${engine}/type`;
export const fxParameterPath = (engine: number, parameter: number) => `/fx/${engine}/par/${String(parameter).padStart(2, '0')}`;
export const fxPaths = () => Array.from({ length: 4 }, (_, engine) => [
  fxTypePath(engine + 1),
  ...Array.from({ length: 4 }, (_, parameter) => fxParameterPath(engine + 1, parameter + 1)),
]).flat();
