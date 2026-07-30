import type {
  AuctionListRequest,
  AuctionListResponseBase,
  AuctionShowResponse,
  BetListResponse,
  SetBetRequest,
} from '@/shared/api/types'
import { apiFetch } from '@/shared/api/client'

export const auctionApi = {
  list: (body: AuctionListRequest) =>
    apiFetch<AuctionListResponseBase>('/auctions/list', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  detail: (uuid: string) =>
    apiFetch<AuctionShowResponse>(`/auctions/${uuid}`),
  bets: (uuid: string, all?: boolean) => {
    const q = all == null ? '' : `?all=${all}`
    return apiFetch<BetListResponse>(`/auctions/${uuid}/bets${q}`)
  },
  setBet: (uuid: string, body: SetBetRequest) =>
    apiFetch<unknown>(`/auctions/${uuid}/bets`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
}
