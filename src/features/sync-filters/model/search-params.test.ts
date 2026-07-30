import { describe, expect, it } from 'vitest'
import {
  buildListRequest,
  parseAuctionSearch,
} from '@/features/sync-filters/model/search-params'

describe('parseAuctionSearch', () => {
  it('applies safe defaults for garbage input', () => {
    const parsed = parseAuctionSearch({ page: 'nope', status: 'Nope' })
    expect(parsed.page).toBe(1)
    expect(parsed.per_page).toBe(10)
    expect(parsed.status).toBeUndefined()
  })

  it('parses filters from URL-like values', () => {
    const parsed = parseAuctionSearch({
      page: '2',
      cargo_num: 'CRG-1',
      is_bidder: 'true',
      current_price_from: '1000',
      status: 'Leading',
    })
    expect(parsed.page).toBe(2)
    expect(parsed.cargo_num).toBe('CRG-1')
    expect(parsed.is_bidder).toBe(true)
    expect(parsed.current_price_from).toBe(1000)
    expect(parsed.status).toEqual(['Leading'])
  })

  it('parses multiple statuses from array or csv', () => {
    expect(
      parseAuctionSearch({ status: ['Leading', 'Losing'] }).status,
    ).toEqual(['Leading', 'Losing'])
    expect(parseAuctionSearch({ status: 'Leading,Losing' }).status).toEqual([
      'Leading',
      'Losing',
    ])
  })

  it('parses multiple auc_type values', () => {
    expect(parseAuctionSearch({ auc_type: ['Up', 'Down'] }).auc_type).toEqual([
      'Up',
      'Down',
    ])
    expect(parseAuctionSearch({ auc_type: 'Up,Down' }).auc_type).toEqual([
      'Up',
      'Down',
    ])
  })
})

describe('buildListRequest', () => {
  it('maps search params to API body', () => {
    const body = buildListRequest(
      parseAuctionSearch({
        page: 3,
        cargo_num: 'X',
        is_available: 'false',
        status: ['Leading', 'Losing'],
        auc_type: ['Up', 'Down'],
        load_date_from: '2026-08-01',
      }),
    )
    expect(body).toMatchObject({
      page: 3,
      per_page: 10,
      cargo_num: 'X',
      is_available: false,
      status: ['Leading', 'Losing'],
      auc_type: ['Up', 'Down'],
      load_date_from: '2026-08-01T00:00:00+03:00',
    })
  })
})
