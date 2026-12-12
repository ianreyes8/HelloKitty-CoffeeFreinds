import test from 'node:test';
import assert from 'node:assert/strict';
import { midiToFreq, TRACK_ARRANGEMENTS } from './tracks';
import { MusicTrackId } from '../game/types';

test('midiToFreq converts standard concert A4 and middle C4 accurately', () => {
  assert.equal(midiToFreq(69), 440);
  assert.ok(Math.abs(midiToFreq(60) - 261.6256) < 0.001);
});

test('all 5 music tracks are complete multi-instrument polyphonic arrangements', () => {
  const trackIds: MusicTrackId[] = [
    'clasica',
    'alegre',
    'nocturna',
    'lofi_lluvia',
    'jazz_cafe',
  ];

  for (const id of trackIds) {
    const arr = TRACK_ARRANGEMENTS[id];
    assert.ok(arr, `Missing arrangement for ${id}`);
    assert.equal(arr.steps.length, arr.totalSteps);
    assert.ok(arr.totalSteps >= 48, `Track ${id} should span multi-bar loops`);
    assert.ok(arr.bpm >= 52 && arr.bpm <= 140, `Unexpected BPM for ${id}: ${arr.bpm}`);

    let leadCount = 0;
    let chordCount = 0;
    let bassCount = 0;
    let arpCount = 0;
    let drumCount = 0;

    for (const step of arr.steps) {
      if (typeof step.lead === 'number') {
        leadCount++;
        assert.ok(step.lead >= 48 && step.lead <= 96, `Lead MIDI out of range in ${id}: ${step.lead}`);
      }
      if (step.chord && step.chord.length > 0) {
        chordCount++;
        assert.ok(step.chord.length >= 3, `Expected rich >=3-note chord in ${id}`);
      }
      if (typeof step.bass === 'number') {
        bassCount++;
        assert.ok(step.bass >= 36 && step.bass <= 66, `Bass MIDI out of range in ${id}: ${step.bass}`);
      }
      if (typeof step.arp === 'number') {
        arpCount++;
      }
      if (step.drums && step.drums.length > 0) {
        drumCount++;
      }
    }

    assert.ok(leadCount >= 12, `Expected rich lead melody in ${id}`);
    assert.ok(chordCount >= 8, `Expected polyphonic chord progression in ${id}`);
    assert.ok(bassCount >= 8, `Expected active bassline in ${id}`);
    assert.ok(arpCount >= 4, `Expected piano/arp harmonic fills in ${id}`);
    assert.ok(drumCount >= 12, `Expected rhythmic percussion groove in ${id}`);
  }

  const jazz = TRACK_ARRANGEMENTS.jazz_cafe;
  assert.equal(jazz.totalSteps, 96);
  assert.equal(jazz.stepsPerBeat, 3);
  assert.equal(jazz.humanize, true);
  assert.equal(jazz.ambient, 'rain');
  assert.equal(jazz.leadTimbre, 'acoustic_piano');
  assert.equal(jazz.bassTimbre, 'upright_bass');
  assert.equal(jazz.chordStyle, 'piano_comp');
  for (const step of jazz.steps) {
    assert.ok(!step.drums?.includes('ride'), 'jazz_cafe should not trigger metallic ride/triangle hits');
    assert.ok(!step.drums?.includes('chime'), 'jazz_cafe should not trigger chime hits');
  }
});
