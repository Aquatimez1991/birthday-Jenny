'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

// Original generative instrumental sketch. No commercial recordings or external requests.
export function useAmbientAudio() {
  const [enabled, setEnabled] = useState(false);
  const context = useRef<AudioContext | null>(null);
  const output = useRef<GainNode | null>(null);
  const clock = useRef<ReturnType<typeof setInterval> | null>(null);
  const step = useRef(0);
  const mutedByUser = useRef(false);

  const stop = useCallback(() => {
    if (clock.current) clearInterval(clock.current);
    clock.current = null;
    if (output.current && context.current) output.current.gain.setTargetAtTime(0, context.current.currentTime, .15);
    setEnabled(false);
  }, []);

  const start = useCallback(async () => {
    if (mutedByUser.current) return;
    try {
      context.current ??= new AudioContext();
      const ctx = context.current;
      await ctx.resume();
      if (!output.current) {
        output.current = ctx.createGain();
        output.current.gain.value = 0;
        output.current.connect(ctx.destination);
      }
      output.current.gain.setTargetAtTime(.15, ctx.currentTime, .5);
      const chords = [[196, 246.94, 293.66, 392], [164.81, 196, 246.94, 329.63], [130.81, 196, 261.63, 329.63], [146.83, 220, 293.66, 369.99]];
      const play = () => {
        if (document.hidden || !output.current) return;
        const index = step.current++;
        const chord = chords[Math.floor(index / 4) % chords.length];
        const frequency = chord[index % 4];
        [1, 2, 3].forEach((harmonic, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = frequency * harmonic;
          gain.gain.setValueAtTime(0, ctx.currentTime);
          gain.gain.linearRampToValueAtTime(.22 / (i + 1) ** 2, ctx.currentTime + .025);
          gain.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + 3.8);
          osc.connect(gain); gain.connect(output.current!);
          osc.start(); osc.stop(ctx.currentTime + 4);
          osc.onended = () => { osc.disconnect(); gain.disconnect(); };
        });
      };
      if (!clock.current) { play(); clock.current = setInterval(play, 850); }
      setEnabled(true);
    } catch { stop(); }
  }, [stop]);

  useEffect(() => () => {
    if (clock.current) clearInterval(clock.current);
    void context.current?.close();
  }, []);

  return { enabled, start, toggle: () => {
    mutedByUser.current = enabled;
    if (enabled) stop(); else void start();
  } };
}
