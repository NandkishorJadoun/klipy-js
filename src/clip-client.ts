import type { HttpClient } from './http-client'
import type { CategoriesData } from './types'
import type { ClipPage, ClipPaginatedPage } from './types/clip'
import type {
  ClipSearchParams,
  ClipTrendingParams,
  MediaCategoriesParams,
  MediaHideFromRecentsParams,
  MediaItemsParams,
  MediaRecentParams,
  MediaReportParams,
  MediaShareTriggerParams,
  RequestOptions,
} from './types/params'
import { buildAdQuery, buildFilterQuery } from './query'

export class ClipClient {
  constructor(private readonly api: HttpClient) { }

  search(params: ClipSearchParams, options?: RequestOptions): Promise<ClipPaginatedPage> {
    return this.api.get<ClipPaginatedPage>(
      '/clips/search',
      {
        q: params.q,
        customer_id: params.customerId,
        page: params.page,
        per_page: params.perPage,
        locale: params.locale,
        content_filter: params.contentFilter,
        ...buildFilterQuery(params),
        ...buildAdQuery(params),
      },
      options,
    )
  }

  trending(params: ClipTrendingParams = {}, options?: RequestOptions): Promise<ClipPaginatedPage> {
    return this.api.get<ClipPaginatedPage>(
      '/clips/trending',
      {
        customer_id: params.customerId,
        page: params.page,
        per_page: params.perPage,
        locale: params.locale,
        content_filter: params.contentFilter,
        ...buildFilterQuery(params),
        ...buildAdQuery(params),
      },
      options,
    )
  }

  categories(params: MediaCategoriesParams = {}, options?: RequestOptions): Promise<CategoriesData> {
    return this.api.get<CategoriesData>(
      '/clips/categories',
      {
        locale: params.locale,
      },
      options,
    )
  }

  recent(params: MediaRecentParams, options?: RequestOptions): Promise<ClipPaginatedPage> {
    return this.api.get<ClipPaginatedPage>(
      `/clips/recent/${encodeURIComponent(params.customerId)}`,
      {
        page: params.page,
        per_page: params.perPage,
        ...buildAdQuery(params),
      },
      options,
    )
  }

  items(params: MediaItemsParams, options?: RequestOptions): Promise<ClipPage> {
    return this.api.get<ClipPage>(
      '/clips/items',
      {
        slugs: params.slugs,
      },
      options,
    )
  }

  /**
   * Removes a clip from the user's recents list.
   * Per KLIPY docs, the response `data` field is an array.
   */
  hideFromRecents(params: MediaHideFromRecentsParams, options?: RequestOptions): Promise<unknown[]> {
    return this.api.delete<unknown[]>(
      `/clips/recent/${encodeURIComponent(params.customerId)}`,
      {
        slug: params.slug,
      },
      options,
    )
  }

  shareTrigger(params: MediaShareTriggerParams, options?: RequestOptions): Promise<void> {
    return this.api.post<void>(
      `/clips/share/${encodeURIComponent(params.slug)}`,
      {
        customer_id: params.customerId,
        q: params.q,
      },
      options,
    )
  }

  report(params: MediaReportParams, options?: RequestOptions): Promise<void> {
    return this.api.post<void>(
      `/clips/report/${encodeURIComponent(params.slug)}`,
      {
        customer_id: params.customerId,
        reason: params.reason,
      },
      options,
    )
  }
}
