import type { KlipyApiErrorResponse, KlipyResponse } from './types'
import type { RequestOptions } from './types/params'

type QueryValue = string | number | boolean | readonly (string | number)[] | undefined
export type QueryParams = Record<string, QueryValue>
export type BodyParams = Record<string, string | number | boolean | undefined>

export interface HttpClientOptions {
  apiKey: string
  baseUrl?: string
  fetch?: typeof globalThis.fetch
  headers?: Headers | Record<string, string> | [string, string][]
  timeout?: number
}

export type HttpMethod = 'GET' | 'POST' | 'DELETE'

const DEFAULT_BASE_URL = 'https://api.klipy.com/api/v1'

export class KlipyApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly body: unknown,
  ) {
    super(`KLIPY API error: ${status}`)
    this.name = 'KlipyApiError'
  }
}

function createTimeoutError(timeout: number): Error {
  if (typeof DOMException !== 'undefined') {
    return new DOMException(`KLIPY API request timed out after ${timeout}ms`, 'TimeoutError')
  }
  const error = new Error(`KLIPY API request timed out after ${timeout}ms`)
  error.name = 'TimeoutError'
  return error
}

function createAbortSignal(
  externalSignal: AbortSignal | undefined,
  timeout: number | undefined,
): { signal: AbortSignal | undefined, cleanup: () => void } {
  if (!externalSignal && timeout === undefined) {
    return {
      signal: undefined,
      cleanup: () => {},
    }
  }

  if (timeout === undefined) {
    return {
      signal: externalSignal,
      cleanup: () => {},
    }
  }

  const controller = new AbortController()
  let timeoutId: ReturnType<typeof setTimeout> | undefined

  const onExternalAbort = (): void => {
    controller.abort(externalSignal?.reason)
  }

  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort(externalSignal.reason)
      return {
        signal: controller.signal,
        cleanup: () => {},
      }
    }
    externalSignal.addEventListener('abort', onExternalAbort, { once: true })
  }

  timeoutId = setTimeout(() => {
    controller.abort(createTimeoutError(timeout))
  }, timeout)

  const cleanup = (): void => {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId)
      timeoutId = undefined
    }
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort)
    }
  }

  return { signal: controller.signal, cleanup }
}

export class HttpClient {
  private readonly baseUrl: string

  constructor(private readonly options: HttpClientOptions) {
    this.baseUrl = (options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, '')
  }

  private async requestRaw<T>(
    path: string,
    options: {
      method: HttpMethod
      query?: QueryParams
      body?: BodyParams
      signal?: AbortSignal
    },
  ): Promise<{ status: number, json: T }> {
    const {
      method = 'GET',
      query = {},
      body,
      signal: externalSignal,
    } = options

    const url = new URL(`${this.baseUrl}/${encodeURIComponent(this.options.apiKey)}${path}`)

    for (const [key, value] of Object.entries(query)) {
      if (value === undefined) {
        continue
      }
      if (Array.isArray(value)) {
        if (value.length > 0) {
          url.searchParams.set(key, value.join(','))
        }
      }
      else {
        url.searchParams.set(key, String(value))
      }
    }

    const headers = new Headers(this.options.headers)
    if (body !== undefined && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json')
    }

    const fetchImpl = this.options.fetch ?? globalThis.fetch
    const { signal, cleanup } = createAbortSignal(externalSignal, this.options.timeout)

    let res: Response
    try {
      res = await fetchImpl(url, {
        method,
        headers,
        body: body !== undefined
          ? JSON.stringify(body)
          : undefined,
        signal,
      })
    }
    finally {
      cleanup()
    }

    if (!res.ok) {
      let errorBody: unknown
      try {
        const parsed = await res.json() as KlipyApiErrorResponse
        errorBody = parsed.errors
      }
      catch {
        errorBody = await res.text().catch(() => undefined)
      }
      throw new KlipyApiError(res.status, errorBody)
    }

    const json = await res.json() as T
    return { status: res.status, json }
  }

  private async request<T>(
    path: string,
    options: {
      method: HttpMethod
      query?: QueryParams
      body?: BodyParams
      signal?: AbortSignal
    },
  ): Promise<T> {
    const { status, json } = await this.requestRaw<KlipyResponse<T> & Partial<KlipyApiErrorResponse>>(path, options)

    if (json && typeof json === 'object' && 'result' in json && json.result === false) {
      throw new KlipyApiError(status, json.errors ?? json)
    }

    return json.data
  }

  get<T>(path: string, query?: QueryParams, options?: RequestOptions): Promise<T> {
    return this.request<T>(path, {
      method: 'GET',
      query,
      signal: options?.signal,
    })
  }

  /**
   * Sends a GET request and returns the parsed JSON body without unwrapping `data`.
   * Used for endpoints whose response is unwrapped (e.g. `GET /emojis/generated/{id}`).
   */
  async getRaw<T>(path: string, query?: QueryParams, options?: RequestOptions): Promise<T> {
    const { status, json } = await this.requestRaw<T & Partial<KlipyResponse<T> & KlipyApiErrorResponse>>(path, {
      method: 'GET',
      query,
      signal: options?.signal,
    })

    if (json && typeof json === 'object' && 'result' in json && json.result === false) {
      throw new KlipyApiError(status, json.errors ?? json)
    }

    return json
  }

  post<T>(path: string, body?: BodyParams, options?: RequestOptions): Promise<T> {
    return this.request<T>(path, {
      method: 'POST',
      body,
      signal: options?.signal,
    })
  }

  delete<T>(path: string, query?: QueryParams, options?: RequestOptions): Promise<T> {
    return this.request<T>(path, {
      method: 'DELETE',
      query,
      signal: options?.signal,
    })
  }
}
