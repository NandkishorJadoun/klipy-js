import type { AdItem, Pagination, Rendition } from '.'

export type ClipRendition = Omit<Rendition, 'url'>

export interface ClipFormats {
  mp4: ClipRendition
  gif: ClipRendition
  webp: ClipRendition
}

export interface ClipFile {
  mp4: string
  gif: string
  webp: string
}

export interface ClipItem {
  url: string
  title: string
  slug: string
  file: ClipFile
  file_meta: ClipFormats
  tags: string[]
  type: 'clip'
  blur_preview: string
}

export type ClipOrAdItem = ClipItem | AdItem

/**
 * Non-paginated items response for Clips.
 * Per current KLIPY docs, `meta` is only documented on emoji endpoints.
 */
export interface ClipPage {
  data: ClipItem[]
}

/**
 * Paginated response for Clips (search, trending, recent).
 * Items may include {@link AdItem} entries when ads are enabled.
 * Per current KLIPY docs, `meta` is only documented on emoji endpoints.
 */
export interface ClipPaginatedPage extends Pagination {
  data: ClipOrAdItem[]
}
