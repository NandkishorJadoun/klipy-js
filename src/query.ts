import type { QueryParams } from './http-client'
import type {
  AdParams,
  AspectRatioFilterParams,
  DurationFilterParams,
  FormatFilterParam,
} from './types/params'

function serializeAdIframe(value: AdParams['adIframe']): string | undefined {
  if (value === undefined) {
    return undefined
  }
  if (typeof value === 'boolean') {
    return value ? '1' : '0'
  }
  return String(value)
}

export function buildAdQuery(params: AdParams): QueryParams {
  return {
    'ad-min-width': params.adMinWidth,
    'ad-max-width': params.adMaxWidth,
    'ad-min-height': params.adMinHeight,
    'ad-max-height': params.adMaxHeight,
    'ad-os': params.adOs,
    'ad-osv': params.adOsv,
    'ad-hwv': params.adHwv,
    'ad-make': params.adMake,
    'ad-model': params.adModel,
    'ad-device-h': params.adDeviceH,
    'ad-device-w': params.adDeviceW,
    'ad-ppi': params.adPpi,
    'ad-pxratio': params.adPxratio,
    'ad-language': params.adLanguage,
    'ad-carrier': params.adCarrier,
    'ad-mccmnc': params.adMccmnc,
    'ad-connection-type': params.adConnectionType,
    'ad-iframe': serializeAdIframe(params.adIframe),
  }
}

export function buildFilterQuery(
  params: Partial<AspectRatioFilterParams & DurationFilterParams> & { formatFilter?: FormatFilterParam },
): QueryParams {
  return {
    format_filter: params.formatFilter,
    aspect_ratio_min: params.aspectRatioMin,
    aspect_ratio_max: params.aspectRatioMax,
    duration_min: params.durationMin,
    duration_max: params.durationMax,
  }
}
