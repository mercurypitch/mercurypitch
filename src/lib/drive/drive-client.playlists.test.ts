import { describe, expect, it, vi } from 'vitest'
import { createDriveClient, PLAYLIST_FILE_SUFFIX } from './drive-client'

describe('drive-client playlist methods', () => {
  it('lists .mpplay files with appProperties across pages', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            files: [
              {
                id: 'f1',
                name: `Friday${PLAYLIST_FILE_SUFFIX}`,
                size: '420',
                modifiedTime: '2026-12-30T10:00:00Z',
                appProperties: {
                  mpKind: 'playlist',
                  playlistId: 'pl-1',
                  updatedAt: '2026-12-30T10:00:00Z',
                  songCount: '14',
                },
              },
              {
                id: 'f-ignore',
                name: 'bad.mpplay',
                appProperties: { mpKind: 'song', fileHash: 'abc' },
              },
            ],
            nextPageToken: 'p2',
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            files: [
              {
                id: 'f2',
                name: 'Cro Hits.mpplay',
                size: '300',
                modifiedTime: '2026-12-29T10:00:00Z',
                appProperties: {
                  mpKind: 'playlist',
                  playlistId: 'pl-2',
                  updatedAt: '2026-12-29T10:00:00Z',
                  songCount: '8',
                },
              },
            ],
          }),
          { status: 200 },
        ),
      )

    const drive = createDriveClient({
      getToken: async () => 'tok-1',
      fetchImpl: fetchMock,
    })

    const lists = await drive.listPlaylists('folder-1')
    expect(lists).toHaveLength(2)
    expect(lists[0]).toEqual({
      fileId: 'f1',
      name: 'Friday.mpplay',
      bytes: 420,
      modifiedTime: '2026-12-30T10:00:00Z',
      properties: {
        playlistId: 'pl-1',
        updatedAt: '2026-12-30T10:00:00Z',
        songCount: 14,
      },
    })
    expect(lists[1].properties.playlistId).toBe('pl-2')
  })

  it('uploads and downloads playlist manifest text', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(null, {
          status: 200,
          headers: { Location: 'https://upload.test/session-1' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ id: 'pl-file-9' }), { status: 200 }),
      )
      .mockResolvedValueOnce(
        new Response('{"format":"mpplay","version":1}', { status: 200 }),
      )

    const drive = createDriveClient({
      getToken: async () => 'tok-1',
      fetchImpl: fetchMock,
    })

    const id = await drive.uploadPlaylist('folder-1', '{"format":"mpplay"}', {
      name: 'Friday Night',
      properties: {
        playlistId: 'pl-1',
        updatedAt: '2026-12-30T10:00:00Z',
        songCount: 5,
      },
    })
    expect(id).toBe('pl-file-9')
    expect(fetchMock.mock.calls[0][1]?.method).toBe('POST')
    expect(fetchMock.mock.calls[1][0]).toBe('https://upload.test/session-1')

    const text = await drive.downloadText('pl-file-9')
    expect(text).toBe('{"format":"mpplay","version":1}')
  })
})
