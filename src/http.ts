export interface KlipyClientOptions {
  apiKey: string
  baseUrl?: string
  fetch?: typeof globalThis.fetch
  headers?: Headers | Record<string, string> | [string, string][]
  timeout?: number
}

export interface RequestOptions {
  /** AbortSignal to cancel the request. Combined with any client-level `timeout`. */
  signal?: AbortSignal
}

const DEFAULT_BASE_URL = 'https://api.klipy.com/api/v1'

function formatErrorMessage(status: number, body: unknown): string {
  if (body && typeof body === 'object' && 'message' in body) {
    const msg = body.message
    const detail = Array.isArray(msg)
      ? msg.join('; ')
      : String(msg)
    if (detail) {
      return `KLIPY API error ${status}: ${detail}`
    }
  }
  return `KLIPY API error: ${status}`
}

export class KlipyApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly body: unknown,
  ) {
    super(formatErrorMessage(status, body))
    this.name = 'KlipyApiError'
  }
}

function toWireKey(key: string): string {
  const sep = key.startsWith('ad')
    ? '-'
    : '_'
  return key.replace(/[A-Z]/g, ch => `${sep}${ch.toLowerCase()}`)
}

function appendQuery(url: URL, query?: object): void {
  if (!query) {
    return
  }
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined) {
      continue
    }
    const wireKey = toWireKey(key)
    if (Array.isArray(value)) {
      if (value.length > 0) {
        url.searchParams.set(wireKey, value.join(','))
      }
    }
    else if (typeof value === 'boolean') {
      url.searchParams.set(wireKey, value ? '1' : '0')
    }
    else {
      url.searchParams.set(wireKey, String(value))
    }
  }
}

function createAbort(
  external: AbortSignal | undefined,
  timeout: number | undefined,
): { signal: AbortSignal | undefined, cleanup: () => void } {
  if (!external && timeout === undefined) {
    return {
      signal: undefined,
      cleanup: () => {},
    }
  }
  if (timeout === undefined) {
    return {
      signal: external,
      cleanup: () => {},
    }
  }

  const controller = new AbortController()
  const onAbort = (): void => controller.abort(external?.reason)

  if (external) {
    if (external.aborted) {
      controller.abort(external.reason)
      return {
        signal: controller.signal,
        cleanup: () => {},
      }
    }
    external.addEventListener('abort', onAbort, { once: true })
  }

  const timer = setTimeout(() => {
    const err = typeof DOMException !== 'undefined'
      ? new DOMException(`KLIPY API request timed out after ${timeout}ms`, 'TimeoutError')
      : Object.assign(new Error(`KLIPY API request timed out after ${timeout}ms`), { name: 'TimeoutError' })
    controller.abort(err)
  }, timeout)

  return {
    signal: controller.signal,
    cleanup: () => {
      clearTimeout(timer)
      external?.removeEventListener('abort', onAbort)
    },
  }
}

function toWireBody(body: object): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(body)) {
    if (value !== undefined) {
      out[toWireKey(key)] = value
    }
  }
  return out
}

export type Requester = <T>(
  method: 'GET' | 'POST' | 'DELETE',
  path: string,
  options?: { query?: object, body?: object, signal?: AbortSignal },
) => Promise<T>

export function createRequester(opts: KlipyClientOptions): Requester {
  const base = `${(opts.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, '')}/${encodeURIComponent(opts.apiKey)}`

  return async <T>(
    method: 'GET' | 'POST' | 'DELETE',
    path: string,
    req?: { query?: object, body?: object, signal?: AbortSignal },
  ): Promise<T> => {
    const url = new URL(`${base}${path}`)
    appendQuery(url, req?.query)

    const headers = new Headers(opts.headers)
    if (req?.body !== undefined && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json')
    }

    const fetchImpl = opts.fetch ?? globalThis.fetch
    const { signal, cleanup } = createAbort(req?.signal, opts.timeout)

    let res: Response
    try {
      res = await fetchImpl(url, {
        method,
        headers,
        body: req?.body !== undefined
          ? JSON.stringify(toWireBody(req.body))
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
        errorBody = (await res.json() as { errors?: unknown }).errors
      }
      catch {
        errorBody = await res.text().catch(() => undefined)
      }
      throw new KlipyApiError(res.status, errorBody)
    }

    const json = await res.json() as { result?: boolean, data: T, errors?: unknown }
    if (json && typeof json === 'object' && json.result === false) {
      throw new KlipyApiError(res.status, json.errors ?? json)
    }

    return json.data
  }
}
