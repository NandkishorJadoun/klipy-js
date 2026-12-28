import type { HttpClientOptions } from './http-client'
import type { GifClient, MemeClient, StickerClient } from './types/clients'
import type { RequestOptions, SuggestionParams } from './types/params'
import { ClipClient } from './clip-client'
import { EmojiClient } from './emoji-client'
import { HttpClient } from './http-client'
import { MediaClient } from './media-client'

export interface KlipyClientOptions extends HttpClientOptions {}

export class KlipyClient {
  readonly gifs: GifClient
  readonly stickers: StickerClient
  /**
   * Static Memes client (`GET/POST/DELETE /static-memes/*`).
   * Note: KLIPY moved this endpoint from `/memes/*` to `/static-memes/*`.
   */
  readonly memes: MemeClient
  readonly emojis: EmojiClient
  readonly clips: ClipClient
  private readonly http: HttpClient

  constructor(options: KlipyClientOptions) {
    if (!options?.apiKey) {
      throw new Error('KlipyClient requires an apiKey')
    }

    this.http = new HttpClient(options)

    this.gifs = new MediaClient(this.http, 'gifs')
    this.stickers = new MediaClient(this.http, 'stickers')
    this.memes = new MediaClient(this.http, 'static-memes')
    this.emojis = new EmojiClient(this.http)
    this.clips = new ClipClient(this.http)
  }

  searchSuggestions(params: SuggestionParams, options?: RequestOptions): Promise<string[]> {
    return this.http.get<string[]>(
      `/search-suggestions/${encodeURIComponent(params.q)}`,
      { limit: params.limit },
      options,
    )
  }

  autocomplete(params: SuggestionParams, options?: RequestOptions): Promise<string[]> {
    return this.http.get<string[]>(
      `/autocomplete/${encodeURIComponent(params.q)}`,
      { limit: params.limit },
      options,
    )
  }
}
