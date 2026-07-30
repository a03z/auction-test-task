import { describe, expect, it } from 'vitest'
import {
  formatRoute,
  getPrimaryAction,
  mapListItemVm,
} from '@/entities/auction/model/mappers'
import type { AuctionListItem } from '@/shared/api/types'

const baseItem: AuctionListItem = {
  main: {
    id: 1,
    cargo_num: 'CRG-1',
    cargo_date: '2026-08-01T10:00:00+03:00',
    auc_type: 'Down',
    order_uid: '550e8400-e29b-41d4-a716-000000000001',
    created_at: '2026-07-28T10:00:00+03:00',
    priority_sort: 1,
    is_assembly: false,
    price_per_km: 100,
  },
  organizer: {
    subscriber_id: 10,
    organization_id: 100,
    organization_name: 'АО «Грузовой Портал»',
    organization_inn: '7700000000',
    organization_kpp: '770001001',
    is_hide_organization: false,
  },
  route: {
    load: {
      city: 'Москва',
      address: 'ул. 1',
      date: '2026-08-01T10:00:00+03:00',
      city_gc_id: 1,
      points_count: 1,
    },
    unload: {
      city: 'Казань',
      address: 'ул. 2',
      date: '2026-08-03T10:00:00+03:00',
      city_gc_id: 2,
      points_count: 1,
    },
  },
  cargo: {
    name: 'Груз',
    body_type: 'тент',
    weight: 10,
    volume: 20,
    truck_count: 1,
    is_cargo: true,
    is_international: false,
    containered: false,
    coupling: false,
    air_pass: false,
    low_loader: false,
    additional_load: false,
    incoterms: '',
    conics: 0,
    belts: 0,
    adr: 0,
    temp_from: 0,
    temp_to: 0,
    loading_types: { side: true, top: false, rear: true, full: false },
    docs: { tir: false, cmr: true, t1: false, med: false },
    car: null,
  },
  trading: {
    status: 'Auction',
    status_mobile: 'NotParticipating',
    start_time: '2026-08-01T10:00:00+03:00',
    stop_time: '2026-08-02T10:00:00+03:00',
    bid_measurement_type: 'PerRoute',
    can_set_bet: true,
    allow_counter_bets: false,
    hide_points_address_and_contacts: false,
    direction: '',
    comment: '',
    is_bidder: false,
    is_available: true,
    is_accredited: true,
    is_favorite: false,
    price: { start: 100000, current: 100000, current_no_vat: 83333 },
    your: { bet: false, last_bet: null },
    red_bet_with_vat: false,
    red_bet_no_vat: false,
    is_last_bet_with_vat: true,
  },
  payment: {
    form: 'безналичный',
    currency_code: '643',
    consignor: '',
    consignee: '',
  },
}

describe('getPrimaryAction', () => {
  it('offers place bet when allowed and no own bet', () => {
    expect(
      getPrimaryAction({
        can_set_bet: true,
        is_bidder: false,
        hide_bets_history: false,
      }).kind,
    ).toBe('place_bet')
  })

  it('offers edit bet when already bidding', () => {
    expect(
      getPrimaryAction({
        can_set_bet: true,
        is_bidder: true,
        hide_bets_history: false,
      }).kind,
    ).toBe('edit_bet')
  })

  it('offers view bets when cannot bet but history visible', () => {
    expect(
      getPrimaryAction({
        can_set_bet: false,
        is_bidder: false,
        hide_bets_history: false,
      }).kind,
    ).toBe('view_bets')
  })

  it('disables when cannot bet and history hidden', () => {
    expect(
      getPrimaryAction({
        can_set_bet: false,
        is_bidder: false,
        hide_bets_history: true,
      }).kind,
    ).toBe('disabled')
  })
})

describe('mappers', () => {
  it('formats route and money labels', () => {
    expect(formatRoute('A', 'B')).toBe('A → B')
    const vm = mapListItemVm(baseItem)
    expect(vm.routeLabel).toBe('Москва → Казань')
    expect(vm.priceLabel).toContain('100')
    expect(vm.primaryAction.kind).toBe('place_bet')
  })
})
