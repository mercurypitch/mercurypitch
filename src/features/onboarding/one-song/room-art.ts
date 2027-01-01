// ============================================================
// One song: the picture of each room
// ============================================================
//
// The rooms wear their own pictures, the files they have anyway, so a visitor
// who walks on into one has its picture already. Only the upright singing
// booth is cut for this part (from public/jam/room-singer-4k.webp): nothing
// upright of it existed. Merc is his two onboarding pictures without the
// empty space around him, so he stands on the stage where he is drawn.

import boothTall from './art/booth-tall.webp'
import mercCelebrate from './art/merc-celebrate.webp'
import mercListen from './art/merc-listen.webp'
import type { RoomId } from './rooms'

const ART: Readonly<Record<RoomId, { tall: string; wide: string }>> = {
  sing: { tall: boothTall, wide: '/jam/room-singer.webp' },
  karaoke: {
    tall: '/karaoke-night-stage.webp',
    wide: '/karaoke-night-stage.webp',
  },
  piano: {
    tall: '/piano-night/afterglow-studio-portrait.webp',
    wide: '/piano-night/afterglow-studio-landscape.webp',
  },
  guitar: {
    tall: '/guitar-night/midnight-canyon-portrait.webp',
    wide: '/guitar-night/midnight-canyon-landscape.webp',
  },
  drums: {
    tall: '/drum-night/pocket-console-portrait.webp',
    wide: '/drum-night/pocket-console-landscape.webp',
  },
  party: {
    tall: '/jam/velvet-lounge-portrait.webp',
    wide: '/jam/velvet-lounge-landscape.webp',
  },
  // The stage again, darker: that is where a song of one's own goes.
  yours: {
    tall: '/karaoke-night-stage.webp',
    wide: '/karaoke-night-stage.webp',
  },
}

export const roomPicture = (room: RoomId, tall: boolean): string =>
  tall ? ART[room].tall : ART[room].wide

export const MERC_PICTURES = { listen: mercListen, celebrate: mercCelebrate }
