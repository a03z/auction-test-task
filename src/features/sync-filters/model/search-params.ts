import { z } from 'zod'
import type { AuctionListRequest, AuctionType, TradingStatus } from '@/shared/api/types'

/** List endpoint filters status_mobile — narrower than full TradingStatus */
const tradingStatusSchema = z.enum([
  'NotParticipating',
  'Leading',
  'Losing',
  'Winner',
  'Confirmed',
])

/** List request auc_type — without Unknown (not in filter contract) */
const aucTypeSchema = z.enum(['Request', 'Up', 'Down', 'FixPrice'])

const optionalBool = z
  .union([z.literal('true'), z.literal('false'), z.boolean()])
  .optional()
  .transform((v) => {
    if (v === undefined) return undefined
    if (typeof v === 'boolean') return v
    return v === 'true'
  })

const optionalNumber = z
  .union([z.string(), z.number()])
  .optional()
  .transform((v) => {
    if (v === undefined || v === '') return undefined
    const n = typeof v === 'number' ? v : Number(v)
    return Number.isFinite(n) ? n : undefined
  })

const optionalString = z
  .string()
  .optional()
  .transform((v) => (v && v.trim() ? v.trim() : undefined))

function optionalEnumList<E extends string>(
  item: z.ZodType<E>,
): z.ZodType<E[] | undefined> {
  return z
    .preprocess((raw) => {
      if (raw === undefined || raw === null || raw === '') return undefined
      if (Array.isArray(raw)) return raw
      if (typeof raw === 'string' && raw.includes(',')) {
        return raw
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      }
      return raw
    }, z.union([item, z.array(item)]).optional())
    .catch(undefined)
    .transform((v): E[] | undefined => {
      if (v === undefined) return undefined
      const list = (Array.isArray(v) ? v : [v]) as E[]
      return list.length ? list : undefined
    }) as z.ZodType<E[] | undefined>
}

const optionalStatusList = optionalEnumList(tradingStatusSchema)
const optionalAucTypeList = optionalEnumList(aucTypeSchema)

/** Convert date (YYYY-MM-DD) from UI to OpenAPI date-time */
function toDateTime(date: string | undefined, endOfDay = false): string | undefined {
  if (!date) return undefined
  if (date.includes('T')) return date
  return endOfDay ? `${date}T23:59:59+03:00` : `${date}T00:00:00+03:00`
}

export const auctionSearchSchema = z.object({
  page: z.coerce.number().int().min(1).catch(1).default(1),
  per_page: z.coerce.number().int().min(1).max(100).catch(10).default(10),
  cargo_num: optionalString,
  status: optionalStatusList,
  auc_type: optionalAucTypeList,
  load_city: optionalString,
  unload_city: optionalString,
  load_date_from: optionalString,
  load_date_to: optionalString,
  is_available: optionalBool,
  is_bidder: optionalBool,
  current_price_from: optionalNumber,
  current_price_to: optionalNumber,
})

export type AuctionSearchParams = z.infer<typeof auctionSearchSchema>

export function parseAuctionSearch(raw: unknown): AuctionSearchParams {
  const result = auctionSearchSchema.safeParse(raw)
  if (result.success) return result.data
  return auctionSearchSchema.parse({})
}

export function buildListRequest(params: AuctionSearchParams): AuctionListRequest {
  return {
    page: params.page,
    per_page: params.per_page,
    cargo_num: params.cargo_num,
    status: params.status?.length
      ? (params.status as TradingStatus[])
      : undefined,
    auc_type: params.auc_type?.length
      ? (params.auc_type as Exclude<AuctionType, 'Unknown'>[])
      : undefined,
    load_city: params.load_city,
    unload_city: params.unload_city,
    load_date_from: toDateTime(params.load_date_from, false),
    load_date_to: toDateTime(params.load_date_to, true),
    is_available: params.is_available,
    is_bidder: params.is_bidder,
    current_price_from: params.current_price_from ?? null,
    current_price_to: params.current_price_to ?? null,
  }
}

const FILTER_KEYS = [
  'cargo_num',
  'status',
  'auc_type',
  'load_city',
  'unload_city',
  'load_date_from',
  'load_date_to',
  'is_available',
  'is_bidder',
  'current_price_from',
  'current_price_to',
] as const

function hasFilterValue(v: unknown): boolean {
  if (v === undefined || v === null || v === '') return false
  if (Array.isArray(v)) return v.length > 0
  return true
}

export function searchParamsToUrl(params: AuctionSearchParams): Record<string, unknown> {
  const out: Record<string, unknown> = {
    page: params.page,
    per_page: params.per_page,
  }
  for (const k of FILTER_KEYS) {
    const v = params[k]
    if (hasFilterValue(v)) out[k] = v
  }
  return out
}

export function countActiveFilters(params: AuctionSearchParams): number {
  return FILTER_KEYS.reduce((n, k) => (hasFilterValue(params[k]) ? n + 1 : n), 0)
}
