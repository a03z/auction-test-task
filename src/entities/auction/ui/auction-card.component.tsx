import { Badge, Button, Group, Stack, Text } from '@mantine/core'
import { Link } from '@tanstack/react-router'
import type { AuctionListItemVm } from '@/entities/auction/model/mappers'
import {
  STATUS_LABELS,
  TRADING_STATUS_LABELS,
} from '@/shared/lib/labels'

type Props = {
  item: AuctionListItemVm
  onIntent?: (uuid: string) => void
  onCancelIntent?: (uuid: string) => void
}

const STATUS_COLOR: Record<string, string> = {
  Auction: 'guide',
  Planning: 'blue',
  Stopped: 'yellow',
  Finished: 'gray',
  Canceled: 'red',
  DeterminateWinner: 'guide',
  WaitDeal: 'cyan',
  InProgress: 'guide',
  Unknown: 'gray',
}

const TRADING_COLOR: Record<string, string> = {
  Leading: 'signal',
  Winner: 'green',
  Losing: 'orange',
  Confirmed: 'guide',
  NotParticipating: 'gray',
  Unknown: 'gray',
}

function splitRoute(label: string): [string, string] {
  const parts = label.split(' → ')
  return [parts[0] ?? '—', parts[1] ?? '—']
}

export function AuctionCardComponent({ item, onIntent, onCancelIntent }: Props) {
  const action = item.primaryAction
  const [loadCity, unloadCity] = splitRoute(item.routeLabel)

  return (
    <article
      className="auction-card"
      onMouseEnter={() => onIntent?.(item.uuid)}
      onMouseLeave={() => onCancelIntent?.(item.uuid)}
      onFocus={() => onIntent?.(item.uuid)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          onCancelIntent?.(item.uuid)
        }
      }}
    >
      <div className="waybill-stub" aria-hidden>
        {item.cargo_num}
      </div>
      <div className="waybill-body">
        <Stack gap="sm">
          <Group justify="space-between" align="flex-start" wrap="nowrap">
            <div>
              <div className="waybill-num">{item.cargo_num}</div>
              <Text size="sm" c="dimmed" mt={4}>
                {item.cargo_name} · {item.body_type}
              </Text>
            </div>
            <Badge variant="outline" color="guide">
              {item.auc_type}
            </Badge>
          </Group>

          <Group gap={6} wrap="wrap">
            <Badge variant="light" color={STATUS_COLOR[item.status] ?? 'gray'}>
              {STATUS_LABELS[item.status] ?? item.status}
            </Badge>
            <Badge
              variant="outline"
              color={TRADING_COLOR[item.trading_status] ?? 'gray'}
            >
              {TRADING_STATUS_LABELS[item.trading_status] ?? item.trading_status}
            </Badge>
            {item.is_bidder && (
              <Badge variant="dot" color="signal">
                моя ставка
              </Badge>
            )}
          </Group>

          <div className="route-lane" aria-label={item.routeLabel}>
            <span className="route-city">{loadCity}</span>
            <span className="route-dash" aria-hidden />
            <span className="route-city" data-end="true">
              {unloadCity}
            </span>
          </div>
          <Text size="sm" c="dimmed">
            {item.load_date} → {item.unload_date} · {item.cargo_weight} т /{' '}
            {item.cargo_volume} м³
          </Text>

          <Group justify="space-between" align="flex-end">
            <div>
              <div className="price-label">Текущая цена</div>
              <Text className="price-emphasis" size="xl" mt={2}>
                {item.priceLabel}
              </Text>
            </div>
            <Text size="xs" c="dimmed" ff="monospace">
              за км {item.pricePerKmLabel}
            </Text>
          </Group>
        </Stack>

        <Group gap="xs" mt={4}>
          <Link
            to="/auctions/$auctionUuid"
            params={{ auctionUuid: item.uuid }}
            search={{}}
          >
            <Button variant="default" size="sm">
              Открыть
            </Button>
          </Link>
          {action.kind === 'place_bet' || action.kind === 'edit_bet' ? (
            <Link
              to="/auctions/$auctionUuid"
              params={{ auctionUuid: item.uuid }}
              search={{ bet: true }}
            >
              <Button size="sm" color="signal">
                {action.label}
              </Button>
            </Link>
          ) : action.kind === 'view_bets' ? (
            <Link
              to="/auctions/$auctionUuid"
              params={{ auctionUuid: item.uuid }}
              search={{ tab: 'bets' }}
            >
              <Button size="sm" variant="light" color="signal">
                {action.label}
              </Button>
            </Link>
          ) : (
            <Button disabled size="sm">
              {action.label}
            </Button>
          )}
        </Group>
      </div>
    </article>
  )
}
