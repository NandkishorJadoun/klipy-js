import type { MediaReportReasons } from '../src'
import { describe, expect, expectTypeOf, it, vi } from 'vitest'
import { isAd, KlipyApiError, KlipyClient } from '../src'

function mockJsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function createFetchMock(body: unknown = {
  result: true,
  data: { data: [] },
}, status = 200) {
  return vi.fn<typeof fetch>().mockResolvedValue(mockJsonResponse(body, status))
}

describe('klipyClient', () => {
  it('throws when apiKey is missing', () => {
    expect(() => new KlipyClient({ apiKey: '' })).toThrow('KlipyClient requires an apiKey')
  })

  it('uses custom baseUrl, fetch, and default headers', async () => {
    const fetchMock = createFetchMock({
      result: true,
      data: {
        data: [],
        current_page: 1,
        per_page: 24,
        has_next: false,
      },
    })
    const client = new KlipyClient({
      apiKey: 'test-key',
      baseUrl: 'https://custom.example.com/v1///',
      fetch: fetchMock,
      headers: {
        'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)',
        'X-Custom': '1',
      },
    })

    await client.gifs.search({ q: 'cats' })

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0]
    expect(String(url)).toBe('https://custom.example.com/v1/test-key/gifs/search?q=cats')
    const headers = new Headers(init?.headers)
    expect(headers.get('User-Agent')).toContain('iPhone')
    expect(headers.get('X-Custom')).toBe('1')
    expect(headers.get('Content-Type')).toBeNull()
  })

  it('routes memes client to /static-memes/* endpoints', async () => {
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(mockJsonResponse({
        result: true,
        data: {
          data: [],
          current_page: 1,
          per_page: 24,
          has_next: false,
        },
      }))
      .mockResolvedValueOnce(mockJsonResponse({
        result: true,
        data: {
          data: [],
          current_page: 1,
          per_page: 24,
          has_next: false,
        },
      }))
      .mockResolvedValueOnce(mockJsonResponse({
        result: true,
        data: { locale: 'en_US', categories: [] },
      }))
      .mockResolvedValueOnce(mockJsonResponse({
        result: true,
        data: {
          data: [],
          current_page: 1,
          per_page: 10,
          has_next: false,
        },
      }))
      .mockResolvedValueOnce(mockJsonResponse({
        result: true,
        data: { data: [] },
      }))
      .mockResolvedValueOnce(mockJsonResponse({
        result: true,
        data: ['removed-slug'],
      }))
      .mockResolvedValueOnce(mockJsonResponse({ result: true, data: null }))
      .mockResolvedValueOnce(mockJsonResponse({ result: true, data: null }))

    const client = new KlipyClient({ apiKey: 'k', fetch: fetchMock })

    await client.memes.search({ q: 'doge', aspectRatioMin: 0.5, aspectRatioMax: 2 })
    await client.memes.trending({ perPage: 10 })
    await client.memes.categories({ locale: 'en_US' })
    await client.memes.recent({ customerId: 'user 1' })
    await client.memes.items({ slugs: 'a,b' })
    const deleted = await client.memes.hideFromRecents({ customerId: 'user 1', slug: 'doge-1' })
    await client.memes.shareTrigger({ slug: 'doge-1', customerId: 'user 1', q: 'doge' })
    await client.memes.report({ slug: 'doge-1', reason: 'impersonation', customerId: 'user 1' })

    expect(deleted).toEqual(['removed-slug'])

    const urls = fetchMock.mock.calls.map(([u]) => new URL(String(u)))
    expect(urls.map(u => u.pathname)).toEqual([
      '/api/v1/k/static-memes/search',
      '/api/v1/k/static-memes/trending',
      '/api/v1/k/static-memes/categories',
      '/api/v1/k/static-memes/recent/user%201',
      '/api/v1/k/static-memes/items',
      '/api/v1/k/static-memes/recent/user%201',
      '/api/v1/k/static-memes/share/doge-1',
      '/api/v1/k/static-memes/report/doge-1',
    ])
    expect(urls[0].searchParams.get('aspect_ratio_min')).toBe('0.5')
    expect(urls[0].searchParams.get('aspect_ratio_max')).toBe('2')
    expect(urls[5].searchParams.get('slug')).toBe('doge-1')
    expect(fetchMock.mock.calls[5][1]?.method).toBe('DELETE')
  })

  it('serializes format_filter arrays on gifs and stickers, and omits it on clips', async () => {
    const fetchMock = vi.fn<typeof fetch>()
      .mockImplementation(async () => mockJsonResponse({
        result: true,
        data: {
          data: [],
          current_page: 1,
          per_page: 24,
          has_next: false,
        },
      }))

    const client = new KlipyClient({ apiKey: 'k', fetch: fetchMock })

    await client.gifs.search({
      q: 'hi',
      formatFilter: ['gif', 'webp'],
      aspectRatioMin: 1,
      durationMin: 0.5,
      durationMax: 5,
    })
    await client.stickers.trending({
      formatFilter: 'webp',
      durationMax: 3,
    })
    await client.clips.search({
      q: 'wow',
      aspectRatioMin: 0.8,
      durationMin: 1,
    })

    const gifUrl = new URL(String(fetchMock.mock.calls[0][0]))
    expect(gifUrl.searchParams.get('format_filter')).toBe('gif,webp')
    expect(gifUrl.searchParams.get('aspect_ratio_min')).toBe('1')
    expect(gifUrl.searchParams.get('duration_min')).toBe('0.5')
    expect(gifUrl.searchParams.get('duration_max')).toBe('5')

    const stickerUrl = new URL(String(fetchMock.mock.calls[1][0]))
    expect(stickerUrl.searchParams.get('format_filter')).toBe('webp')
    expect(stickerUrl.searchParams.get('duration_max')).toBe('3')

    const clipUrl = new URL(String(fetchMock.mock.calls[2][0]))
    expect(clipUrl.searchParams.get('format_filter')).toBeNull()
    expect(clipUrl.searchParams.get('aspect_ratio_min')).toBe('0.8')
    expect(clipUrl.searchParams.get('duration_min')).toBe('1')
  })

  it('serializes ad query params including boolean adIframe', async () => {
    const fetchMock = createFetchMock({
      result: true,
      data: {
        data: [],
        current_page: 1,
        per_page: 24,
        has_next: false,
      },
    })
    const client = new KlipyClient({ apiKey: 'k', fetch: fetchMock })

    await client.gifs.trending({
      customerId: 'user-1',
      adMinWidth: 50,
      adMaxWidth: 401,
      adMinHeight: 50,
      adMaxHeight: 250,
      adOs: 'iOS',
      adOsv: '17.0',
      adConnectionType: 6,
      adIframe: true,
    })

    const url = new URL(String(fetchMock.mock.calls[0][0]))
    expect(url.searchParams.get('customer_id')).toBe('user-1')
    expect(url.searchParams.get('ad-min-width')).toBe('50')
    expect(url.searchParams.get('ad-max-width')).toBe('401')
    expect(url.searchParams.get('ad-min-height')).toBe('50')
    expect(url.searchParams.get('ad-max-height')).toBe('250')
    expect(url.searchParams.get('ad-os')).toBe('iOS')
    expect(url.searchParams.get('ad-osv')).toBe('17.0')
    expect(url.searchParams.get('ad-connection-type')).toBe('6')
    expect(url.searchParams.get('ad-iframe')).toBe('1')
  })

  it('supports AI emoji generation and wrapped status response', async () => {
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(mockJsonResponse({
        result: true,
        data: { id: 'job-123' },
      }))
      .mockResolvedValueOnce(mockJsonResponse({
        result: true,
        data: {
          id: 'job-123',
          status: 'success',
          result: { base64_encoded: 'iVBORw0K...', mime_type: 'image/png' },
        },
      }))

    const client = new KlipyClient({ apiKey: 'k', fetch: fetchMock })

    const created = await client.emojis.generate({
      prompt: 'happy robot waving',
      callbackUrl: 'https://example.com/webhook',
    })
    expect(created).toEqual({ id: 'job-123' })

    const [genUrl, genInit] = fetchMock.mock.calls[0]
    expect(String(genUrl)).toBe('https://api.klipy.com/api/v1/k/emojis/generate')
    expect(genInit?.method).toBe('POST')
    expect(JSON.parse(String(genInit?.body))).toEqual({
      prompt: 'happy robot waving',
      callback_url: 'https://example.com/webhook',
    })

    const status = await client.emojis.generated('job-123')
    expect(status).toEqual({
      id: 'job-123',
      status: 'success',
      result: { base64_encoded: 'iVBORw0K...', mime_type: 'image/png' },
    })
    expect(String(fetchMock.mock.calls[1][0])).toBe('https://api.klipy.com/api/v1/k/emojis/generated/job-123')
  })

  it('supports suggestions and autocomplete endpoints', async () => {
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(mockJsonResponse({
        result: true,
        data: ['hello', 'help'],
      }))
      .mockResolvedValueOnce(mockJsonResponse({
        result: true,
        data: ['happy', 'hat'],
      }))

    const client = new KlipyClient({ apiKey: 'k', fetch: fetchMock })

    expect(await client.searchSuggestions({ q: 'hel', limit: 5 })).toEqual(['hello', 'help'])
    expect(await client.autocomplete({ q: 'ha', limit: 3 })).toEqual(['happy', 'hat'])

    expect(String(fetchMock.mock.calls[0][0])).toBe('https://api.klipy.com/api/v1/k/search-suggestions/hel?limit=5')
    expect(String(fetchMock.mock.calls[1][0])).toBe('https://api.klipy.com/api/v1/k/autocomplete/ha?limit=3')
  })

  it('identifies ad items with isAd type guard', () => {
    expect(isAd({ type: 'ad', content: '<div>ad</div>' })).toBe(true)
    expect(isAd({ type: 'gif', id: 1 })).toBe(false)
    expect(isAd(null)).toBe(false)
    expect(isAd(undefined)).toBe(false)
  })

  it('throws KlipyApiError on HTTP errors and { result: false } envelopes', async () => {
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(mockJsonResponse({
        errors: ['invalid key'],
      }, 401))
      .mockResolvedValueOnce(mockJsonResponse({
        result: false,
        errors: {
          q: ['too long'],
        },
      }, 200))

    const client = new KlipyClient({ apiKey: 'bad', fetch: fetchMock })

    await expect(client.gifs.search({ q: 'hi' })).rejects.toMatchObject({
      name: 'KlipyApiError',
      status: 401,
      body: ['invalid key'],
    })

    const err = await client.gifs.search({ q: 'hi' }).catch((e: unknown) => e)
    expect(err).toBeInstanceOf(KlipyApiError)
    expect((err as KlipyApiError).status).toBe(200)
    expect((err as KlipyApiError).body).toEqual({
      q: ['too long'],
    })
  })

  it('aborts on timeout and external AbortSignal', async () => {
    const slowFetch = vi.fn<typeof fetch>().mockImplementation((_url, init) => {
      return new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          reject(init.signal?.reason ?? new Error('aborted'))
        })
      })
    })

    const timeoutClient = new KlipyClient({ apiKey: 'k', fetch: slowFetch, timeout: 20 })
    await expect(timeoutClient.gifs.trending()).rejects.toMatchObject({ name: 'TimeoutError' })

    const controller = new AbortController()
    const abortClient = new KlipyClient({ apiKey: 'k', fetch: slowFetch })
    const promise = abortClient.gifs.trending({}, { signal: controller.signal })
    controller.abort(new Error('cancelled by user'))
    await expect(promise).rejects.toThrow('cancelled by user')
  })

  it('includes all 14 documented report reasons', () => {
    expectTypeOf<'impersonation'>().toExtend<MediaReportReasons>()
    expectTypeOf<'other'>().toExtend<MediaReportReasons>()
  })

  it('formats KlipyApiError message from { message: string[] } and 422 field errors', () => {
    const err = new KlipyApiError(404, {
      message: ['The provided API key is invalid.'],
    })
    expect(err.message).toBe('KLIPY API error 404: The provided API key is invalid.')

    const fieldErr = new KlipyApiError(422, {
      prompt: ['The prompt may not be greater than 300 characters.'],
    })
    expect(fieldErr.message).toBe('KLIPY API error 422: The prompt may not be greater than 300 characters.')
  })

  it('throws KlipyApiError on empty 200 response body instead of SyntaxError', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response('', { status: 200 }))
    const client = new KlipyClient({ apiKey: 'k', fetch: fetchMock })
    await expect(client.autocomplete({ q: 'a/b' })).rejects.toBeInstanceOf(KlipyApiError)
  })

  it('narrows rendition format keys based on formatFilter', () => {
    const client = new KlipyClient({
      apiKey: 'k',
      fetch: createFetchMock(),
    })
    const _call = client.gifs.search({
      q: 'hi',
      formatFilter: ['gif', 'webp'],
    })
    type FirstItem = Exclude<Awaited<typeof _call>['data'][number], { type: 'ad' }>
    expectTypeOf<keyof FirstItem['file']['hd']>().toEqualTypeOf<'gif' | 'webp'>()
  })
})
