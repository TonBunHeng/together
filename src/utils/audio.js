/**
 * Audio manager for sound effects & background music
 * Auto-plays wedding song (stay_with_me.mp3) on open with smooth fade-in
 */

const DEFAULT_SONG = "/audio/stay_with_me.mp3";

let audioCtx = null;
let masterGain = null;
let musicAudio = null;
let synthNodes = null;
let isMusicPlaying = false;
let fadeId = 0;
const listeners = new Set();

export function subscribeMusic(callback) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function notifyListeners(playing) {
  isMusicPlaying = playing;
  listeners.forEach((fn) => {
    try {
      fn(playing);
    } catch { }
  });
}

function getAudioContext() {
  warmUpAudio();
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Opening the audio device blocks the page for over 100ms. Do it while the preloader
 * is up, so that tapping the seal starts the envelope at once.
 */
export function warmUpAudio() {
  if (audioCtx) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  audioCtx = new AudioContextClass();
  masterGain = audioCtx.createGain();
  masterGain.gain.value = 0.8;
  masterGain.connect(audioCtx.destination);
}

function playTone(freq, startTime, duration = 0.08) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, startTime);
  gain.gain.setValueAtTime(0.001, startTime);
  gain.gain.exponentialRampToValueAtTime(0.2, startTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.05);
}

export function playSfx(type) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  if (type === "paper") {
    const bufferSize = ctx.sampleRate * 0.45;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2);
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 2400;
    filter.Q.value = 0.7;
    const gain = ctx.createGain();
    gain.gain.value = 0.12;
    source.connect(filter).connect(gain).connect(masterGain);
    source.start(now);
  } else if (type === "chime") {
    playTone(659.25, now + 0.05, 0.4);
    playTone(783.99, now + 0.22, 0.4);
    playTone(1046.5, now + 0.40, 0.6);
  } else if (type === "drop") {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.18);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain).connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.22);
  }
}

function startAmbientSynth() {
  const ctx = getAudioContext();
  if (!ctx) return null;

  const gain = ctx.createGain();
  gain.gain.value = 0;
  gain.connect(masterGain);

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 600;
  filter.connect(gain);

  const baseFreqs = [130.81, 196, 261.63];
  const oscs = baseFreqs.map((f) => {
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.value = f;
    o.connect(filter);
    o.start();
    return o;
  });

  gain.gain.linearRampToValueAtTime(0.035, ctx.currentTime + 3);

  const pentatonic = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25];
  let timerId = null;

  const playChime = () => {
    const t = ctx.currentTime + 0.05;
    const note = pentatonic[Math.floor(Math.random() * pentatonic.length)];
    const chOsc = ctx.createOscillator();
    const chGain = ctx.createGain();
    chOsc.type = "sine";
    chOsc.frequency.value = note;
    chGain.gain.setValueAtTime(0.001, t);
    chGain.gain.exponentialRampToValueAtTime(0.02, t + 0.1);
    chGain.gain.exponentialRampToValueAtTime(0.0001, t + 2.5);
    chOsc.connect(chGain).connect(masterGain);
    chOsc.start(t);
    chOsc.stop(t + 2.6);
    timerId = setTimeout(playChime, 2500 + Math.random() * 3500);
  };
  timerId = setTimeout(playChime, 1500);

  return {
    stop: () => {
      clearTimeout(timerId);
      gain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.8);
      setTimeout(() => {
        oscs.forEach((o) => {
          try {
            o.stop();
          } catch { }
        });
      }, 1000);
    }
  };
}

function resolveAudioUrl(url) {
  const raw = url || DEFAULT_SONG;
  try {
    return encodeURI(decodeURI(raw));
  } catch {
    return raw;
  }
}

/**
 * Toggle or auto-play background music.
 * Executed synchronously inside click handler to satisfy browser autoplay policies.
 */
export function toggleMusic(playDesired, musicUrl = DEFAULT_SONG) {
  getAudioContext();

  if (playDesired) {
    const safeUrl = resolveAudioUrl(musicUrl);

    if (!musicAudio) {
      musicAudio = new Audio(safeUrl);
      musicAudio.loop = true;
      musicAudio.preload = "auto";
      musicAudio.volume = 0;
    } else {
      // .src is absolute; reassigning the same song would restart it
      const nextSrc = new URL(safeUrl, window.location.href).href;
      if (musicAudio.src !== nextSrc) musicAudio.src = nextSrc;
    }

    notifyListeners(true);

    // A fade-out still running would pause the song again when it ends
    cancelAnimationFrame(fadeId);
    const playPromise = musicAudio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          if (isMusicPlaying) fadeAudio(musicAudio, 0.65);
        })
        .catch((err) => {
          console.warn("Direct HTML5 audio playback failed, falling back to ambient synth:", err);
          if (!synthNodes) {
            synthNodes = startAmbientSynth();
          }
        });
    } else {
      fadeAudio(musicAudio, 0.65);
    }
  } else {
    notifyListeners(false);

    if (musicAudio) {
      fadeAudio(musicAudio, 0, () => {
        try {
          musicAudio.pause();
        } catch { }
      });
    }
    if (synthNodes) {
      synthNodes.stop();
      synthNodes = null;
    }
  }

  return isMusicPlaying;
}

function fadeAudio(audio, targetVolume, onDone) {
  if (!audio) return;
  cancelAnimationFrame(fadeId); // a newer fade replaces the one in progress
  const startVolume = audio.volume;
  const startTime = performance.now();
  const step = (now) => {
    const progress = Math.min(1, (now - startTime) / 1000);
    audio.volume = Math.max(0, Math.min(1, startVolume + (targetVolume - startVolume) * progress));
    if (progress < 1) {
      fadeId = requestAnimationFrame(step);
    } else if (onDone) {
      onDone();
    }
  };
  fadeId = requestAnimationFrame(step);
}

export function getIsMusicPlaying() {
  return isMusicPlaying;
}
