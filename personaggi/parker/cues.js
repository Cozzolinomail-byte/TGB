// The first intentional tap unlocks the audio context on mobile.
let audio;
function unlock() {
  try {
    if (!window.AudioContext) return;
    audio ??= new AudioContext();
    if (audio.state === "suspended") audio.resume().catch(() => {});
  } catch {}
}
if (typeof window !== "undefined")
  for (const e of ["pointerdown", "click", "keydown"])
    window.addEventListener(e, unlock, true);
export function cue(id) {
  if (!audio || audio.state !== "running") return;
  const t = audio.currentTime;
  function sound(delay, length, vol, notes, q = 2, noise = false) {
    const start = t + delay;
    const src = noise ? audio.createBufferSource() : audio.createOscillator();
    const gain = audio.createGain(),
      filter = audio.createBiquadFilter();
    if (noise) {
      const b = audio.createBuffer(
        1,
        Math.ceil(length * audio.sampleRate),
        audio.sampleRate,
      );
      const data = b.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      src.buffer = b;
      filter.type = "bandpass";
      filter.Q.value = q;
    } else {
      src.type = "triangle";
      filter.frequency.value = 5900;
    }
    const pitch = noise ? filter.frequency : src.frequency;
    notes.forEach((v, i) =>
      pitch.exponentialRampToValueAtTime(
        v,
        start + (length * i) / (notes.length - 1),
      ),
    );
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(
      vol,
      start + Math.min(length * 0.16, 0.17),
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    src.connect(filter).connect(gain).connect(audio.destination);
    src.start(start);
    src.stop(start + length);
  }
  if (id === "eagle") {
    const notes = [
      1490, 2110, 2340, 2270, 2210, 1950, 1970, 1710, 1430, 1340, 970,
    ];
    for (const [delay, gain] of [
      [0, 0.047],
      [0.39, 0.014],
      [0.74, 0.005],
    ]) {
      sound(delay, 1.97, gain, notes);
      sound(
        delay,
        1.74,
        gain * 2.7,
        notes.map((x) => x * 1.62),
        11,
        true,
      );
    }
  } else if (id === "flush") {
    sound(0, 0.15, 0.28, [1550, 370], 3, true);
    sound(0.07, 3.8, 0.66, [1280, 950, 520, 324, 490, 240], 1, true);
    for (let i = 0; i < 14; i++)
      sound(0.54 + i * 0.12, 0.25, 0.037, [150 + Math.random() * 110, 445]);
  } else if (id === "shut") {
    sound(0, 0.37, 0.31, [135, 56, 39]);
    sound(0.012, 0.22, 0.33, [670, 138], 1, true);
    sound(0.059, 0.09, 0.19, [1770, 660], 2, true);
  } else if (id === "latch") {
    sound(0, 0.13, 0.28, [1550, 392], 2, true);
    sound(0.09, 0.17, 0.13, [430, 151], 1, true);
  } else if (id === "relief") sound(0, 1.4, 0.155, [840, 590, 440], 1.7, true);
}
