import { useEffect, useRef } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { auctionApi } from './auction-api'
import { auctionKeys } from './query-keys'
import type { AuctionListRequest } from '@/shared/api/types'

const DETAIL_STALE_MS = 60_000
const PREFETCH_DWELL_MS = 220

export function useAuctionListQuery(body: AuctionListRequest) {
  return useQuery({
    queryKey: auctionKeys.list(body),
    queryFn: () => auctionApi.list(body),
  })
}

export function useAuctionDetailQuery(uuid: string) {
  return useQuery({
    queryKey: auctionKeys.detail(uuid),
    queryFn: () => auctionApi.detail(uuid),
    enabled: Boolean(uuid),
    staleTime: DETAIL_STALE_MS,
  })
}

export function useAuctionBetsQuery(uuid: string) {
  return useQuery({
    queryKey: auctionKeys.bets(uuid),
    queryFn: () => auctionApi.bets(uuid),
    enabled: Boolean(uuid),
    staleTime: DETAIL_STALE_MS,
  })
}

function canPrefetchOnHover(): boolean {
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches
}

/** Dwell + staleTime prefetch; cancel on leave so skim-hover doesn't hit the API. */
export function usePrefetchAuction() {
  const qc = useQueryClient()
  const timers = useRef(new Map<string, number>())

  useEffect(
    () => () => {
      for (const id of timers.current.values()) window.clearTimeout(id)
      timers.current.clear()
    },
    [],
  )

  return {
    schedule(uuid: string) {
      if (!canPrefetchOnHover()) return
      if (timers.current.has(uuid)) return
      const state = qc.getQueryState(auctionKeys.detail(uuid))
      if (
        state?.dataUpdatedAt &&
        Date.now() - state.dataUpdatedAt < DETAIL_STALE_MS
      ) {
        return
      }
      const id = window.setTimeout(() => {
        timers.current.delete(uuid)
        void qc.prefetchQuery({
          queryKey: auctionKeys.detail(uuid),
          queryFn: () => auctionApi.detail(uuid),
          staleTime: DETAIL_STALE_MS,
        })
      }, PREFETCH_DWELL_MS)
      timers.current.set(uuid, id)
    },
    cancel(uuid: string) {
      const id = timers.current.get(uuid)
      if (id == null) return
      window.clearTimeout(id)
      timers.current.delete(uuid)
    },
  }
}
