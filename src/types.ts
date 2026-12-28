export type MediaContentType = 'gif' | 'sticker' | 'static_meme' | 'emoji'
export type ContentFilter = 'off' | 'low' | 'medium' | 'high'
export type FormatFilter = 'gif' | 'webp' | 'jpg' | 'png' | 'mp4' | 'webm'
export type AdConnectionType = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7

export type MediaReportReasons
  = | 'nudity'
    | 'violence'
    | 'hate_speech'
    | 'harassment'
    | 'spam'
    | 'misinformation'
    | 'copyright'
    | 'offensive'
    | 'illegal'
    | 'broken'
    | 'low_quality'
    | 'not_relevant'
    | 'impersonation'
    | 'other'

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

export type GifFormat = keyof GifFormats
export type StickerFormat = keyof StickerFormats

export interface MediaFile<TFormat> {
  hd: TFormat
  md: TFormat
  sm: TFormat
  xs: TFormat
}

export interface MediaItem<
  T extends MediaContentType,
  TFormat extends keyof FormatVariantMap[T] = keyof FormatVariantMap[T],
> {
  id: number
  slug: string
  title: string
  file: MediaFile<Pick<FormatVariantMap[T], TFormat>>
  tags: string[]
  type: T
  blur_preview: string
}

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
  id: number
  url: string
  title: string
  slug: string
  file: ClipFile
  file_meta: ClipFormats
  tags: string[]
  type: 'clip'
  blur_preview: string
}

/**
 * Advertisement item returned alongside media items when ads are enabled
 * for your API key in the KLIPY Partner Dashboard.
 *
 * `content` holds an HTML string (or an iframe URL when `adIframe` is `1` / `true`).
 */
export interface AdItem {
  type: 'ad'
  content: string
  [key: string]: unknown
}

export type MediaOrAdItem<
  T extends MediaContentType,
  TFormat extends keyof FormatVariantMap[T] = keyof FormatVariantMap[T],
> = MediaItem<T, TFormat> | AdItem

export type ClipOrAdItem = ClipItem | AdItem

/** Type guard to narrow a response item to an {@link AdItem}. */
export function isAd(item: unknown): item is AdItem {
  return (
    typeof item === 'object'
    && item !== null
    && 'type' in item
    && item.type === 'ad'
  )
}

export interface MediaPage<T extends MediaContentType> {
  data: MediaItem<T>[]
  meta: Meta
}

export interface MediaPaginatedPage<
  T extends MediaContentType,
  TFormat extends keyof FormatVariantMap[T] = keyof FormatVariantMap[T],
> extends Pagination {
  data: MediaOrAdItem<T, TFormat>[]
  meta: Meta
}

export interface ClipPage {
  data: ClipItem[]
  meta: Meta
}

export interface ClipPaginatedPage extends Pagination {
  data: ClipOrAdItem[]
  meta: Meta
}

export interface Category {
  category: string
  query: string
  preview_url: string
}

export interface CategoriesData {
  locale: string
  categories: Category[]
}

export type EmojiGenerationStatus = 'processing' | 'success' | 'failed'

export interface EmojiGenerationResult {
  base64_encoded: string
  mime_type: string
}

export interface EmojiGenerateResponse {
  id: string
}

export interface EmojiGeneratedStatusResponse {
  id: string
  status: EmojiGenerationStatus
  result: EmojiGenerationResult | null
  message?: string
}

export interface AdParams {
  adMinWidth?: number
  adMaxWidth?: number
  adMinHeight?: number
  adMaxHeight?: number
  adOs?: string
  adOsv?: string
  adHwv?: string
  adMake?: string
  adModel?: string
  adDeviceH?: number
  adDeviceW?: number
  adPpi?: number
  adPxratio?: number
  adLanguage?: string
  adCarrier?: string
  adMccmnc?: string
  adConnectionType?: AdConnectionType
  adIframe?: boolean | 0 | 1 | '0' | '1'
}

export interface MediaPaginationParams {
  /** Requested page number (min `1`, default `1`). */
  page?: number
  /** Items per page: Search `8`-`50` (default `24`), Trending `1`-`50` (default `24`), Recent `1`-`32` (default `10`). */
  perPage?: number
}

export interface AspectRatioFilterParams {
  /** Minimum aspect ratio (`width / height`), must be `> 0`. */
  aspectRatioMin?: number
  /** Maximum aspect ratio (`width / height`), must be `> 0`. */
  aspectRatioMax?: number
}

export interface DurationFilterParams {
  /** Minimum media duration in seconds, must be `> 0`. */
  durationMin?: number
  /** Maximum media duration in seconds, must be `> 0`. */
  durationMax?: number
}

export interface MediaTrendingParams extends MediaPaginationParams, AdParams {
  customerId?: string
  locale?: string
  contentFilter?: ContentFilter
}

export interface MediaSearchParams extends MediaTrendingParams {
  q: string
}

export type FormatFilterParam<F extends FormatFilter = FormatFilter> = F | readonly F[]

export interface GifTrendingParams<F extends GifFormat = GifFormat>
  extends MediaTrendingParams, AspectRatioFilterParams, DurationFilterParams {
  formatFilter?: FormatFilterParam<F>
}

export interface GifSearchParams<F extends GifFormat = GifFormat> extends GifTrendingParams<F> {
  q: string
}

export interface StickerTrendingParams<F extends StickerFormat = StickerFormat>
  extends MediaTrendingParams, AspectRatioFilterParams, DurationFilterParams {
  formatFilter?: FormatFilterParam<F>
}

export interface StickerSearchParams<F extends StickerFormat = StickerFormat> extends StickerTrendingParams<F> {
  q: string
}

export interface ClipTrendingParams extends MediaTrendingParams, AspectRatioFilterParams, DurationFilterParams {}

export interface ClipSearchParams extends ClipTrendingParams {
  q: string
}

export interface StaticMemeTrendingParams extends MediaTrendingParams, AspectRatioFilterParams {}

export interface StaticMemeSearchParams extends StaticMemeTrendingParams {
  q: string
}

export interface EmojiTrendingParams extends MediaTrendingParams {}

export interface EmojiSearchParams extends EmojiTrendingParams {
  q: string
}

export interface EmojiGenerateParams {
  /** Prompt describing the emoji to generate (required, max 300 characters). */
  prompt: string
  /** Optional webhook URL to receive the generated result. */
  callbackUrl?: string
}

export interface MediaRecentParams extends MediaPaginationParams, AdParams {
  customerId: string
}

export interface MediaCategoriesParams {
  locale?: string
}

export interface MediaItemsParams {
  slugs: string
}

export interface MediaHideFromRecentsParams {
  slug: string
  customerId: string
}

export interface MediaShareTriggerParams {
  slug: string
  q?: string
  customerId?: string
}

export interface MediaReportParams {
  slug: string
  reason: MediaReportReasons
  customerId?: string
}

export interface SuggestionParams {
  q: string
  /** Maximum number of suggestions (`1`-`50`, default `10`). */
  limit?: number
}
