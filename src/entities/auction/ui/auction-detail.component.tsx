import {
  Alert,
  Badge,
  Button,
  Group,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from '@mantine/core'
import { Link } from '@tanstack/react-router'
import { formatDate, formatMoney, mapDetailVm } from '@/entities/auction/model/mappers'
import {
  STATUS_LABELS,
  TRADING_STATUS_LABELS,
} from '@/shared/lib/labels'
import type { AuctionShowResponse } from '@/shared/api/types'

type Props = {
  detail: AuctionShowResponse
  onPlaceBet?: () => void
}

export function AuctionDetailComponent({ detail, onPlaceBet }: Props) {
  const vm = mapDetailVm(detail)
  const t = detail.trading
  const action = vm.primaryAction
  const hideContacts = t.hide_points_address_and_contacts
  const [loadCity, unloadCity] = vm.routeLabel.split(' → ')

  return (
    <Stack gap="md">
      <Group justify="space-between" align="flex-start" wrap="wrap">
        <div>
          <div className="board-kicker">Заявка</div>
          <Title
            order={2}
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              letterSpacing: '0.03em',
              textTransform: 'uppercase',
              fontSize: 'clamp(1.75rem, 3vw, 2.35rem)',
              lineHeight: 1,
            }}
          >
            {detail.main.cargo_num}
          </Title>
          <div className="route-lane" style={{ marginTop: 12, maxWidth: 420 }}>
            <span className="route-city">{loadCity ?? '—'}</span>
            <span className="route-dash" aria-hidden />
            <span className="route-city" data-end="true">
              {unloadCity ?? '—'}
            </span>
          </div>
        </div>
        <Group gap="xs">
          <Badge variant="outline" color="guide">
            {detail.main.auc_type}
          </Badge>
          <Badge color="gray" variant="light">
            {STATUS_LABELS[t.status] ?? t.status}
          </Badge>
          <Badge color="signal" variant="outline">
            {TRADING_STATUS_LABELS[t.status_mobile] ?? t.status_mobile}
          </Badge>
        </Group>
      </Group>

      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
        <div className="detail-section">
          <div className="detail-section-label">Организатор</div>
          <Text fw={600}>{detail.organizer.organization_name}</Text>
          <Text size="sm" c="dimmed">
            ИНН {detail.organizer.organization_inn}
          </Text>
          {hideContacts ? (
            <Alert color="yellow" mt="sm" p="sm">
              Контакты скрыты организатором
            </Alert>
          ) : (
            <Stack gap={4} mt="sm">
              {detail.contacts.length ? (
                detail.contacts.map((c, i) => (
                  <Text key={i} size="sm">
                    {c.name}: {c.phone}
                    {c.email ? ` · ${c.email}` : ''}
                  </Text>
                ))
              ) : (
                <Text size="sm" c="dimmed">
                  Контактов нет
                </Text>
              )}
            </Stack>
          )}
        </div>

        <div className="detail-section">
          <div className="detail-section-label">Торги</div>
          <div className="detail-price-board">
            <div className="price-label">Текущая цена</div>
            <Text className="price-emphasis" size="xl" mt={4}>
              {vm.currentPriceLabel}
            </Text>
            <Text size="sm" mt={8}>
              Доступно к ставке: {vm.availablePriceLabel}
            </Text>
            <Text size="sm" c="dimmed" ff="monospace">
              min {t.price.min ?? '—'} · max {t.price.max ?? '—'} · шаг{' '}
              {t.price.step ?? '—'}
            </Text>
            <Text size="sm" mt={8}>
              Ваша ставка:{' '}
              <Text span fw={700}>
                {vm.ownBetLabel}
              </Text>
            </Text>
          </div>
        </div>

        <div className="detail-section">
          <div className="detail-section-label">Маршрут</div>
          <Stack gap={8}>
            {detail.routes.map((p) => (
              <div key={p.row_num}>
                <Text fw={600} size="sm">
                  {p.op_type === 'Loading' ? 'Погрузка' : 'Выгрузка'} —{' '}
                  {p.location.city_name}
                </Text>
                <Text size="sm" c="dimmed">
                  {[
                    p.location.loading_address || null,
                    formatDate(p.start_date),
                  ]
                    .filter(Boolean)
                    .join(' · ') || 'Адрес скрыт'}
                </Text>
              </div>
            ))}
          </Stack>
        </div>

        <div className="detail-section">
          <div className="detail-section-label">Груз и условия</div>
          <Text fw={600}>
            {vm.cargo_name}: {vm.cargo_weight} т / {vm.cargo_volume} м³ ·{' '}
            {detail.cargo.body_type}
          </Text>
          <Text size="sm" mt={6}>
            {vm.vehicle_requirements}
          </Text>
          <Text size="sm" c="dimmed" mt={8}>
            {vm.payment_terms}
          </Text>
          {!t.no_view_cargo_price && (
            <Text size="sm" c="dimmed" mt={4}>
              Цена груза: {detail.cargo.price} · за км{' '}
              {formatMoney(t.price.price_per_km)}
            </Text>
          )}
        </div>
      </SimpleGrid>

      <Group>
        <Link to="/" search={{ page: 1, per_page: 10 }}>
          <Button variant="default">К доске</Button>
        </Link>
        {action.kind === 'place_bet' || action.kind === 'edit_bet' ? (
          <Button color="signal" onClick={onPlaceBet}>
            {action.label}
          </Button>
        ) : action.kind === 'view_bets' ? (
          <Link
            to="/auctions/$auctionUuid"
            params={{ auctionUuid: detail.main.order_uid }}
            search={{ tab: 'bets' }}
          >
            <Button variant="light" color="signal">
              {action.label}
            </Button>
          </Link>
        ) : (
          <Button disabled>{action.label}</Button>
        )}
      </Group>
    </Stack>
  )
}
