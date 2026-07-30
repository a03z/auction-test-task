import type {
  AuctionListItem,
  AuctionShowResponse,
  AuctionType,
  TradingStatus,
} from '@/shared/api/types'
import { OWN_ORG } from '@/mocks/store'

export type PrimaryAction =
  | { kind: 'place_bet'; label: string; disabled: false }
  | { kind: 'edit_bet'; label: string; disabled: false }
  | { kind: 'view_bets'; label: string; disabled: false }
  | { kind: 'disabled'; label: string; disabled: true }

export function getPrimaryAction(opts: {
  can_set_bet: boolean
  is_bidder: boolean
  hide_bets_history: boolean
}): PrimaryAction {
  if (opts.can_set_bet) {
    return opts.is_bidder
      ? { kind: 'edit_bet', label: 'Изменить ставку', disabled: false }
      : { kind: 'place_bet', label: 'Сделать ставку', disabled: false }
  }
  if (!opts.hide_bets_history) {
    return { kind: 'view_bets', label: 'Смотреть ставки', disabled: false }
  }
  return { kind: 'disabled', label: 'Ставка недоступна', disabled: true }
}

export function formatRoute(load: string, unload: string): string {
  return `${load} → ${unload}`
}

export function formatMoney(value: number | null | undefined): string {
  if (value == null) return '—'
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value.slice(0, 10)
  return d.toLocaleDateString('ru-RU')
}

export function mapListItemVm(item: AuctionListItem) {
  const price = item.trading.price
  return {
    uuid: item.main.order_uid,
    cargo_num: item.main.cargo_num,
    auc_type: item.main.auc_type,
    status: item.trading.status,
    trading_status: item.trading.status_mobile,
    routeLabel: formatRoute(item.route.load.city, item.route.unload.city),
    load_date: formatDate(item.route.load.date),
    unload_date: formatDate(item.route.unload.date),
    cargo_name: item.cargo.name,
    cargo_weight: item.cargo.weight,
    cargo_volume: item.cargo.volume,
    body_type: item.cargo.body_type,
    priceLabel: formatMoney(price?.current),
    pricePerKmLabel: formatMoney(item.main.price_per_km),
    is_bidder: item.trading.is_bidder,
    can_set_bet: item.trading.can_set_bet,
    primaryAction: getPrimaryAction({
      can_set_bet: item.trading.can_set_bet,
      is_bidder: item.trading.is_bidder,
      hide_bets_history: false,
    }),
  }
}

export type AuctionListItemVm = ReturnType<typeof mapListItemVm>

export function mapDetailVm(detail: AuctionShowResponse) {
  const t = detail.trading
  const load = detail.routes.find((r) => r.op_type === 'Loading')
  const unload = detail.routes.find((r) => r.op_type === 'Unloading')
  const cargoName = load?.cargo.name ?? '—'
  const hideHistory = detail.hide_bets_history ?? t.hide_bets_history

  return {
    uuid: detail.main.order_uid,
    cargo_num: detail.main.cargo_num,
    auc_type: detail.main.auc_type as AuctionType,
    status: t.status,
    trading_status: t.status_mobile as TradingStatus,
    routeLabel: formatRoute(
      load?.location.city_name ?? '—',
      unload?.location.city_name ?? '—',
    ),
    organizer: detail.organizer.organization_name,
    cargo_name: cargoName,
    cargo_weight: load?.cargo.weight ?? '—',
    cargo_volume: load?.cargo.volume ?? '—',
    body_type: detail.cargo.body_type,
    vehicle_requirements: detail.cargo.car
      ? `${detail.cargo.car.type}, ${detail.cargo.car.volume} м³`
      : '—',
    payment_terms: detail.payment.condition ?? detail.payment.form,
    currentPriceLabel: t.no_view_cargo_price
      ? 'скрыто'
      : formatMoney(t.price.current),
    availablePriceLabel: formatMoney(t.price.available),
    ownBetLabel: formatMoney(t.your.last_bet_with_vat ?? t.your.last_bet),
    primaryAction: getPrimaryAction({
      can_set_bet: t.can_set_bet,
      is_bidder: t.is_bidder || t.your.bet,
      hide_bets_history: hideHistory,
    }),
  }
}

export function isOwnBet(organizationId: number): boolean {
  return organizationId === OWN_ORG.organization_id
}
