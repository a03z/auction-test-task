/**
 * Friendly aliases over `pnpm api:types` output.
 * OpenAPI marks most fields optional — flipping `./types.ts` to this file
 * will surface TS errors in UI/MSW until you tighten or null-check.
 *
 * `City` is app-only (not in the schema) — kept as a tiny manual stub.
 */
import type { components } from './generated/schema'

type S = components['schemas']

export type AuctionType = S['AuctionType']
export type AuctionStatus = S['AuctionStatus']
export type TradingStatus = S['TradingStatus']
export type TradingStatusList = NonNullable<
  NonNullable<S['AuctionListItemTrading']['status_mobile']>
>
export type BidMeasurementType = NonNullable<
  NonNullable<S['AuctionListItemTrading']['bid_measurement_type']>
>
export type OperationType = NonNullable<S['RoutePoint']['op_type']>
export type PaymentDelayType = NonNullable<S['AuctionShowPayment']['delay_type']>

export type AuctionListRequest = S['AuctionListRequest']
export type AuctionListItemMain = S['AuctionListItemMain']
export type AuctionListItemOrganizer = S['AuctionListItemOrganizer']
export type AuctionListItemRoutePoint = S['AuctionListItemRoutePoint']
export type AuctionListItemRoute = S['AuctionListItemRoute']
export type AuctionListItemCargo = S['AuctionListItemCargo']
export type AuctionListItemTradingPrice = NonNullable<
  NonNullable<S['AuctionListItemTrading']['price']>
>
export type AuctionListItemTradingYour = NonNullable<
  NonNullable<S['AuctionListItemTrading']['your']>
>
export type AuctionListItemTrading = S['AuctionListItemTrading']
export type AuctionListItemPayment = S['AuctionListItemPayment']
export type AuctionListItem = S['AuctionListItem']
export type AuctionListMeta = S['AuctionListMeta']
export type AuctionListResponseBase = S['AuctionListResponseBase']

export type Contact = S['Contact']
export type AuctionShowMain = S['AuctionShowMain']
export type AuctionShowOrganizer = S['AuctionShowOrganizer']
export type AuctionShowTradingPrice = S['AuctionShowTradingPrice']
export type AuctionShowTradingYour = S['AuctionShowTradingYour']
export type AuctionShowTradingSettings = S['AuctionShowTradingSettings']
export type AuctionShowTrading = S['AuctionShowTrading']
export type AuctionShowCargo = S['AuctionShowCargo']
export type AuctionShowPayment = S['AuctionShowPayment']
export type RoutePointLocation = S['RoutePointLocation']
export type RoutePointCargo = S['RoutePointCargo']
export type RoutePoint = S['RoutePoint']
export type Assembly = S['Assembly']
export type AdmittedOrganization = S['AdmittedOrganization']
export type AuctionShowResponse = S['AuctionShowResponse']

export type BetItemPriceInfo = S['BetItemPriceInfo']
export type BetItem = S['BetItem']
export type BetListResponse = S['BetListResponse']
export type SetBetRequest = S['SetBetRequest']

export type ProblemDetail = S['ProblemDetail']
export type ValidationError = S['ValidationError']
export type ValidationProblem = S['ValidationProblem']

/** Not in OpenAPI — local filter dictionary only */
export type City = {
  id: string
  name: string
}
