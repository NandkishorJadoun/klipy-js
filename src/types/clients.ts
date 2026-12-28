import type { ClipClient as _ClipClient } from '../clip-client'
import type { EmojiClient as _EmojiClient } from '../emoji-client'
import type { MediaClient } from '../media-client'
import type { MediaPage, MediaPaginatedPage } from './index'
import type {
  GifSearchParams,
  GifTrendingParams,
  StaticMemeSearchParams,
  StaticMemeTrendingParams,
  StickerSearchParams,
  StickerTrendingParams,
} from './params'

export type GifClient = MediaClient<
  MediaPaginatedPage<'gif'>,
  MediaPage<'gif'>,
  GifTrendingParams,
  GifSearchParams
>

export type StickerClient = MediaClient<
  MediaPaginatedPage<'sticker'>,
  MediaPage<'sticker'>,
  StickerTrendingParams,
  StickerSearchParams
>

export type MemeClient = MediaClient<
  MediaPaginatedPage<'static_meme'>,
  MediaPage<'static_meme'>,
  StaticMemeTrendingParams,
  StaticMemeSearchParams
>

export type EmojiClient = _EmojiClient

export type ClipClient = _ClipClient
