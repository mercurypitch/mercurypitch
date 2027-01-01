// ============================================================
// A made-up model and song for the splitter's browser test
// ============================================================
//
// The real model is 67 MB. The splitter only needs one that takes and gives
// [1, 4, 3072, 256] floats, so this one hands back what it gets.

const text = (value: string): number[] => [...Buffer.from(value)]
const varint = (value: number): number[] =>
  value < 128 ? [value] : [(value & 127) | 128, ...varint(value >> 7)]
/** A protobuf field that holds bytes, and one that holds a number. */
const held = (field: number, bytes: number[]): number[] => [
  ...varint(field * 8 + 2),
  ...varint(bytes.length),
  ...bytes,
]
const number = (field: number, value: number): number[] => [
  ...varint(field * 8),
  ...varint(value),
]

const SHAPE = [1, 4, 3072, 256]
const FLOAT = 1

/** One end of the graph: its name, its type and its shape. */
function end(name: string): number[] {
  const shape = SHAPE.flatMap((size) => held(1, number(1, size)))
  const tensor = [...number(1, FLOAT), ...held(2, shape)]
  return [...held(1, text(name)), ...held(2, held(1, tensor))]
}

/** An ONNX model of one Identity node. */
export function modelThatChangesNothing(): Buffer {
  const node = [
    ...held(1, text('mix')),
    ...held(2, text('voice')),
    ...held(4, text('Identity')),
  ]
  const graph = [
    ...held(1, node),
    ...held(2, text('made-up')),
    ...held(11, end('mix')),
    ...held(12, end('voice')),
  ]
  return Buffer.from([
    ...number(1, 8),
    ...held(7, graph),
    ...held(8, number(2, 13)),
  ])
}

/** A few seconds of two tones, as a 16-bit mono WAV file. */
export function madeUpSong(seconds = 4, rate = 44_100): Buffer {
  const samples = seconds * rate
  const wav = Buffer.alloc(44 + samples * 2)
  wav.write('RIFF', 0)
  wav.writeUInt32LE(36 + samples * 2, 4)
  wav.write('WAVEfmt ', 8)
  wav.writeUInt32LE(16, 16)
  wav.writeUInt16LE(1, 20)
  wav.writeUInt16LE(1, 22)
  wav.writeUInt32LE(rate, 24)
  wav.writeUInt32LE(rate * 2, 28)
  wav.writeUInt16LE(2, 32)
  wav.writeUInt16LE(16, 34)
  wav.write('data', 36)
  wav.writeUInt32LE(samples * 2, 40)
  for (let i = 0; i < samples; i += 1) {
    const tone =
      Math.sin((i * 440 * 2 * Math.PI) / rate) +
      Math.sin((i * 660 * 2 * Math.PI) / rate)
    wav.writeInt16LE(Math.round(tone * 8_000), 44 + i * 2)
  }
  return wav
}
