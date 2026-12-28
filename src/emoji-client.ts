import type { HttpClient } from './http-client'
import type {
  EmojiGeneratedStatusResponse,
  EmojiGenerateResponse,
  EmojiPage,
  EmojiPaginatedPage,
} from './types'
import type {
  EmojiGenerateParams,
  EmojiSearchParams,
  EmojiTrendingParams,
  RequestOptions,
} from './types/params'
import { MediaClient } from './media-client'

export class EmojiClient extends MediaClient<
  EmojiPaginatedPage,
  EmojiPage,
  EmojiTrendingParams,
  EmojiSearchParams
> {
  constructor(api: HttpClient) {
    super(api, 'emojis')
  }

  /**
   * Starts an asynchronous AI Emoji generation job.
   *
   * `POST /emojis/generate`
   */
  generate(params: EmojiGenerateParams, options?: RequestOptions): Promise<EmojiGenerateResponse> {
    return this.api.post<EmojiGenerateResponse>(
      '/emojis/generate',
      {
        prompt: params.prompt,
        callback_url: params.callbackUrl,
      },
      options,
    )
  }

  /**
   * Retrieves the status and result of an AI Emoji generation job by ID.
   *
   * `GET /emojis/generated/{id}` (live-verified to return the standard `{ result, data }` envelope).
   */
  generated(id: string, options?: RequestOptions): Promise<EmojiGeneratedStatusResponse> {
    return this.api.get<EmojiGeneratedStatusResponse>(
      `/emojis/generated/${encodeURIComponent(id)}`,
      undefined,
      options,
    )
  }
}
