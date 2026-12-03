// AudioWorklet: converts the (already noise-suppressed, high-pass filtered) mic signal
// into 24 kHz mono PCM16 frames of 40 ms, plus the frame's RMS level for the voice detector.
class PcmFrames extends AudioWorkletProcessor {
  constructor() {
    super();
    this.ratio = sampleRate / 24000;
    this.frame = new Int16Array(960); // 40 ms at 24 kHz
    this.fill = 0;
    this.pos = 0; // fractional read position, relative to the current block
    this.prev = 0;
    this.sumSq = 0;
    this.count = 0;
  }
  process(inputs) {
    const ch = inputs[0] && inputs[0][0];
    if (!ch) return true;
    for (let i = 0; i < ch.length; i++) { this.sumSq += ch[i] * ch[i]; this.count++; }
    // Linear-interpolation resample to 24 kHz. Position -1 refers to the last sample of the previous block.
    let pos = this.pos;
    while (pos < ch.length - 1) {
      const i0 = Math.floor(pos);
      const frac = pos - i0;
      const s0 = i0 < 0 ? this.prev : ch[i0];
      const s1 = ch[i0 + 1];
      const v = Math.max(-1, Math.min(1, s0 + (s1 - s0) * frac));
      this.frame[this.fill++] = v < 0 ? v * 0x8000 : v * 0x7fff;
      if (this.fill === this.frame.length) {
        const rms = Math.sqrt(this.sumSq / Math.max(1, this.count));
        this.port.postMessage({ pcm: this.frame, rms }, [this.frame.buffer]);
        this.frame = new Int16Array(960);
        this.fill = 0; this.sumSq = 0; this.count = 0;
      }
      pos += this.ratio;
    }
    this.pos = pos - ch.length;
    this.prev = ch[ch.length - 1];
    return true;
  }
}
registerProcessor('pcm-frames', PcmFrames);
