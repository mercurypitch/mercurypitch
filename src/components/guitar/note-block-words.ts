// ============================================================
// Where a note's block writes its fret and its name
// ============================================================
//
// The Practice view's blocks are as long as their notes, and on a phone one
// beat is about 30 px. The fret stands at the block's left end and the name in
// its middle for as long as the two keep clear of one another. In a shorter
// block the name goes under the fret, and in a lane too low for two lines the
// fret stands alone: it is what the hand needs.

/** One of the two, in the system's monospace, whose letters are all as wide. */
interface Style {
  readonly px: number
  readonly shadow: string
  readonly blur: number
}

const FRET: Style = { px: 10, shadow: 'rgba(0,0,0,0.8)', blur: 2 }
const NAME: Style = { px: 11, shadow: 'rgba(0,0,0,0.7)', blur: 3 }

/** A bold letter's width over its size. */
const LETTER = 0.61
/** From the block's left end to a fret that stands there. */
const EDGE = 6
/** The least between the fret and the name, and between a name and the end. */
const CLEAR = 3
/** The lowest block with room for two lines. */
const TWO_LINES = 26
/** The shortest block that still writes a fret. */
const FRET_FITS = 18

export interface NoteBlock {
  /** Its left end and its middle, as it is drawn now. */
  readonly x: number
  readonly midY: number
  readonly height: number
  /** As long as the note, and what is left of that: a note that was hit is
   *  eaten from its left end. */
  readonly noteW: number
  readonly drawW: number
  readonly fret: string
  /** Null while the names are switched off. */
  readonly name: string | null
}

/** A word's place in its block: from the left end, and from the middle. */
interface Place {
  readonly x: number
  readonly y: number
  readonly align: 'left' | 'center'
}

const widthOf = (text: string, { px }: Style): number =>
  text.length * px * LETTER

/**
 * Where the two words stand. Which way they stand goes by the note's own
 * length, so that they keep it while a hit eats the block; what is left of the
 * block says whether the name still fits.
 */
export function noteWordPlaces(block: NoteBlock): {
  fret: Place | null
  name: Place | null
} {
  const { noteW, drawW, height } = block
  const nameW = block.name === null ? 0 : widthOf(block.name, NAME)
  const besideFits = (width: number): boolean =>
    width / 2 - nameW / 2 >= EDGE + widthOf(block.fret, FRET) + CLEAR
  const aloneFits = (width: number): boolean => width >= nameW + 2 * CLEAR
  const fretFits = drawW > FRET_FITS

  if (
    block.name !== null &&
    !besideFits(noteW) &&
    aloneFits(noteW) &&
    height >= TWO_LINES
  ) {
    const up = Math.min(8, height * 0.24)
    return {
      fret: fretFits ? { x: drawW / 2, y: -up, align: 'center' } : null,
      name: aloneFits(drawW) ? { x: drawW / 2, y: up, align: 'center' } : null,
    }
  }
  return {
    fret: fretFits ? { x: EDGE, y: 0, align: 'left' } : null,
    name:
      block.name !== null && besideFits(drawW)
        ? { x: drawW / 2, y: 0, align: 'center' }
        : null,
  }
}

/** Writes the two on the block. */
export function drawNoteWords(
  ctx: CanvasRenderingContext2D,
  block: NoteBlock,
): void {
  const write = (text: string | null, place: Place | null, style: Style) => {
    if (text === null || place === null) return
    ctx.fillStyle = '#fff'
    ctx.font = `bold ${style.px}px monospace`
    ctx.textAlign = place.align
    ctx.textBaseline = 'middle'
    ctx.shadowColor = style.shadow
    ctx.shadowBlur = style.blur
    ctx.fillText(text, block.x + place.x, block.midY + place.y)
    ctx.shadowBlur = 0
  }
  const places = noteWordPlaces(block)
  write(block.name, places.name, NAME)
  write(block.fret, places.fret, FRET)
}
