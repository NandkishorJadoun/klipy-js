export type ContentFilter = 'off' | 'low' | 'medium' | 'high'
export type FormatFilter = 'gif' | 'webp' | 'jpg' | 'mp4' | 'webm'
export type FormatFilterParam = FormatFilter | readonly FormatFilter[]

/**
 * Connection types for the `ad-connection-type` query parameter:
 * - `0`: unknown
 * - `1`: ethernet
 * - `2`: WI-FI
 * - `3`: cellular (unknown)
 * - `4`: cellular (2G)
 * - `5`: cellular (3G)
 * - `6`: cellular (4G)
 * - `7`: cellular (5G)
 */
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

export interface RequestOptions {
  /**
   * AbortSignal to cancel the request. Combined with any client-level `timeout`.
   */
  signal?: AbortSignal
}

/**
 * Advertising query parameters for Trending, Search, and Recent endpoints.
 *
 * Ads require:
 * - Enabling ads for your API key in the KLIPY Partner Dashboard.
 * - Sending a mobile browser-like `User-Agent` header (see `headers` option on `KlipyClient`).
 * - Including `customerId` plus the four dimension parameters (`adMinWidth`, `adMaxWidth`, `adMinHeight`, `adMaxHeight`).
 */
export interface AdParams {
  /** Minimum ad width in px (recommended: `50`). */
  adMinWidth?: number
  /** Maximum ad width in px (recommended: device width). */
  adMaxWidth?: number
  /** Minimum ad height in px (recommended: `50`). */
  adMinHeight?: number
  /** Maximum ad height in px (recommended: `250`). */
  adMaxHeight?: number
  /** Operating system name (e.g. `"iOS"`, `"Android"`). */
  adOs?: string
  /** Operating system version (e.g. `"17.0"`). */
  adOsv?: string
  /** Hardware version string. */
  adHwv?: string
  /** Device manufacturer (e.g. `"Apple"`). */
  adMake?: string
  /** Device model (e.g. `"iPhone"`). */
  adModel?: string
  /** Device screen height in px. */
  adDeviceH?: number
  /** Device screen width in px. */
  adDeviceW?: number
  /** Screen pixels per linear inch (e.g. `326`). */
  adPpi?: number
  /** Ratio of physical pixels to device-independent pixels (e.g. `2.0`). */
  adPxratio?: number
  /** Language code using ISO-639-1 alpha-2 (e.g. `"EN"`). */
  adLanguage?: string
  /** Carrier or ISP name (e.g. `"VERIZON"`). */
  adCarrier?: string
  /** Mobile carrier as concatenated MCC-MNC code (e.g. `"310-005"`). */
  adMccmnc?: string
  /** Connection type code (`0`..`7`). */
  adConnectionType?: AdConnectionType
  /**
   * When `1` / `true`, returns an iframe URL instead of raw HTML in `ad.content`.
   * Default: `0` / `false`.
   */
  adIframe?: boolean | 0 | 1 | '0' | '1'
}

export interface MediaPaginationParams {
  /** Requested page number (min `1`, default `1`). */
  page?: number
  /**
   * Number of items per page.
   * - Search: `8`-`50` (default `24`)
   * - Trending: `1`-`50` (default `24`)
   * - Recent: `1`-`32` (default `10`)
   */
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
  /** Unique, consistent identifier for the end user. */
  customerId?: string
  /** Locale in `xx_YY` format (ISO 639-1 language + ISO 3166-1 country). */
  locale?: string
  /** Content safety filter level. */
  contentFilter?: ContentFilter
}

export interface MediaSearchParams extends MediaTrendingParams {
  /** Search keyword. */
  q: string
}

export interface GifTrendingParams extends MediaTrendingParams, AspectRatioFilterParams, DurationFilterParams {
  /** Desired format(s); comma-separated string when serialized. */
  formatFilter?: FormatFilterParam
}

export interface GifSearchParams extends GifTrendingParams {
  /** Search keyword. */
  q: string
}

export interface StickerTrendingParams extends MediaTrendingParams, AspectRatioFilterParams, DurationFilterParams {
  /** Desired format(s); comma-separated string when serialized. */
  formatFilter?: FormatFilterParam
}

export interface StickerSearchParams extends StickerTrendingParams {
  /** Search keyword. */
  q: string
}

export interface ClipTrendingParams extends MediaTrendingParams, AspectRatioFilterParams, DurationFilterParams {}

export interface ClipSearchParams extends ClipTrendingParams {
  /** Search keyword. */
  q: string
}

export interface StaticMemeTrendingParams extends MediaTrendingParams, AspectRatioFilterParams {}

export interface StaticMemeSearchParams extends StaticMemeTrendingParams {
  /** Search keyword. */
  q: string
}

export interface EmojiTrendingParams extends MediaTrendingParams {}

export interface EmojiSearchParams extends EmojiTrendingParams {
  /** Search keyword. */
  q: string
}

export interface EmojiGenerateParams {
  /** Prompt describing the emoji to generate (required, max 300 characters). */
  prompt: string
  /** Optional webhook URL to receive the generated response when complete. */
  callbackUrl?: string
}

export interface MediaRecentParams extends MediaPaginationParams, AdParams {
  /** Unique, consistent identifier for the end user. */
  customerId: string
}

export interface MediaCategoriesParams {
  /** Locale in `xx_YY` format. */
  locale?: string
}

export interface MediaItemsParams {
  /** Comma-separated item slugs. */
  slugs: string
}

export interface MediaHideFromRecentsParams {
  /** Slug of the item to remove from recents. */
  slug: string
  /** Unique, consistent identifier for the end user. */
  customerId: string
}

export interface MediaShareTriggerParams {
  /** Slug of the shared item. */
  slug: string
  /** Optional search query that led to the share. */
  q?: string
  /** Optional unique user identifier. */
  customerId?: string
}

export interface MediaReportParams {
  /** Slug of the item to report. */
  slug: string
  /** Reason for reporting the content. */
  reason: MediaReportReasons
  /** Optional unique user identifier. */
  customerId?: string
}

export interface SuggestionParams {
  /** Prefix or search query. */
  q: string
  /** Maximum number of suggestions to return (`1`-`50`, default `10`). */
  limit?: number
}
