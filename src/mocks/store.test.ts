import { describe, expect, it, beforeEach } from 'vitest'
import { OWN_ORG, store } from '@/mocks/store'

function findShow(
  pred: (a: NonNullable<ReturnType<typeof store.getByUuid>>) => boolean,
) {
  const { data } = store.list({ page: 1, per_page: 100 })
  for (const item of data) {
    const full = store.getByUuid(item.main.order_uid)
    if (full && pred(full)) return full
  }
  throw new Error('auction not found')
}

describe('store.setBet', () => {
  beforeEach(() => store.reset())

  it('allows improving an Up auction bet at available', () => {
    const up = findShow(
      (a) => a.main.auc_type === 'Up' && a.trading.is_bidder && a.trading.can_set_bet,
    )
    const price = up.trading.price.available!
    const bet = store.setBet(up.main.order_uid, price)
    expect(bet.price_with_vat).toBe(price)
    expect(store.getByUuid(up.main.order_uid)?.trading.status_mobile).toBe('Leading')
    expect(store.getByUuid(up.main.order_uid)?.trading.your.last_bet).toBe(price)
  })

  it('allows improving a Down auction bet at available', () => {
    const down = findShow(
      (a) =>
        a.main.auc_type === 'Down' && a.trading.is_bidder && a.trading.can_set_bet,
    )
    const price = down.trading.price.available!
    const bet = store.setBet(down.main.order_uid, price)
    expect(bet.price_with_vat).toBe(price)
    expect(store.getByUuid(down.main.order_uid)?.trading.your.last_bet).toBe(price)
  })

  it('allows first bet at max when there are no competitors', () => {
    const fresh = findShow(
      (a) =>
        a.trading.can_set_bet &&
        !a.trading.is_bidder &&
        !a.hide_bets_history &&
        !a.trading.hide_bets_history &&
        store.getBets(a.main.order_uid).bets.length === 0,
    )
    const price = fresh.trading.price.max!
    const bet = store.setBet(fresh.main.order_uid, price)
    expect(bet.organization_id).toBe(OWN_ORG.organization_id)
    expect(store.getByUuid(fresh.main.order_uid)?.trading.is_bidder).toBe(true)
  })

  it('rejects Up bet below competitor floor', () => {
    const up = findShow(
      (a) => a.main.auc_type === 'Up' && a.trading.is_bidder && a.trading.can_set_bet,
    )
    expect(() => store.setBet(up.main.order_uid, 82000)).toThrow('VALIDATION')
  })

  it('ranks own org as place 1 after first bet', () => {
    const fresh = findShow(
      (a) =>
        a.trading.can_set_bet &&
        !a.trading.is_bidder &&
        !a.hide_bets_history &&
        !a.trading.hide_bets_history &&
        store.getBets(a.main.order_uid).bets.length === 0,
    )
    store.setBet(fresh.main.order_uid, fresh.trading.price.max!)
    const bets = store.getBets(fresh.main.order_uid).bets
    expect(bets[0]?.organization_name).toBe(OWN_ORG.organization_name)
    expect(bets[0]?.place).toBe(1)
    expect(store.getByUuid(fresh.main.order_uid)?.trading.status_mobile).toBe(
      'Leading',
    )
  })
})
