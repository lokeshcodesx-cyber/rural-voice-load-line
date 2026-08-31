// Web Audio API DTMF Generator & Speech Synthesis for Tamil Voice Load Line

// DTMF Frequency mappings
const DTMF_FREQUENCIES: { [key: string]: [number, number] } = {
  '1': [697, 1209],
  '2': [697, 1336],
  '3': [697, 1477],
  '4': [770, 1209],
  '5': [770, 1336],
  '6': [770, 1477],
  '7': [852, 1209],
  '8': [852, 1336],
  '9': [852, 1477],
  '*': [941, 1209],
  '0': [941, 1336],
  '#': [941, 1477],
};

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function playDtmfTone(key: string, durationMs: number = 180): void {
  try {
    const freqs = DTMF_FREQUENCIES[key];
    if (!freqs) return;

    const ctx = getAudioContext();
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc1.frequency.value = freqs[0];
    osc2.frequency.value = freqs[1];

    gainNode.gain.setValueAtTime(0.12, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs / 1000);

    osc1.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc1.start();
    osc2.start();

    osc1.stop(ctx.currentTime + durationMs / 1000);
    osc2.stop(ctx.currentTime + durationMs / 1000);
  } catch (e) {
    console.warn('DTMF audio playback error:', e);
  }
}

export function playRingTone(): () => void {
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.frequency.value = 425; // Standard ring tone frequency
    gainNode.gain.setValueAtTime(0.08, ctx.currentTime);

    // Create a pulsing pattern
    let isBeeping = true;
    const interval = setInterval(() => {
      if (gainNode) {
        gainNode.gain.setValueAtTime(isBeeping ? 0.08 : 0.0001, ctx.currentTime);
        isBeeping = !isBeeping;
      }
    }, 1200);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    osc.start();

    return () => {
      clearInterval(interval);
      try {
        osc.stop();
        osc.disconnect();
      } catch (err) {}
    };
  } catch (e) {
    return () => {};
  }
}

export function speakText(
  text: string,
  lang: 'ta' | 'en' | 'hi' = 'ta',
  onEnd?: () => void
): () => void {
  if (!('speechSynthesis' in window)) {
    if (onEnd) onEnd();
    return () => {};
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  
  if (lang === 'ta') {
    utterance.lang = 'ta-IN';
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
  } else if (lang === 'hi') {
    utterance.lang = 'hi-IN';
    utterance.rate = 0.95;
  } else {
    utterance.lang = 'en-IN';
    utterance.rate = 1.0;
  }

  // Attempt to find native voice
  const voices = window.speechSynthesis.getVoices();
  const matchedVoice = voices.find(
    (v) => (lang === 'ta' && (v.lang.includes('ta') || v.name.toLowerCase().includes('tamil'))) ||
           (lang === 'hi' && v.lang.includes('hi')) ||
           (lang === 'en' && (v.lang.includes('en-IN') || v.lang.includes('en-GB')))
  );

  if (matchedVoice) {
    utterance.voice = matchedVoice;
  }

  if (onEnd) {
    utterance.onend = () => onEnd();
    utterance.onerror = () => onEnd();
  }

  window.speechSynthesis.speak(utterance);

  return () => {
    window.speechSynthesis.cancel();
  };
}
