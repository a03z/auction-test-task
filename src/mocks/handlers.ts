import { http, HttpResponse } from 'msw'
import type { AuctionListRequest } from '@/shared/api/types'
import { store } from './store'

function problem(status: number, code: string, title: string, message: string) {
  return HttpResponse.json(
    { code, title, message, trace_id: null },
    { status, headers: { 'Content-Type': 'application/problem+json' } },
  )
}

export const handlers = [
  http.post('/api/v1/auctions/list', async ({ request }) => {
    const body = ((await request.json().catch(() => ({}))) ??
      {}) as AuctionListRequest
    return HttpResponse.json(store.list(body))
  }),

  http.get('/api/v1/auctions/:auctionUuid', ({ params }) => {
    const auction = store.getByUuid(String(params.auctionUuid))
    if (!auction) {
      return problem(404, 'not_found', 'Not Found', 'Аукцион не найден')
    }
    return HttpResponse.json(store.toShow(auction))
  }),

  http.get('/api/v1/auctions/:auctionUuid/bets', ({ params }) => {
    const auction = store.getByUuid(String(params.auctionUuid))
    if (!auction) {
      return problem(404, 'not_found', 'Not Found', 'Аукцион не найден')
    }
    return HttpResponse.json(store.getBets(auction.main.order_uid))
  }),

  http.post('/api/v1/auctions/:auctionUuid/bets', async ({ params, request }) => {
    const uuid = String(params.auctionUuid)
    const auction = store.getByUuid(uuid)
    if (!auction) {
      return problem(404, 'not_found', 'Not Found', 'Аукцион не найден')
    }
    const body = (await request.json()) as { price: number }
    try {
      store.setBet(uuid, body.price)
      // OpenAPI: 200 body is opaque / proxied upstream
      return HttpResponse.json({ ok: true })
    } catch (e) {
      const err = e as Error & { errors?: { field: string; message: string }[] }
      if (err.message === 'FORBIDDEN') {
        return problem(403, 'forbidden', 'Forbidden', 'Ставка недоступна')
      }
      if (err.message === 'VALIDATION') {
        return HttpResponse.json(
          {
            code: 'validation_failed',
            title: 'Validation Failed',
            message: 'Ошибка валидации',
            trace_id: null,
            errors: err.errors ?? [],
          },
          { status: 422, headers: { 'Content-Type': 'application/problem+json' } },
        )
      }
      return problem(500, 'error', 'Error', 'Ошибка')
    }
  }),
]
