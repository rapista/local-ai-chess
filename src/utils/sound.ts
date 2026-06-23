// Web Audio API Retro 8-bit Sound Synthesizer
let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function playRetroSound(
  type: 'select' | 'move' | 'capture' | 'check' | 'mate' | 'victory' | 'draw' | 'error' | 'spell_burst' | 'spell_fail',
  enabled: boolean
) {
  if (!enabled) return;

  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    // Master volume control block
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.08, now); // Low master volume is pleasant
    masterGain.connect(ctx.destination);

    switch (type) {
      case 'select': {
        // Quick high-pitched blit
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(900, now + 0.06);

        const gainNode = ctx.createGain();
        gainNode.gain.setValueAtTime(1, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.06);

        osc.connect(gainNode);
        gainNode.connect(masterGain);

        osc.start(now);
        osc.stop(now + 0.06);
        break;
      }
      case 'move': {
        // Classic mechanical slide tone
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(330, now); // E4
        osc.frequency.exponentialRampToValueAtTime(150, now + 0.12);

        const gainNode = ctx.createGain();
        gainNode.gain.setValueAtTime(1, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

        osc.connect(gainNode);
        gainNode.connect(masterGain);

        osc.start(now);
        osc.stop(now + 0.12);
        break;
      }
      case 'capture': {
        // Synthesizing a white noise explosion
        const bufferSize = ctx.sampleRate * 0.25;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }

        const noiseNode = ctx.createBufferSource();
        noiseNode.buffer = buffer;

        // Bandpass sweeps downwards representing the explosion decay
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1000, now);
        filter.frequency.exponentialRampToValueAtTime(40, now + 0.22);

        const gainNode = ctx.createGain();
        gainNode.gain.setValueAtTime(1.5, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

        noiseNode.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(masterGain);

        noiseNode.start(now);
        noiseNode.stop(now + 0.25);

        // Also add a low square thump
        const bOsc = ctx.createOscillator();
        bOsc.type = 'sawtooth';
        bOsc.frequency.setValueAtTime(120, now);
        bOsc.frequency.linearRampToValueAtTime(40, now + 0.2);
        
        const bGain = ctx.createGain();
        bGain.gain.setValueAtTime(0.8, now);
        bGain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);

        bOsc.connect(bGain);
        bGain.connect(masterGain);
        bOsc.start(now);
        bOsc.stop(now + 0.2);
        break;
      }
      case 'check': {
        // Alternating high-tension alarms
        const osc = ctx.createOscillator();
        osc.type = 'square';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.setValueAtTime(600, now + 0.08);

        const gainNode = ctx.createGain();
        gainNode.gain.setValueAtTime(1, now);
        gainNode.gain.setValueAtTime(0.8, now + 0.08);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.16);

        osc.connect(gainNode);
        gainNode.connect(masterGain);

        osc.start(now);
        osc.stop(now + 0.16);
        break;
      }
      case 'mate': {
        // Dramatic minor arpegated chord for defeat
        const notes = [440, 415, 349, 277]; // descending minor vibe
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq, now + idx * 0.1);

          const gainNode = ctx.createGain();
          gainNode.gain.setValueAtTime(1, now + idx * 0.1);
          gainNode.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.1 + 0.25);

          osc.connect(gainNode);
          gainNode.connect(masterGain);

          osc.start(now + idx * 0.1);
          osc.stop(now + idx * 0.1 + 0.25);
        });
        break;
      }
      case 'victory': {
        // Happy major arpeggio upward triumph
        // C4 (261.63), E4 (329.63), G4 (392.00), C5 (523.25)
        const notes = [261.63, 329.63, 392.00, 523.25, 783.99, 1046.5];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          osc.type = 'square';
          osc.frequency.setValueAtTime(freq, now + idx * 0.08);

          const gainNode = ctx.createGain();
          gainNode.gain.setValueAtTime(1, now + idx * 0.08);
          gainNode.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.08 + 0.3);

          osc.connect(gainNode);
          gainNode.connect(masterGain);

          osc.start(now + idx * 0.08);
          osc.stop(now + idx * 0.08 + 0.3);
        });
        break;
      }
      case 'draw': {
        // Gentle mechanical retro chime
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        osc1.type = 'sine';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(440, now);
        osc2.frequency.setValueAtTime(445, now); // Detuned vibrating vibe

        const gainNode = ctx.createGain();
        gainNode.gain.setValueAtTime(1, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

        osc1.connect(gainNode);
        osc2.connect(gainNode);
        gainNode.connect(masterGain);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 0.3);
        osc2.stop(now + 0.3);
        break;
      }
      case 'error': {
        // Flat, low buzz
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(90, now);

        const gainNode = ctx.createGain();
        gainNode.gain.setValueAtTime(1, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.18);

        osc.connect(gainNode);
        gainNode.connect(masterGain);

        osc.start(now);
        osc.stop(now + 0.18);
        break;
      }
      case 'spell_burst': {
        // Shimmering 8-bit laser/magical bubble roll
        const notes = [440, 554, 659, 880, 1109, 1318];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.05);
          osc.frequency.exponentialRampToValueAtTime(freq * 1.5, now + idx * 0.05 + 0.12);

          const gainNode = ctx.createGain();
          gainNode.gain.setValueAtTime(0.7, now + idx * 0.05);
          gainNode.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.05 + 0.12);

          osc.connect(gainNode);
          gainNode.connect(masterGain);

          osc.start(now + idx * 0.05);
          osc.stop(now + idx * 0.05 + 0.12);
        });
        break;
      }
      case 'spell_fail': {
        // Low cartoon slide fizzle
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(200, now);
        osc.frequency.linearRampToValueAtTime(50, now + 0.35);

        const gainNode = ctx.createGain();
        gainNode.gain.setValueAtTime(0.8, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

        osc.connect(gainNode);
        gainNode.connect(masterGain);

        osc.start(now);
        osc.stop(now + 0.35);
        break;
      }
    }
  } catch (err) {
    console.warn('Audio synthesis failed or blocked by autoplay limits:', err);
  }
}
