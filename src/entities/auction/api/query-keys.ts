import type { AuctionListRequest } from '@/shared/api/types'

export const auctionKeys = {
  all: ['auctions'] as const,
  lists: () => [...auctionKeys.all, 'list'] as const,
  list: (body: AuctionListRequest) => [...auctionKeys.lists(), body] as const,
  details: () => [...auctionKeys.all, 'detail'] as const,
  detail: (uuid: string) => [...auctionKeys.details(), uuid] as const,
  bets: (uuid: string) => [...auctionKeys.all, 'bets', uuid] as const,
  cities: () => ['cities'] as const,
}
