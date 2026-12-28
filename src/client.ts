import type { KlipyClientOptions, Requester, RequestOptions } from './http'
import type {
  CategoriesData,
  ClipPage,
  ClipPaginatedPage,
  ClipSearchParams,
  ClipTrendingParams,
  EmojiGeneratedStatusResponse,
  EmojiGenerateParams,
  EmojiGenerateResponse,
  EmojiSearchParams,
  EmojiTrendingParams,
  GifFormat,
  GifSearchParams,
  GifTrendingParams,
  MediaCategoriesParams,
  MediaHideFromRecentsParams,
  MediaItemsParams,
  MediaPage,
  MediaPaginatedPage,
  MediaRecentParams,
  MediaReportParams,
  MediaSearchParams,
  MediaShareTriggerParams,
  MediaTrendingParams,
  StaticMemeSearchParams,
  StaticMemeTrendingParams,
  StickerFormat,
  StickerSearchParams,
  StickerTrendingParams,
  SuggestionParams,
} from './types'
import { createRequester } from './http'

interface BaseResourceClient<TPage, TItem> {
  categories: (params?: MediaCategoriesParams, options?: RequestOptions) => Promise<CategoriesData>
  recent: (params: MediaRecentParams, options?: RequestOptions) => Promise<TPage>
  items: (params: MediaItemsParams, options?: RequestOptions) => Promise<TItem>
  hideFromRecents: (params: MediaHideFromRecentsParams, options?: RequestOptions) => Promise<unknown[]>
  shareTrigger: (params: MediaShareTriggerParams, options?: RequestOptions) => Promise<unknown[]>
  report: (params: MediaReportParams, options?: RequestOptions) => Promise<unknown[]>
}

export interface GifClient extends BaseResourceClient<MediaPaginatedPage<'gif'>, MediaPage<'gif'>> {
  search: <F extends GifFormat = GifFormat>(
    params: GifSearchParams<F>,
    options?: RequestOptions,
  ) => Promise<MediaPaginatedPage<'gif', F>>
  trending: <F extends GifFormat = GifFormat>(
    params?: GifTrendingParams<F>,
    options?: RequestOptions,
  ) => Promise<MediaPaginatedPage<'gif', F>>
}

export interface StickerClient extends BaseResourceClient<MediaPaginatedPage<'sticker'>, MediaPage<'sticker'>> {
  search: <F extends StickerFormat = StickerFormat>(
    params: StickerSearchParams<F>,
    options?: RequestOptions,
  ) => Promise<MediaPaginatedPage<'sticker', F>>
  trending: <F extends StickerFormat = StickerFormat>(
    params?: StickerTrendingParams<F>,
    options?: RequestOptions,
  ) => Promise<MediaPaginatedPage<'sticker', F>>
}

export interface MemeClient extends BaseResourceClient<MediaPaginatedPage<'static_meme'>, MediaPage<'static_meme'>> {
  search: (params: StaticMemeSearchParams, options?: RequestOptions) => Promise<MediaPaginatedPage<'static_meme'>>
  trending: (params?: StaticMemeTrendingParams, options?: RequestOptions) => Promise<MediaPaginatedPage<'static_meme'>>
}

export interface ClipClient extends BaseResourceClient<ClipPaginatedPage, ClipPage> {
  search: (params: ClipSearchParams, options?: RequestOptions) => Promise<ClipPaginatedPage>
  trending: (params?: ClipTrendingParams, options?: RequestOptions) => Promise<ClipPaginatedPage>
}

export interface EmojiClient extends BaseResourceClient<MediaPaginatedPage<'emoji'>, MediaPage<'emoji'>> {
  search: (params: EmojiSearchParams, options?: RequestOptions) => Promise<MediaPaginatedPage<'emoji'>>
  trending: (params?: EmojiTrendingParams, options?: RequestOptions) => Promise<MediaPaginatedPage<'emoji'>>
  generate: (params: EmojiGenerateParams, options?: RequestOptions) => Promise<EmojiGenerateResponse>
  generated: (id: string, options?: RequestOptions) => Promise<EmojiGeneratedStatusResponse>
}

function createResource<TPage, TItem>(
  req: Requester,
  resource: string,
): BaseResourceClient<TPage, TItem> & {
  search: (params: MediaSearchParams, options?: RequestOptions) => Promise<TPage>
  trending: (params?: MediaTrendingParams, options?: RequestOptions) => Promise<TPage>
} {
  const prefix = `/${resource}`
  return {
    search: (params, options) => req('GET', `${prefix}/search`, { query: params, signal: options?.signal }),
    trending: (params, options) => req('GET', `${prefix}/trending`, { query: params, signal: options?.signal }),
    categories: (params, options) => req('GET', `${prefix}/categories`, { query: params, signal: options?.signal }),
    recent: ({ customerId, ...query }, options) =>
      req('GET', `${prefix}/recent/${encodeURIComponent(customerId)}`, { query, signal: options?.signal }),
    items: (params, options) => req('GET', `${prefix}/items`, { query: params, signal: options?.signal }),
    hideFromRecents: ({ customerId, slug }, options) =>
      req('DELETE', `${prefix}/recent/${encodeURIComponent(customerId)}`, {
        query: { slug },
        signal: options?.signal,
      }),
    shareTrigger: ({ slug, ...body }, options) =>
      req('POST', `${prefix}/share/${encodeURIComponent(slug)}`, { body, signal: options?.signal }),
    report: ({ slug, ...body }, options) =>
      req('POST', `${prefix}/report/${encodeURIComponent(slug)}`, { body, signal: options?.signal }),
  }
}

export class KlipyClient {
  readonly gifs: GifClient
  readonly stickers: StickerClient
  /** Static Memes client (`/static-memes/*`). */
  readonly memes: MemeClient
  readonly emojis: EmojiClient
  readonly clips: ClipClient
  private readonly req: Requester

  constructor(options: KlipyClientOptions) {
    if (!options?.apiKey) {
      throw new Error('KlipyClient requires an apiKey')
    }

    const req = createRequester(options)
    this.req = req

    this.gifs = createResource(req, 'gifs') as GifClient
    this.stickers = createResource(req, 'stickers') as StickerClient
    this.memes = createResource(req, 'static-memes')
    this.clips = createResource(req, 'clips')
    this.emojis = {
      ...createResource<MediaPaginatedPage<'emoji'>, MediaPage<'emoji'>>(req, 'emojis'),
      generate: (body, options) => req('POST', '/emojis/generate', { body, signal: options?.signal }),
      generated: (id, options) => req('GET', `/emojis/generated/${encodeURIComponent(id)}`, { signal: options?.signal }),
    }
  }

  searchSuggestions(params: SuggestionParams, options?: RequestOptions): Promise<string[]> {
    return this.req('GET', `/search-suggestions/${encodeURIComponent(params.q)}`, {
      query: { limit: params.limit },
      signal: options?.signal,
    })
  }

  autocomplete(params: SuggestionParams, options?: RequestOptions): Promise<string[]> {
    return this.req('GET', `/autocomplete/${encodeURIComponent(params.q)}`, {
      query: { limit: params.limit },
      signal: options?.signal,
    })
  }
}
