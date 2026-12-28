export type MediaContentType = 'gif' | 'sticker' | 'static_meme' | 'emoji'

export interface Meta {
  item_min_width: number
  ad_max_resize_percent: number
}

export interface Pagination {
  current_page: number
  per_page: number
  has_next: boolean
}

export interface Rendition {
  url: string
  width: number
  height: number
  size: number
}

export interface MediaFormats {
  gif: Rendition
  webp: Rendition
  jpg: Rendition
  png: Rendition
  mp4: Rendition
  webm: Rendition
}

export type GifFormats = Pick<MediaFormats, 'gif' | 'webp' | 'jpg' | 'mp4' | 'webm'>
export type StickerFormats = Pick<MediaFormats, 'gif' | 'webp' | 'webm' | 'png'>
export type MemeFormats = Pick<MediaFormats, 'webp' | 'png'>
export type EmojiFormats = Pick<MediaFormats, 'webp' | 'png'>

export interface FormatVariantMap {
  gif: GifFormats
  sticker: StickerFormats
  static_meme: MemeFormats
  emoji: EmojiFormats
}

export interface MediaFile<TFormat> {
  hd: TFormat
  md: TFormat
  sm: TFormat
  xs: TFormat
}

export interface MediaItem<T extends MediaContentType> {
  id: number
  slug: string
  title: string
  file: MediaFile<FormatVariantMap[T]>
  tags: string[]
  type: T
  blur_preview: string
}

/**
 * Advertisement item returned alongside media items when ads are enabled
 * for your API key in the KLIPY Partner Dashboard.
 *
 * `content` holds an HTML string (or an iframe URL when `adIframe` is `1` / `true`)
 * to render in a mobile WebView.
 */
export interface AdItem {
  type: 'ad'
  content: string
  [key: string]: unknown
}

export type MediaOrAdItem<T extends MediaContentType> = MediaItem<T> | AdItem

/**
 * Type guard to narrow a response item to an {@link AdItem}.
 */
export function isAd(item: unknown): item is AdItem {
  return (
    typeof item === 'object'
    && item !== null
    && 'type' in item
    && item.type === 'ad'
  )
}

/**
 * Non-paginated items response for GIFs, Stickers, and Static Memes.
 * Live-verified to include `meta` across all resources (even though
 * non-emoji docs omit it).
 */
export interface MediaPage<T extends MediaContentType> {
  data: MediaItem<T>[]
  meta: Meta
}

/**
 * Paginated response for GIFs, Stickers, and Static Memes (search, trending, recent).
 * Items may include {@link AdItem} entries when ads are enabled.
 * Live-verified to include `meta` across all resources (even though
 * non-emoji docs omit it).
 */
export interface MediaPaginatedPage<T extends MediaContentType> extends Pagination {
  data: MediaOrAdItem<T>[]
  meta: Meta
}

/**
 * Non-paginated items response for AI Emojis.
 */
export interface EmojiPage {
  data: MediaItem<'emoji'>[]
  meta: Meta
}

/**
 * Paginated response for AI Emojis (search, trending, recent).
 * Items may include {@link AdItem} entries when ads are enabled.
 */
export interface EmojiPaginatedPage extends Pagination {
  data: MediaOrAdItem<'emoji'>[]
  meta: Meta
}

export type EmojiGenerationStatus = 'processing' | 'success' | 'failed'

export interface EmojiGenerationResult {
  base64_encoded: string
  mime_type: string
}

export interface EmojiGenerateResponse {
  id: string
}

/**
 * Status response returned inside `data` by `GET /emojis/generated/{id}`.
 */
export interface EmojiGeneratedStatusResponse {
  id: string
  status: EmojiGenerationStatus
  result: EmojiGenerationResult | null
  message?: string
}

export interface CategoriesData {
  locale: string
  categories: Category[]
}

export interface Category {
  category: string
  query: string
  preview_url: string
}

export interface KlipyResponse<T> {
  result: boolean
  data: T
}

export interface KlipyApiErrorResponse {
  errors: unknown
}
