import type {
  AuctionListItem,
  AuctionListRequest,
  AuctionShowResponse,
  AuctionStatus,
  AuctionType,
  BetItem,
  BetListResponse,
  TradingStatus,
  TradingStatusList,
} from '@/shared/api/types'

export const OWN_ORG = {
  organization_id: 9001,
  organization_inn: '7701234567',
  organization_name: 'ООО «Моя Логистика»',
  subscriber_id: 9001,
  contact_name: 'Иван Петров',
  contact_phone: '+7 (495) 100-20-30',
}

export const CITIES = [
  { id: 'msk', name: 'Москва' },
  { id: 'spb', name: 'Санкт-Петербург' },
  { id: 'kzn', name: 'Казань' },
  { id: 'nsb', name: 'Новосибирск' },
  { id: 'ekb', name: 'Екатеринбург' },
  { id: 'nn', name: 'Нижний Новгород' },
  { id: 'smr', name: 'Самара' },
  { id: 'rst', name: 'Ростов-на-Дону' },
]

type StoredAuction = AuctionShowResponse & {
  /** list-only extras projected in toListItem */
  list: {
    price_per_km: number | null
    priority_sort: number
    is_assembly: boolean
    is_hide_organization: boolean
    is_available: boolean
    is_accredited: boolean
    cargo_name: string
    cargo_weight: number
    cargo_volume: number
  }
}

const TYPES: AuctionType[] = ['Request', 'Up', 'Down', 'FixPrice']
const STATUSES: AuctionStatus[] = [
  'Auction',
  'Auction',
  'Planning',
  'Finished',
  'Stopped',
]

function uid(n: number): string {
  return `550e8400-e29b-41d4-a716-${String(n).padStart(12, '0')}`
}

function isoDay(day: number): string {
  return `2026-08-${String(day).padStart(2, '0')}T10:00:00+03:00`
}

function makeAuction(n: number, patch?: Partial<StoredAuction>): StoredAuction {
  const load = CITIES[n % CITIES.length]!
  const unload = CITIES[(n + 3) % CITIES.length]!
  const auc_type = TYPES[n % TYPES.length]!
  const status = STATUSES[n % STATUSES.length]!
  const price = 80000 + n * 3500
  const step = 500
  const lowerIsBetter = auc_type === 'Down'
  const higherIsBetter = auc_type === 'Up'
  const available = lowerIsBetter
    ? price - step
    : higherIsBetter
      ? price + step
      : price
  const order_uid = uid(n)
  const day = (n % 27) + 1

  const base: StoredAuction = {
    main: {
      id: n,
      cargo_num: `CRG-${1000 + n}`,
      cargo_date: isoDay(day),
      created_at: isoDay(Math.max(1, day - 2)),
      order_uid,
      auc_type,
    },
    organizer: {
      subscriber_id: 10,
      organization_id: 100,
      subscriber_code: 'ORG',
      infobase_code: 'IB1',
      organization_name: 'АО «Грузовой Портал»',
      organization_inn: '7700000000',
      organization_kpp: '770001001',
    },
    contacts: [
      {
        name: 'Иван Петров',
        phone: '+7 (495) 100-20-30',
        work_phone: null,
        uid: null,
        email: 'ivan@cargo.example',
      },
    ],
    cargo: {
      price: String(price),
      currency: 643,
      is_international: false,
      distance: 800,
      truck_count: 1,
      body_type: ['тент', 'реф', 'бортовой'][n % 3]!,
      temp_from: null,
      temp_to: null,
      conics: null,
      belts: null,
      adr: null,
      coupling: false,
      air_pass: false,
      low_loader: false,
      additional_load: false,
      containered: false,
      container_type: null,
      container_size: null,
      loading_types: { side: true, top: false, rear: true, full: false },
      docs: { tir: false, cmr: true, t1: false, med: false },
      car: {
        type: 'фура',
        weight: 20,
        volume: 82,
        width: 2.4,
        length: 13.6,
        height: 2.7,
      },
    },
    trading: {
      status,
      status_mobile: 'NotParticipating',
      start_time: isoDay(day),
      stop_time: isoDay(day + 1),
      bid_measurement_type: 'PerRoute',
      can_set_bet: status === 'Auction' || status === 'Planning',
      allow_counter_bets: false,
      hide_bets_history: false,
      hide_places: false,
      no_view_cargo_price: false,
      hide_points_address_and_contacts: false,
      is_bidder: false,
      is_favorite: false,
      is_last_bet_with_vat: true,
      red_bet_with_vat: false,
      red_bet_no_vat: false,
      send_deal_before_load: false,
      chat_id: null,
      price: {
        start: price,
        start_no_vat: Math.round(price / 1.2),
        current: price,
        current_no_vat: Math.round(price / 1.2),
        available,
        available_no_vat: Math.round(available / 1.2),
        min: lowerIsBetter ? Math.max(price - 20000, step) : higherIsBetter ? price : Math.max(price - 20000, step),
        min_no_vat: null,
        max: lowerIsBetter ? price : higherIsBetter ? price + 100000 : price + 100000,
        max_no_vat: null,
        step,
        step_no_vat: Math.round(step / 1.2),
        price_per_km: Math.round(price / 800),
      },
      your: {
        bet: false,
        last_bet: null,
        last_bet_with_vat: null,
        win: false,
      },
      settings: {
        prolong_after_bet: null,
        winner_confirm: null,
        winner_counter_mode: null,
        transmission_time_in: null,
        coefficient: null,
      },
    },
    payment: {
      condition: 'Оплата по оригиналам в течение 15 банковских дней',
      condition_predefined: null,
      form: 'безналичный',
      delay: 15,
      delay_type: 'WorkDays',
      currency_code: '643',
      prepay: null,
    },
    assembly: { num: null, date: null },
    routes: [
      {
        row_num: 1,
        op_type: 'Loading',
        start_date: isoDay(day),
        end_date: isoDay(day),
        comment: null,
        contractor: 'Склад А',
        contractor_inn: '7701111111',
        location: {
          city_name: load.name,
          city_full_name: load.name,
          loading_address: `ул. Складская, ${n}`,
          city_gc_id: n,
          lon: 37.6,
          lat: 55.7,
        },
        cargo: {
          name: ['Металлопрокат', 'Продукты', 'Оборудование', 'Стройматериалы'][
            n % 4
          ]!,
          package_name: 'паллета',
          weight: String(10 + (n % 20)),
          volume: String(20 + (n % 40)),
          length: '1',
          width: '1',
          height: '1',
          oversized: false,
          package_amount: 10,
        },
        contact: { name: 'Кладовщик', phone: '+7 900 000-00-00' },
      },
      {
        row_num: 2,
        op_type: 'Unloading',
        start_date: isoDay(day + 2),
        end_date: isoDay(day + 2),
        comment: null,
        contractor: 'Склад Б',
        contractor_inn: '7702222222',
        location: {
          city_name: unload.name,
          city_full_name: unload.name,
          loading_address: `пр. Логистов, ${n + 10}`,
          city_gc_id: n + 100,
          lon: 49.1,
          lat: 55.8,
        },
        cargo: {
          name: ['Металлопрокат', 'Продукты', 'Оборудование', 'Стройматериалы'][
            n % 4
          ]!,
          package_name: 'паллета',
          weight: String(10 + (n % 20)),
          volume: String(20 + (n % 40)),
          length: '1',
          width: '1',
          height: '1',
          oversized: false,
          package_amount: 10,
        },
        contact: { name: 'Приёмка', phone: '+7 900 000-00-01' },
      },
    ],
    admitted_organizations: [],
    hide_bets_history: false,
    list: {
      price_per_km: Math.round(price / 800),
      priority_sort: n,
      is_assembly: false,
      is_hide_organization: false,
      is_available: status === 'Auction' || status === 'Planning',
      is_accredited: true,
      cargo_name: ['Металлопрокат', 'Продукты', 'Оборудование', 'Стройматериалы'][
        n % 4
      ]!,
      cargo_weight: 10 + (n % 20),
      cargo_volume: 20 + (n % 40),
    },
  }

  return deepMerge(base, patch ?? {})
}

function deepMerge<T>(base: T, patch: Partial<T>): T {
  const out = { ...base } as Record<string, unknown>
  for (const [k, v] of Object.entries(patch as Record<string, unknown>)) {
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      out[k] = deepMerge(
        (base as Record<string, unknown>)[k] as object,
        v as object,
      )
    } else if (v !== undefined) {
      out[k] = v
    }
  }
  return out as T
}

function seedAuctions(): StoredAuction[] {
  const list = Array.from({ length: 18 }, (_, i) => makeAuction(i + 1))

  // Up, leading
  list[0] = makeAuction(1, {
    trading: {
      ...makeAuction(1).trading,
      status: 'Auction',
      status_mobile: 'Leading',
      can_set_bet: true,
      is_bidder: true,
      price: {
        ...makeAuction(1).trading.price,
        current: 86000,
        current_no_vat: Math.round(86000 / 1.2),
        available: 86500,
        available_no_vat: Math.round(86500 / 1.2),
        min: 83500,
        max: 200000,
      },
      your: {
        bet: true,
        last_bet: 86000,
        last_bet_with_vat: 86000,
        win: false,
      },
    },
    list: { ...makeAuction(1).list, is_available: true },
  })

  // Down, losing
  list[1] = makeAuction(2, {
    trading: {
      ...makeAuction(2).trading,
      status: 'Auction',
      status_mobile: 'Losing',
      can_set_bet: true,
      is_bidder: true,
      price: {
        ...makeAuction(2).trading.price,
        current: 87000,
        current_no_vat: Math.round(87000 / 1.2),
        available: 86500,
        available_no_vat: Math.round(86500 / 1.2),
        min: 67000,
        max: 87000,
      },
      your: {
        bet: true,
        last_bet: 90000,
        last_bet_with_vat: 90000,
        win: false,
      },
    },
  })

  // Finished winner, cannot bet
  list[2] = makeAuction(3, {
    trading: {
      ...makeAuction(3).trading,
      status: 'Finished',
      status_mobile: 'Winner',
      can_set_bet: false,
      is_bidder: true,
      your: {
        bet: true,
        last_bet: 75000,
        last_bet_with_vat: 75000,
        win: true,
      },
      price: {
        ...makeAuction(3).trading.price,
        current: 75000,
        current_no_vat: Math.round(75000 / 1.2),
      },
    },
    list: { ...makeAuction(3).list, is_available: false },
  })

  // Hidden bets + contacts
  list[3] = makeAuction(4, {
    hide_bets_history: true,
    contacts: [],
    trading: {
      ...makeAuction(4).trading,
      hide_bets_history: true,
      hide_points_address_and_contacts: true,
      status: 'Auction',
      can_set_bet: true,
    },
    routes: makeAuction(4).routes.map((r) => ({
      ...r,
      location: { ...r.location, loading_address: '' },
      contact: { name: '', phone: '' },
    })),
  })

  // Price hidden
  list[4] = makeAuction(5, {
    trading: {
      ...makeAuction(5).trading,
      no_view_cargo_price: true,
      status: 'Auction',
      can_set_bet: true,
      price: {
        ...makeAuction(5).trading.price,
        current: null,
        current_no_vat: null,
        available: null,
        available_no_vat: null,
        price_per_km: 0,
      },
    },
    list: { ...makeAuction(5).list, price_per_km: null },
  })

  // Empty bets
  list[5] = makeAuction(6, {
    trading: {
      ...makeAuction(6).trading,
      status: 'Auction',
      status_mobile: 'NotParticipating',
      can_set_bet: true,
      is_bidder: false,
    },
  })

  return list
}

function bet(
  id: number,
  auctionId: number,
  price: number,
  org: {
    organization_id: number
    organization_inn: string
    organization_name: string
    subscriber_id: number
    contact_name: string
    contact_phone: string
  },
  extra: Partial<BetItem> = {},
): BetItem {
  return {
    id,
    created_at: '2026-07-28T10:00:00+03:00',
    auction_id: auctionId,
    subscriber_id: org.subscriber_id,
    contact_name: org.contact_name,
    contact_phone: org.contact_phone,
    price_with_vat: price,
    price_no_vat: Math.round(price / 1.2),
    organization_id: org.organization_id,
    organization_inn: org.organization_inn,
    organization_name: org.organization_name,
    transporter_comment: null,
    is_rejected: false,
    is_counter: false,
    place: 1,
    is_win: false,
    run_number: 1,
    cancel_reason: '',
    price_info: {
      price_with_vat: price,
      price_no_vat: Math.round(price / 1.2),
      payment_type: null,
      vat_rate: '20',
    },
    ...extra,
  }
}

function seedBets(auctions: StoredAuction[]): Record<string, BetItem[]> {
  const out: Record<string, BetItem[]> = {}
  for (const a of auctions) out[a.main.order_uid] = []

  const a0 = auctions[0]!
  out[a0.main.order_uid] = [
    bet(100, a0.main.id, 86000, OWN_ORG, { place: 1 }),
    bet(
      101,
      a0.main.id,
      83000,
      {
        organization_id: 2,
        organization_inn: '7702000000',
        organization_name: 'ООО «СеверТранс»',
        subscriber_id: 2,
        contact_name: 'Сидоров',
        contact_phone: '+7 900 111-11-11',
      },
      { place: 2 },
    ),
  ]

  const a1 = auctions[1]!
  out[a1.main.order_uid] = [
    bet(
      110,
      a1.main.id,
      87000,
      {
        organization_id: 3,
        organization_inn: '7703000000',
        organization_name: 'ООО «ЮгКарго»',
        subscriber_id: 3,
        contact_name: 'Козлов',
        contact_phone: '+7 900 222-22-22',
      },
      { place: 1 },
    ),
    bet(111, a1.main.id, 90000, OWN_ORG, { place: 2 }),
  ]

  const a2 = auctions[2]!
  out[a2.main.order_uid] = [
    bet(120, a2.main.id, 75000, OWN_ORG, { place: 1, is_win: true }),
    bet(
      121,
      a2.main.id,
      78000,
      {
        organization_id: 4,
        organization_inn: '7704000000',
        organization_name: 'ИП Сидоров',
        subscriber_id: 4,
        contact_name: 'Сидоров',
        contact_phone: '+7 900 333-33-33',
      },
      {
        place: 2,
        is_rejected: true,
        cancel_reason: 'Отозвана перевозчиком',
      },
    ),
  ]

  for (const a of auctions.slice(6)) {
    out[a.main.order_uid] = [
      bet(
        200 + a.main.id,
        a.main.id,
        a.trading.price.current ?? 90000,
        {
          organization_id: 5,
          organization_inn: '7705000000',
          organization_name: 'ООО «Конкурент»',
          subscriber_id: 5,
          contact_name: 'Конкурент',
          contact_phone: '+7 900 444-44-44',
        },
        { place: 1 },
      ),
    ]
  }

  return out
}

let auctions = seedAuctions()
let betsByUid = seedBets(auctions)
let betIdSeq = 1000

function lowerIsBetter(type: AuctionType): boolean {
  return type === 'Down'
}

function higherIsBetter(type: AuctionType): boolean {
  return type === 'Up'
}

function isDirectionalAuction(type: AuctionType): boolean {
  return type === 'Up' || type === 'Down'
}

function rankBets(items: BetItem[], type: AuctionType): BetItem[] {
  const active = items.filter((b) => !b.is_rejected)
  const rejected = items.filter((b) => b.is_rejected)
  const sorted = [...active].sort((a, b) => {
    if (higherIsBetter(type)) return b.price_with_vat - a.price_with_vat
    // Down and non-directional: lower price ranks first
    return a.price_with_vat - b.price_with_vat
  })
  return [
    ...sorted.map((b, i) => ({ ...b, place: i + 1 })),
    ...rejected.map((b) => ({ ...b, place: null })),
  ]
}

function matches(a: StoredAuction, body: AuctionListRequest): boolean {
  if (
    body.cargo_num &&
    !a.main.cargo_num.toLowerCase().includes(body.cargo_num.toLowerCase())
  )
    return false
  if (body.auc_type?.length && !body.auc_type.includes(a.main.auc_type as 'Request' | 'Up' | 'Down' | 'FixPrice'))
    return false
  if (body.status?.length && !body.status.includes(a.trading.status_mobile as TradingStatus))
    return false
  if (body.load_city && a.routes.find((r) => r.op_type === 'Loading')?.location.city_name !== body.load_city)
    return false
  if (body.unload_city && a.routes.find((r) => r.op_type === 'Unloading')?.location.city_name !== body.unload_city)
    return false
  if (body.is_available != null && a.list.is_available !== body.is_available)
    return false
  if (body.is_bidder != null && a.trading.is_bidder !== body.is_bidder)
    return false
  const current = a.trading.price.current
  if (body.current_price_from != null && (current == null || current < body.current_price_from))
    return false
  if (body.current_price_to != null && (current == null || current > body.current_price_to))
    return false
  if (body.load_date_from) {
    const load = a.routes.find((r) => r.op_type === 'Loading')?.start_date ?? ''
    if (load < body.load_date_from) return false
  }
  if (body.load_date_to) {
    const load = a.routes.find((r) => r.op_type === 'Loading')?.start_date ?? ''
    if (load > body.load_date_to) return false
  }
  return true
}

export const store = {
  getCities: () => CITIES,
  getByUuid: (uuid: string) => auctions.find((a) => a.main.order_uid === uuid),
  toListItem(a: StoredAuction): AuctionListItem {
    const load = a.routes.find((r) => r.op_type === 'Loading')!
    const unload = a.routes.find((r) => r.op_type === 'Unloading')!
    const hideAddr = a.trading.hide_points_address_and_contacts
    return {
      main: {
        id: a.main.id,
        cargo_num: a.main.cargo_num,
        cargo_date: a.main.cargo_date,
        auc_type: a.main.auc_type,
        order_uid: a.main.order_uid,
        created_at: a.main.created_at,
        priority_sort: a.list.priority_sort,
        is_assembly: a.list.is_assembly,
        price_per_km: a.trading.no_view_cargo_price ? null : a.list.price_per_km,
      },
      organizer: {
        subscriber_id: a.organizer.subscriber_id,
        organization_id: a.organizer.organization_id,
        organization_name: a.organizer.organization_name,
        organization_inn: a.organizer.organization_inn,
        organization_kpp: a.organizer.organization_kpp,
        is_hide_organization: a.list.is_hide_organization,
      },
      route: {
        load: {
          city: load.location.city_name,
          address: hideAddr ? '' : load.location.loading_address,
          date: load.start_date,
          city_gc_id: load.location.city_gc_id,
          points_count: 1,
        },
        unload: {
          city: unload.location.city_name,
          address: hideAddr ? '' : unload.location.loading_address,
          date: unload.start_date,
          city_gc_id: unload.location.city_gc_id,
          points_count: 1,
        },
      },
      cargo: {
        name: a.list.cargo_name,
        body_type: a.cargo.body_type,
        weight: a.list.cargo_weight,
        volume: a.list.cargo_volume,
        truck_count: a.cargo.truck_count,
        is_cargo: true,
        is_international: a.cargo.is_international,
        containered: a.cargo.containered,
        coupling: Boolean(a.cargo.coupling),
        air_pass: Boolean(a.cargo.air_pass),
        low_loader: Boolean(a.cargo.low_loader),
        additional_load: Boolean(a.cargo.additional_load),
        incoterms: '',
        conics: a.cargo.conics ?? 0,
        belts: a.cargo.belts ?? 0,
        adr: a.cargo.adr ?? 0,
        temp_from: a.cargo.temp_from ?? 0,
        temp_to: a.cargo.temp_to ?? 0,
        loading_types: a.cargo.loading_types,
        docs: a.cargo.docs,
        car: a.cargo.car,
      },
      trading: {
        status: a.trading.status,
        status_mobile: a.trading.status_mobile as TradingStatusList,
        start_time: a.trading.start_time,
        stop_time: a.trading.stop_time,
        bid_measurement_type: a.trading.bid_measurement_type,
        can_set_bet: a.trading.can_set_bet,
        allow_counter_bets: a.trading.allow_counter_bets,
        hide_points_address_and_contacts: a.trading.hide_points_address_and_contacts,
        direction: '',
        comment: '',
        is_bidder: a.trading.is_bidder,
        is_available: a.list.is_available,
        is_accredited: a.list.is_accredited,
        is_favorite: a.trading.is_favorite,
        price: a.trading.no_view_cargo_price
          ? null
          : a.trading.price.current == null
            ? null
            : {
                start: a.trading.price.start ?? 0,
                current: a.trading.price.current,
                current_no_vat: a.trading.price.current_no_vat ?? 0,
              },
        your: {
          bet: a.trading.your.bet,
          last_bet: a.trading.your.last_bet,
        },
        red_bet_with_vat: a.trading.red_bet_with_vat,
        red_bet_no_vat: a.trading.red_bet_no_vat,
        is_last_bet_with_vat: Boolean(a.trading.is_last_bet_with_vat),
      },
      payment: {
        form: a.payment.form,
        currency_code: a.payment.currency_code,
        consignor: '',
        consignee: '',
      },
    }
  },
  toShow(a: StoredAuction): AuctionShowResponse {
    const hide = a.trading.hide_points_address_and_contacts
    return {
      main: a.main,
      organizer: a.organizer,
      contacts: hide ? [] : a.contacts,
      cargo: a.cargo,
      trading: {
        ...a.trading,
        price: a.trading.no_view_cargo_price
          ? {
              ...a.trading.price,
              current: null,
              current_no_vat: null,
              available: null,
              available_no_vat: null,
              start: null,
              start_no_vat: null,
            }
          : a.trading.price,
      },
      payment: a.payment,
      assembly: a.assembly,
      routes: hide
        ? a.routes.map((r) => ({
            ...r,
            location: { ...r.location, loading_address: '' },
            contact: { name: '', phone: '' },
          }))
        : a.routes,
      admitted_organizations: a.admitted_organizations,
      hide_bets_history: a.hide_bets_history ?? a.trading.hide_bets_history,
    }
  },
  list(body: AuctionListRequest) {
    const page = body.page || 1
    const per_page = body.per_page || 10
    const filtered = auctions.filter((a) => matches(a, body))
    const start = (page - 1) * per_page
    const slice = filtered.slice(start, start + per_page)
    const total = filtered.length
    const last_page = Math.max(1, Math.ceil(total / per_page))
    return {
      data: slice.map(store.toListItem),
      meta: {
        current_page: page,
        from: total === 0 ? 0 : start + 1,
        last_page,
        per_page,
        to: Math.min(start + per_page, total),
        total,
      },
    }
  },
  getBets(uuid: string): BetListResponse {
    const a = store.getByUuid(uuid)
    if (!a) throw new Error('NOT_FOUND')
    if (a.hide_bets_history || a.trading.hide_bets_history) {
      return { bets: [] }
    }
    return { bets: betsByUid[uuid] ?? [] }
  },
  setBet(uuid: string, price: number) {
    const a = store.getByUuid(uuid)
    if (!a) throw new Error('NOT_FOUND')
    if (!a.trading.can_set_bet) throw new Error('FORBIDDEN')

    const p = a.trading.price
    const step = p.step
    const min = p.min
    const max = p.max
    const type = a.main.auc_type
    const errors: { field: string; message: string }[] = []

    if (!(price > 0)) errors.push({ field: 'price', message: 'Цена должна быть больше 0' })
    if (min != null && price < min)
      errors.push({ field: 'price', message: `Минимум ${min}` })
    if (max != null && price > max)
      errors.push({ field: 'price', message: `Максимум ${max}` })
    if (step != null && step > 0 && Math.round(price * 100) % Math.round(step * 100) !== 0)
      errors.push({ field: 'price', message: `Шаг ставки ${step}` })

    const others = (betsByUid[uuid] ?? []).filter(
      (b) => b.organization_id !== OWN_ORG.organization_id && !b.is_rejected,
    )
    if (others.length && step != null && isDirectionalAuction(type)) {
      if (lowerIsBetter(type)) {
        const bestOther = Math.min(...others.map((b) => b.price_with_vat))
        const ceiling = bestOther - step
        if (price > ceiling)
          errors.push({ field: 'price', message: `Нужна ставка не выше ${ceiling}` })
      } else {
        const bestOther = Math.max(...others.map((b) => b.price_with_vat))
        const floor = bestOther + step
        if (price < floor)
          errors.push({ field: 'price', message: `Нужна ставка не ниже ${floor}` })
      }
    } else if (p.current != null && isDirectionalAuction(type)) {
      if (lowerIsBetter(type) && price > p.current)
        errors.push({ field: 'price', message: `Максимум ${p.current}` })
      if (higherIsBetter(type) && price < p.current)
        errors.push({ field: 'price', message: `Минимум ${p.current}` })
    }

    if (errors.length) {
      const err = new Error('VALIDATION') as Error & {
        errors: { field: string; message: string }[]
      }
      err.errors = errors
      throw err
    }

    const own = bet(++betIdSeq, a.main.id, price, OWN_ORG)
    const ranked = rankBets([...others, own], type)
    betsByUid = { ...betsByUid, [uuid]: ranked }

    const best = ranked.find((b) => b.place === 1)!
    const ownRanked = ranked.find((b) => b.organization_id === OWN_ORG.organization_id)!
    const status_mobile: TradingStatus =
      ownRanked.place === 1 ? 'Leading' : 'Losing'
    const nextAvailable =
      step != null && isDirectionalAuction(type)
        ? lowerIsBetter(type)
          ? best.price_with_vat - step
          : best.price_with_vat + step
        : best.price_with_vat

    auctions = auctions.map((item) => {
      if (item.main.order_uid !== uuid) return item
      return {
        ...item,
        trading: {
          ...item.trading,
          status_mobile,
          is_bidder: true,
          your: {
            bet: true,
            last_bet: price,
            last_bet_with_vat: price,
            win: false,
          },
          price: {
            ...item.trading.price,
            current: best.price_with_vat,
            current_no_vat: Math.round(best.price_with_vat / 1.2),
            available: nextAvailable,
            available_no_vat: Math.round(nextAvailable / 1.2),
            max: lowerIsBetter(type)
              ? Math.min(item.trading.price.max ?? nextAvailable, nextAvailable)
              : item.trading.price.max,
            min: higherIsBetter(type)
              ? Math.max(item.trading.price.min ?? best.price_with_vat, best.price_with_vat)
              : item.trading.price.min,
            price_per_km: Math.round(best.price_with_vat / 800),
          },
        },
        list: {
          ...item.list,
          price_per_km: Math.round(best.price_with_vat / 800),
        },
      }
    })

    return ownRanked
  },
  reset() {
    auctions = seedAuctions()
    betsByUid = seedBets(auctions)
    betIdSeq = 1000
  },
}
