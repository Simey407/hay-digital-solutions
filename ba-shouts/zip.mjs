const crcTable = Uint32Array.from({length: 256}, (_, byte) => {
  for (let bit = 0; bit < 8; bit++) byte = (byte >>> 1) ^ (byte & 1 ? 0xedb88320 : 0);
  return byte;
});

function record(size, fields, name = new Uint8Array()) {
  const bytes = new Uint8Array(size + name.length);
  const view = new DataView(bytes.buffer);
  for (const [offset, value, width] of fields) {
    if (width === 4) view.setUint32(offset, value, true);
    else view.setUint16(offset, value, true);
  }
  bytes.set(name, size);
  return bytes;
}

export async function* approvedZip(db, items) {
  let offset = 0;
  let directoryLength = 0;
  const directory = [];
  const encoder = new TextEncoder();
  for (let i = 0; i < items.length; i += 8) {
    const ids = items.slice(i, i + 8).map(item => item.id);
    const {results} = await db.prepare(
      "SELECT id,team,audio,ext FROM shouts WHERE state='approved' AND id IN (" +
      ids.map(() => "?").join(",") + ") ORDER BY created,id"
    ).bind(...ids).all();
    for (const item of results) {
      const name = encoder.encode(item.team + "-" + item.id + "." + item.ext);
      const audio = Uint8Array.from(atob(item.audio), char => char.charCodeAt(0));
      let crc = 0xffffffff;
      for (const byte of audio) crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 255];
      crc ^= 0xffffffff;
      const local = record(30, [[0,0x04034b50,4],[4,20],[12,33],[14,crc,4],
        [18,audio.length,4],[22,audio.length,4],[26,name.length]], name);
      const central = record(46, [[0,0x02014b50,4],[4,20],[6,20],[14,33],[16,crc,4],
        [20,audio.length,4],[24,audio.length,4],[28,name.length],[42,offset,4]], name);
      directory.push(central);
      directoryLength += central.length;
      offset += local.length + audio.length;
      yield local;
      yield audio;
    }
  }
  yield* directory;
  yield record(22, [[0,0x06054b50,4],[8,directory.length],[10,directory.length],
    [12,directoryLength,4],[16,offset,4]]);
}
