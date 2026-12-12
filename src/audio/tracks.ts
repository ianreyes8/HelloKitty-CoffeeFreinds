import { MusicTrackId } from '../game/types';

export type DrumHit = 'kick' | 'snare' | 'hat' | 'rim' | 'chime' | 'ride' | 'brush_snare';
export type LeadTimbre = 'celesta' | 'synth_bell' | 'music_box' | 'jazz_horn' | 'acoustic_piano';
export type BassTimbre = 'warm_bass' | 'pluck_bass' | 'bowed_bass' | 'upright_bass';
export type ChordStyle = 'pad' | 'piano_comp';

export interface TrackStep {
  lead?: number | null;
  leadSteps?: number;
  arp?: number | null;
  bass?: number | null;
  bassSteps?: number;
  chord?: number[] | null;
  chordSteps?: number;
  drums?: DrumHit[];
}

export interface MusicArrangement {
  id: MusicTrackId;
  title: string;
  bpm: number;
  stepsPerBeat: number;
  swing: number;
  humanize?: boolean;
  totalSteps: number;
  leadTimbre: LeadTimbre;
  bassTimbre: BassTimbre;
  chordStyle?: ChordStyle;
  ambient?: 'none' | 'rain';
  steps: TrackStep[];
}

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Helper to build a 64-step (4-bar, 16 steps/bar) or 48-step (8-bar, 6 steps/bar waltz) arrangement cleanly
function buildSteps(
  totalSteps: number,
  leadMap: Record<number, [number, number]>,
  arpSeq: (number | null)[],
  bassMap: Record<number, [number, number]>,
  chordMap: Record<number, [number[], number]>,
  drumFn: (step: number) => DrumHit[],
): TrackStep[] {
  const steps: TrackStep[] = [];
  for (let i = 0; i < totalSteps; i++) {
    const leadEntry = leadMap[i];
    const bassEntry = bassMap[i];
    const chordEntry = chordMap[i];
    const arpNote = arpSeq[i % arpSeq.length] ?? null;
    const drums = drumFn(i);

    steps.push({
      lead: leadEntry ? leadEntry[0] : null,
      leadSteps: leadEntry ? leadEntry[1] : undefined,
      arp: arpNote,
      bass: bassEntry ? bassEntry[0] : null,
      bassSteps: bassEntry ? bassEntry[1] : undefined,
      chord: chordEntry ? chordEntry[0] : null,
      chordSteps: chordEntry ? chordEntry[1] : undefined,
      drums: drums.length > 0 ? drums : undefined,
    });
  }
  return steps;
}

// 1) CLASICA: "Mañana en la Cafetería" — Cozy Bossa / Lo-Fi Jazz Café in C Major (96 BPM, 64 steps = 4 bars)
// Progression: Bar 1 Cmaj9 -> Bar 2 Am9 -> Bar 3 Dm9 -> Bar 4 G13 -> Cmaj7 resolve
const clasicaSteps = buildSteps(
  64,
  {
    // Bar 1 (Cmaj9): lyrical warm celesta phrase
    0: [76, 3], // E5
    3: [79, 2], // G5
    6: [83, 3], // B5
    10: [79, 2], // G5
    12: [74, 3], // D5
    // Bar 2 (Am9): tender response
    16: [76, 3], // E5
    19: [72, 2], // C5
    22: [79, 4], // G5
    26: [76, 2], // E5
    28: [74, 3], // D5
    // Bar 3 (Dm9): rising lift
    32: [77, 3], // F5
    35: [81, 2], // A5
    38: [84, 3], // C6
    42: [81, 2], // A5
    44: [79, 3], // G5
    // Bar 4 (G13): gentle turnaround
    48: [74, 2], // D5
    50: [76, 2], // E5
    52: [79, 3], // G5
    56: [76, 2], // E5
    58: [74, 3], // D5
    61: [72, 3], // C5
  },
  // Gentle sparkling harmonic arpeggio (16 steps per bar, repeated with chord changes via harmonic tones)
  [
    67, null, 71, null, 74, null, 71, null, 67, null, 71, null, 76, null, 74, null,
    67, null, 72, null, 76, null, 72, null, 67, null, 72, null, 79, null, 76, null,
    69, null, 72, null, 76, null, 72, null, 69, null, 72, null, 77, null, 76, null,
    67, null, 71, null, 74, null, 71, null, 65, null, 71, null, 74, null, 79, null,
  ],
  {
    // Bossa-lite warm bassline (syncopated dotted rhythm)
    0: [48, 5], 6: [48, 2], 8: [55, 4], 14: [52, 2], // C3 -> G3 -> E3
    16: [45, 5], 22: [45, 2], 24: [52, 4], 30: [48, 2], // A2 -> E3 -> C3
    32: [50, 5], 38: [50, 2], 40: [57, 4], 46: [53, 2], // D3 -> A3 -> F3
    48: [43, 5], 54: [43, 2], 56: [50, 4], 62: [47, 2], // G2 -> D3 -> B2
  },
  {
    // Warm Rhodes 4-note jazz voicings with bossa clave accents
    0: [[60, 64, 67, 71], 6],
    6: [[60, 64, 67, 74], 5],
    12: [[60, 64, 67, 71], 4],
    16: [[57, 60, 64, 67], 6],
    22: [[57, 60, 64, 71], 5],
    28: [[57, 60, 64, 67], 4],
    32: [[53, 57, 60, 64], 6],
    38: [[53, 57, 60, 69], 5],
    44: [[53, 57, 60, 64], 4],
    48: [[55, 59, 62, 65], 6],
    54: [[55, 59, 64, 69], 5],
    60: [[55, 59, 62, 67], 4],
  },
  (step) => {
    const s = step % 16;
    const hits: DrumHit[] = [];
    if (s === 0 || s === 6 || s === 8 || s === 14) hits.push('kick');
    if (s === 3 || s === 6 || s === 10 || s === 12) hits.push('rim');
    if (s % 2 === 0) hits.push('hat');
    if (step === 0 || step === 32) hits.push('chime');
    return hits;
  },
);

// 2) ALEGRE: "Fiesta Dulce Pop" — Upbeat Shibuya-Kei Kawaii Pop in F Major / C Major (122 BPM, 64 steps = 4 bars)
// Progression: Bar 1 Fmaj7 -> Bar 2 G6 -> Bar 3 Em7 -> Am7 -> Bar 4 Dm7 -> G7 -> Cmaj7
const alegreSteps = buildSteps(
  64,
  {
    // Bar 1 (Fmaj7): energetic bright hook
    0: [77, 2], // F5
    2: [81, 2], // A5
    4: [84, 3], // C6
    7: [81, 1], // A5
    8: [86, 2], // D6
    10: [84, 2], // C6
    12: [81, 2], // A5
    14: [79, 2], // G5
    // Bar 2 (G6): playful climb
    16: [79, 2], // G5
    18: [83, 2], // B5
    20: [86, 3], // D6
    23: [83, 1], // B5
    24: [88, 2], // E6
    26: [86, 2], // D6
    28: [83, 2], // B5
    30: [79, 2], // G5
    // Bar 3 (Em7 -> Am7): joyful bounce
    32: [79, 2], // G5
    34: [83, 2], // B5
    36: [88, 3], // E6
    40: [84, 2], // C6
    42: [81, 2], // A5
    44: [84, 2], // C6
    46: [88, 2], // E6
    // Bar 4 (Dm7 -> G7 -> climax): sparkly resolution
    48: [86, 2], // D6
    50: [84, 2], // C6
    52: [81, 2], // A5
    54: [79, 2], // G5
    56: [83, 2], // B5
    58: [86, 2], // D6
    60: [84, 4], // C6
  },
  // Sparkling 16th-note kawaii synth arpeggio
  [
    69, 72, 77, 72, 69, 72, 77, 81, 69, 72, 77, 72, 76, 72, 77, 81,
    71, 74, 79, 74, 71, 74, 79, 83, 71, 74, 79, 74, 76, 74, 79, 83,
    71, 76, 79, 76, 71, 76, 79, 83, 72, 76, 81, 76, 72, 76, 81, 84,
    69, 74, 77, 74, 71, 74, 79, 74, 72, 76, 79, 84, 79, 76, 72, 79,
  ],
  {
    // Punchy octave disco/shibuya-kei bassline
    0: [41, 2], 2: [53, 2], 4: [41, 2], 6: [53, 2], 8: [41, 2], 10: [53, 2], 12: [41, 2], 14: [53, 2],
    16: [43, 2], 18: [55, 2], 20: [43, 2], 22: [55, 2], 24: [43, 2], 26: [55, 2], 28: [43, 2], 30: [55, 2],
    32: [40, 2], 34: [52, 2], 36: [40, 2], 38: [52, 2], 40: [45, 2], 42: [57, 2], 44: [45, 2], 46: [57, 2],
    48: [50, 2], 50: [62, 2], 52: [43, 2], 54: [55, 2], 56: [48, 2], 58: [60, 2], 60: [48, 2], 62: [55, 2],
  },
  {
    // Staccato-warm pop chords on beats 1, 2-and, 4
    0: [[65, 69, 72, 76], 4],
    6: [[65, 69, 72, 76], 4],
    12: [[65, 69, 72, 76], 4],
    16: [[67, 71, 74, 76], 4],
    22: [[67, 71, 74, 76], 4],
    28: [[67, 71, 74, 76], 4],
    32: [[64, 67, 71, 74], 4],
    36: [[64, 67, 71, 74], 4],
    40: [[69, 72, 76, 79], 4],
    44: [[69, 72, 76, 79], 4],
    48: [[62, 65, 69, 72], 4],
    52: [[67, 71, 74, 77], 4],
    56: [[60, 64, 67, 71], 8],
  },
  (step) => {
    const s = step % 16;
    const hits: DrumHit[] = [];
    if (s === 0 || s === 4 || s === 8 || s === 12) hits.push('kick');
    if (s === 4 || s === 12) hits.push('snare');
    if (s % 2 === 1 || s === 0) hits.push('hat');
    if (s === 14 && (step === 30 || step === 62)) hits.push('rim');
    if (step === 0 || step === 16 || step === 32 || step === 48) hits.push('chime');
    return hits;
  },
);

// 3) NOCTURNA: "Vals Estrellado" — Dreamy 3/4 Music-Box Waltz in A Minor / C Major (86 BPM, 2 steps/beat -> 6 steps/bar, 48 steps = 8 bars)
// Progression: Am9 -> Fmaj7 -> Cmaj7 -> E7 -> Am9 -> Dm9 -> G7 -> Cmaj7
const nocturnaSteps = buildSteps(
  48,
  {
    // Bar 1 (Am9)
    0: [76, 3], // E5
    3: [79, 2], // G5
    5: [81, 1], // A5
    // Bar 2 (Fmaj7)
    6: [84, 4], // C6
    10: [83, 2], // B5
    // Bar 3 (Cmaj7)
    12: [79, 3], // G5
    15: [76, 2], // E5
    17: [74, 1], // D5
    // Bar 4 (E7)
    18: [76, 4], // E5
    22: [71, 2], // B4
    // Bar 5 (Am9)
    24: [72, 3], // C5
    27: [76, 2], // E5
    29: [81, 1], // A5
    // Bar 6 (Dm9)
    30: [81, 3], // A5
    33: [77, 2], // F5
    35: [74, 1], // D5
    // Bar 7 (G7)
    36: [79, 4], // G5
    40: [74, 2], // D5
    // Bar 8 (Cmaj7)
    42: [76, 6], // E5
  },
  // Flowing 3/4 harp arpeggio per bar (6 eighth-note steps per bar)
  [
    57, 64, 69, 71, 72, 71, // Bar 1 Am9
    53, 60, 65, 69, 72, 69, // Bar 2 Fmaj7
    60, 64, 67, 71, 76, 71, // Bar 3 Cmaj7
    52, 59, 64, 68, 71, 68, // Bar 4 E7
    57, 64, 69, 72, 76, 72, // Bar 5 Am9
    50, 57, 62, 65, 69, 65, // Bar 6 Dm9
    55, 62, 67, 71, 74, 71, // Bar 7 G7
    60, 64, 67, 71, 76, 79, // Bar 8 Cmaj7
  ],
  {
    // Waltz "Oom" root bass on beat 1 of each bar
    0: [45, 5],
    6: [41, 5],
    12: [48, 5],
    18: [40, 5],
    24: [45, 5],
    30: [50, 5],
    36: [43, 5],
    42: [48, 5],
  },
  {
    // Waltz "pah-pah" gentle pads on beats 2 & 3 (steps 2 and 4 of each bar)
    2: [[64, 69, 72], 2], 4: [[64, 69, 72], 2],
    8: [[60, 65, 69], 2], 10: [[60, 65, 69], 2],
    14: [[64, 67, 71], 2], 16: [[64, 67, 71], 2],
    20: [[59, 64, 68], 2], 22: [[59, 64, 68], 2],
    26: [[64, 69, 72], 2], 28: [[64, 69, 72], 2],
    32: [[62, 65, 69], 2], 34: [[62, 65, 69], 2],
    38: [[62, 67, 71], 2], 40: [[62, 67, 71], 2],
    44: [[64, 67, 71], 2], 46: [[64, 67, 71], 2],
  },
  (step) => {
    const s = step % 6;
    const hits: DrumHit[] = [];
    if (s === 0) hits.push('kick');
    if (s === 2 || s === 4) hits.push('hat');
    if (step % 12 === 0) hits.push('chime');
    return hits;
  },
);

// 4) LOFI_LLUVIA: "Tarde de Lluvia Lo-Fi" — Chill Neo-Soul / Lo-Fi Hip-Hop in Eb Major / C Minor (78 BPM, 64 steps = 4 bars)
// Progression: Bar 1 Ebmaj9 -> Bar 2 Cm9 -> Bar 3 Abmaj9 -> Bar 4 G7#5
const lofiLluviaSteps = buildSteps(
  64,
  {
    // Bar 1 (Ebmaj9): warm reflective celesta motif
    2: [79, 4], // G5
    6: [77, 2], // F5
    8: [75, 4], // Eb5
    12: [74, 3], // D5
    // Bar 2 (Cm9): cozy jazz bend
    18: [79, 3], // G5
    21: [82, 3], // Bb5
    24: [79, 4], // G5
    28: [75, 3], // Eb5
    // Bar 3 (Abmaj9): warm lift
    34: [80, 4], // Ab5
    38: [79, 2], // G5
    40: [77, 4], // F5
    44: [75, 3], // Eb5
    // Bar 4 (G7#5): dreamy lo-fi turnaround
    48: [74, 3], // D5
    51: [75, 3], // Eb5
    54: [79, 4], // G5
    58: [74, 4], // D5
  },
  // Soft falling raindrop harp arpeggio
  [
    67, null, 70, null, 74, null, 77, null, 75, null, 70, null, 67, null, 70, null,
    67, null, 70, null, 74, null, 79, null, 75, null, 70, null, 67, null, 72, null,
    68, null, 72, null, 75, null, 79, null, 75, null, 72, null, 68, null, 70, null,
    67, null, 71, null, 74, null, 77, null, 75, null, 74, null, 71, null, 67, null,
  ],
  {
    // Laid-back boom-bap deep bass
    0: [39, 5], 6: [39, 2], 10: [46, 4], // Eb2 -> Bb2
    16: [48, 5], 22: [48, 2], 26: [43, 4], // C3 -> G2
    32: [44, 5], 38: [44, 2], 42: [51, 4], // Ab2 -> Eb3
    48: [43, 5], 54: [43, 2], 58: [50, 4], // G2 -> D3
  },
  {
    // Lush neo-soul 9th Rhodes chords
    0: [[63, 67, 70, 74], 7],
    10: [[63, 67, 70, 77], 5],
    16: [[60, 63, 67, 74], 7],
    26: [[60, 63, 67, 70], 5],
    32: [[56, 60, 63, 67], 7],
    42: [[56, 60, 67, 70], 5],
    48: [[55, 59, 63, 65], 7],
    58: [[55, 59, 62, 65], 5],
  },
  (step) => {
    const s = step % 16;
    const hits: DrumHit[] = [];
    if (s === 0 || s === 7 || s === 10) hits.push('kick');
    if (s === 4 || s === 12) hits.push('snare');
    if (s === 15 && (step === 31 || step === 63)) hits.push('rim');
    if (s % 2 === 0) hits.push('hat');
    if (step === 0 || step === 32) hits.push('chime');
    return hits;
  },
);

// 5) JAZZ_CAFE: "Jazz en Tarde de Lluvia" — Slow 12/8 Intimate Jazz-Club Ballad (58 BPM, 96 steps = 8 bars of 12/8)
// Acoustic Trio: Grand Piano Lead & Rolled Voicings (Gm9 -> C13 -> Fmaj9 -> Dm9 -> Am7b5 -> D7b9),
// Singing Upright Double Bass (Contrabajo), Soft Wire Brushes & Kick, and Rain Outside the Café Window.
const jazzCafeSteps = buildSteps(
  96,
  {
    // Bar 1 (Gm9): expressive right-hand acoustic grand piano ballad melody
    2: [65, 2], // F4 pickup
    4: [69, 4], // A4 (warm 9th over Gm9)
    9: [67, 3], // G4
    // Bar 2 (C13 -> C7b9): tender falling phrase
    12: [72, 4], // C5
    16: [70, 2], // Bb4
    18: [69, 5], // A4 (held 13th)
    // Bar 3 (Fmaj9): serene blossom
    26: [64, 2], // E4
    28: [67, 4], // G4 (9th over Fmaj7)
    32: [65, 5], // F4
    // Bar 4 (Dm9 -> D7alt): intimate sigh with breathing space
    39: [69, 3], // A4
    42: [72, 4], // C5
    46: [69, 2], // A4
    // Bar 5 (Gm9): second stanza lifts gently
    48: [70, 4], // Bb4
    52: [74, 4], // D5
    56: [72, 4], // C5
    // Bar 6 (C9sus4 -> C7): lush ballad suspension
    60: [69, 5], // A4
    66: [67, 3], // G4
    69: [64, 3], // E4
    // Bar 7 (Am7b5 -> D7b9): smoky minor-II-V color
    72: [67, 4], // G4
    76: [65, 3], // F4
    79: [63, 4], // Eb4 (b9 color over D7)
    // Bar 8 (Gm9 -> C13): gentle resolving exhale
    84: [62, 6], // D4
    92: [65, 3], // F4 pickup back to Bar 1
  },
  // Delicate Bill Evans-style upper acoustic piano triplet fills in the vocal rests
  [
    null, null, null, null, null, null, null, null, null, null, 77, 74,
    null, null, null, null, null, null, null, null, null, null, 76, 73,
    null, null, null, null, null, null, null, null, null, null, 79, 76,
    null, null, null, null, null, null, null, null, null, null, null, null,
    null, null, null, null, null, null, null, null, null, null, 77, 74,
    null, null, null, null, null, null, null, null, null, null, null, null,
    null, null, null, null, null, null, null, null, null, null, 75, 72,
    null, null, null, null, null, null, 74, 72, null, null, null, null,
  ],
  {
    // Deep, singing upright acoustic double bass (half-notes + gentle 12/8 triplet pickup notes)
    0: [43, 6], 6: [50, 5], 11: [49, 1], // Gm9: G2 -> D3 -> Db3 chromatic slide
    12: [48, 6], 18: [43, 5], 23: [42, 1], // C13: C3 -> G2 -> Gb2
    24: [41, 6], 30: [48, 5], 35: [47, 1], // Fmaj9: F2 -> C3 -> B2
    36: [50, 6], 42: [45, 5], 47: [44, 1], // Dm9: D3 -> A2 -> Ab2
    48: [43, 6], 54: [50, 5], 59: [49, 1], // Gm9: G2 -> D3 -> Db3
    60: [48, 6], 66: [43, 6], // C9sus4 -> C7: C3 -> G2
    72: [45, 6], 78: [50, 5], 83: [44, 1], // Am7b5 -> D7: A2 -> D3 -> Ab2
    84: [43, 6], 90: [48, 6], // Gm9 -> C13: G2 -> C3
  },
  {
    // Smoky acoustic grand piano rolled chord voicings in 12/8
    0: [[55, 58, 62, 65, 69], 8],
    9: [[58, 62, 65, 69], 3],
    12: [[58, 62, 64, 67, 69], 6],
    18: [[58, 61, 64, 67], 6],
    24: [[53, 57, 60, 64, 67], 8],
    33: [[57, 60, 64, 67], 3],
    36: [[50, 53, 57, 60, 64], 6],
    42: [[50, 54, 57, 60, 63], 6],
    48: [[55, 58, 62, 65, 69], 8],
    57: [[58, 62, 65, 69], 3],
    60: [[55, 58, 60, 62, 67], 6],
    66: [[55, 58, 60, 64], 6],
    72: [[57, 60, 63, 67], 6],
    78: [[57, 60, 62, 66], 6],
    84: [[55, 58, 62, 65], 6],
    90: [[55, 58, 62, 64, 69], 6],
  },
  (step) => {
    const s = step % 12;
    const hits: DrumHit[] = [];
    // Feather-light bass drum on beat 1
    if (s === 0) hits.push('kick');
    // Silky wire brush sweep on beats 2 & 4 (steps 3 & 9) + soft stir on step 6 (no metallic ride/triangle ring)
    if (s === 3 || s === 6 || s === 9) hits.push('brush_snare');
    return hits;
  },
);

export const TRACK_ARRANGEMENTS: Record<MusicTrackId, MusicArrangement> = {
  clasica: {
    id: 'clasica',
    title: 'Mañana en la Cafetería',
    bpm: 96,
    stepsPerBeat: 4,
    swing: 0.08,
    totalSteps: 64,
    leadTimbre: 'celesta',
    bassTimbre: 'warm_bass',
    chordStyle: 'pad',
    ambient: 'none',
    steps: clasicaSteps,
  },
  alegre: {
    id: 'alegre',
    title: 'Fiesta Dulce Pop',
    bpm: 122,
    stepsPerBeat: 4,
    swing: 0.03,
    totalSteps: 64,
    leadTimbre: 'synth_bell',
    bassTimbre: 'pluck_bass',
    chordStyle: 'pad',
    ambient: 'none',
    steps: alegreSteps,
  },
  nocturna: {
    id: 'nocturna',
    title: 'Vals Estrellado',
    bpm: 86,
    stepsPerBeat: 2,
    swing: 0,
    totalSteps: 48,
    leadTimbre: 'music_box',
    bassTimbre: 'bowed_bass',
    chordStyle: 'pad',
    ambient: 'none',
    steps: nocturnaSteps,
  },
  lofi_lluvia: {
    id: 'lofi_lluvia',
    title: 'Tarde de Lluvia Lo-Fi',
    bpm: 78,
    stepsPerBeat: 4,
    swing: 0.14,
    totalSteps: 64,
    leadTimbre: 'celesta',
    bassTimbre: 'warm_bass',
    chordStyle: 'pad',
    ambient: 'none',
    steps: lofiLluviaSteps,
  },
  jazz_cafe: {
    id: 'jazz_cafe',
    title: 'Jazz en Tarde de Lluvia',
    bpm: 58,
    stepsPerBeat: 3,
    swing: 0,
    humanize: true,
    totalSteps: 96,
    leadTimbre: 'acoustic_piano',
    bassTimbre: 'upright_bass',
    chordStyle: 'piano_comp',
    ambient: 'rain',
    steps: jazzCafeSteps,
  },
};
