export const MAX_AUDIO = 480044;
export const SAMPLE_RATE = 16000;

// Validate the complete PCM file, including the actual number of samples.
export function parseAudio(encoded) {
  if (typeof encoded !== "string" || encoded.length > Math.ceil(MAX_AUDIO / 3) * 4 ||
      encoded.length % 4 || !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) return null;
  let raw;
  try { raw = atob(encoded); } catch { return null; }
  if (raw.length <= 44 || raw.length > MAX_AUDIO || raw.length % 2) return null;
  const bytes = Uint8Array.from(raw.slice(0,44), char => char.charCodeAt(0));
  const view = new DataView(bytes.buffer);
  if (raw.slice(0, 4) !== "RIFF" || view.getUint32(4, true) !== raw.length - 8 ||
      raw.slice(8, 16) !== "WAVEfmt " || view.getUint32(16, true) !== 16 ||
      view.getUint16(20, true) !== 1 || view.getUint16(22, true) !== 1 ||
      view.getUint32(24, true) !== SAMPLE_RATE || view.getUint32(28, true) !== SAMPLE_RATE * 2 ||
      view.getUint16(32, true) !== 2 || view.getUint16(34, true) !== 16 ||
      raw.slice(36, 40) !== "data" || view.getUint32(40, true) !== raw.length - 44) return null;
  return true;
}

// Serialized into the public page. Web Audio decodes and resamples locally.
export async function prepareAudio(file, recorded) {
  const rate = 16000;
  if (!file.size || file.size > 2000000) throw Error("Choose an audio file under 2 MB.");
  const context = new OfflineAudioContext(1, 1, rate);
  const decoded = await context.decodeAudioData(await file.arrayBuffer());
  if (!decoded.length || (!recorded && decoded.length > rate * 15)) {
    throw Error("Choose an audio clip no longer than 15 seconds.");
  }
  const length = Math.min(decoded.length, rate * 15);
  const wave = new DataView(new ArrayBuffer(44 + 2 * length));
  wave.setUint32(0, 0x52494646);
  wave.setUint32(4, wave.byteLength - 8, true);
  wave.setUint32(8, 0x57415645);
  wave.setUint32(12, 0x666d7420);
  wave.setUint32(16, 16, true);
  wave.setUint16(20, 1, true);
  wave.setUint16(22, 1, true);
  wave.setUint32(24, rate, true);
  wave.setUint32(28, rate * 2, true);
  wave.setUint16(32, 2, true);
  wave.setUint16(34, 16, true);
  wave.setUint32(36, 0x64617461);
  wave.setUint32(40, 2 * length, true);
  const channels = Array.from({length: decoded.numberOfChannels}, (_, i) => decoded.getChannelData(i));
  for (let i = 0; i < length; i++) {
    let sample = 0;
    for (const channel of channels) sample += channel[i];
    sample = Math.max(-1, Math.min(1, sample / channels.length));
    wave.setInt16(44 + 2 * i, Math.round(sample * 32767), true);
  }
  return new Blob([wave.buffer], {type: "audio/wav"});
}
