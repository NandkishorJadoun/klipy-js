import type { HttpClient } from './http-client'
import type { CategoriesData } from './types'
import type {
  AspectRatioFilterParams,
  DurationFilterParams,
  FormatFilterParam,
  MediaCategoriesParams,
  MediaHideFromRecentsParams,
  MediaItemsParams,
  MediaRecentParams,
  MediaReportParams,
  MediaSearchParams,
  MediaShareTriggerParams,
  MediaTrendingParams,
  RequestOptions,
} from './types/params'
import { buildAdQuery, buildFilterQuery } from './query'

type FilterableParams = Partial<AspectRatioFilterParams & DurationFilterParams> & {
  formatFilter?: FormatFilterParam
}

export class MediaClient<
  TPage,
  TItem,
  TTrendingParams extends MediaTrendingParams = MediaTrendingParams,
  TSearchParams extends MediaSearchParams = MediaSearchParams,
> {
  constructor(
    protected readonly api: HttpClient,
    protected readonly resource: string,
  ) { }

  search(params: TSearchParams, options?: RequestOptions): Promise<TPage> {
    return this.api.get<TPage>(
      `/${this.resource}/search`,
      {
        q: params.q,
        customer_id: params.customerId,
        page: params.page,
        per_page: params.perPage,
        locale: params.locale,
        content_filter: params.contentFilter,
        ...buildFilterQuery(params as FilterableParams),
        ...buildAdQuery(params),
      },
      options,
    )
  }

  trending(params: TTrendingParams = {} as TTrendingParams, options?: RequestOptions): Promise<TPage> {
    return this.api.get<TPage>(
      `/${this.resource}/trending`,
      {
        customer_id: params.customerId,
        page: params.page,
        per_page: params.perPage,
        locale: params.locale,
        content_filter: params.contentFilter,
        ...buildFilterQuery(params as FilterableParams),
        ...buildAdQuery(params),
      },
      options,
    )
  }

  categories(params: MediaCategoriesParams = {}, options?: RequestOptions): Promise<CategoriesData> {
    return this.api.get<CategoriesData>(
      `/${this.resource}/categories`,
      {
        locale: params.locale,
      },
      options,
    )
  }

  recent(params: MediaRecentParams, options?: RequestOptions): Promise<TPage> {
    return this.api.get<TPage>(
      `/${this.resource}/recent/${encodeURIComponent(params.customerId)}`,
      {
        page: params.page,
        per_page: params.perPage,
        ...buildAdQuery(params),
      },
      options,
    )
  }

  items(params: MediaItemsParams, options?: RequestOptions): Promise<TItem> {
    return this.api.get<TItem>(
      `/${this.resource}/items`,
      {
        slugs: params.slugs,
      },
      options,
    )
  }

  /**
   * Removes an item from the user's recents list.
   * Per KLIPY docs, the response `data` field is an array.
   */
  hideFromRecents(params: MediaHideFromRecentsParams, options?: RequestOptions): Promise<unknown[]> {
    return this.api.delete<unknown[]>(
      `/${this.resource}/recent/${encodeURIComponent(params.customerId)}`,
      {
        slug: params.slug,
      },
      options,
    )
  }

  shareTrigger(params: MediaShareTriggerParams, options?: RequestOptions): Promise<void> {
    return this.api.post<void>(
      `/${this.resource}/share/${encodeURIComponent(params.slug)}`,
      {
        customer_id: params.customerId,
        q: params.q,
      },
      options,
    )
  }

  report(params: MediaReportParams, options?: RequestOptions): Promise<void> {
    return this.api.post<void>(
      `/${this.resource}/report/${encodeURIComponent(params.slug)}`,
      {
        customer_id: params.customerId,
        reason: params.reason,
      },
      options,
    )
  }
}
