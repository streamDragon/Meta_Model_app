import { useEffect, useRef } from 'react';
import type { World } from './leverEngine';

interface Rig { ctx: AudioContext; hum: GainNode; filter: BiquadFilterNode; oscillators: OscillatorNode[] }

function thump(rig: Rig, strength: number) {
  const { ctx } = rig;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.setValueAtTime(74, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(38, ctx.currentTime + 0.14);
  gain.gain.setValueAtTime(0.05 + strength * 0.22, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.22);
}

/** Opt-in sound: the inner voice is a hum, the weight is a heartbeat (and a phone vibration). */
export function useWorldSound(world: World, on: boolean) {
  const rig = useRef<Rig | null>(null);
  const latest = useRef(world);
  latest.current = world;

  useEffect(() => {
    if (!on || typeof AudioContext === 'undefined') return;
    const ctx = new AudioContext();
    const hum = ctx.createGain();
    hum.gain.value = 0;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    const oscillators = [98, 147.5].map((frequency) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = frequency;
      osc.connect(filter);
      osc.start();
      return osc;
    });
    filter.connect(hum).connect(ctx.destination);
    const current: Rig = { ctx, hum, filter, oscillators };
    rig.current = current;
    let timer = 0;
    const beat = () => {
      const { weight } = latest.current;
      thump(current, weight);
      if (weight > 0.5) navigator.vibrate?.(Math.round(20 + weight * 40));
      timer = window.setTimeout(beat, 1150 - weight * 550);
    };
    beat();
    return () => {
      window.clearTimeout(timer);
      oscillators.forEach((osc) => osc.stop());
      void ctx.close();
      rig.current = null;
    };
  }, [on]);

  useEffect(() => {
    const current = rig.current;
    if (!current) return;
    const now = current.ctx.currentTime;
    current.hum.gain.setTargetAtTime(0.004 + world.voice * 0.05, now, 0.15);
    current.filter.frequency.setTargetAtTime(180 + world.voice * 900, now, 0.15);
    // A tense, detuned interval settles into a fifth as the light comes in.
    current.oscillators[1].frequency.setTargetAtTime(139 + world.light * 8, now, 0.2);
  }, [world, on]);
}
