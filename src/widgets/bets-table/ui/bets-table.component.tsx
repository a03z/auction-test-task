import {
  Alert,
  Badge,
  Group,
  Stack,
  Table,
  Text,
  Title,
} from '@mantine/core'
import { formatMoney, isOwnBet } from '@/entities/auction/model/mappers'
import type { BetListResponse } from '@/shared/api/types'

type Props = {
  data?: BetListResponse
  isLoading: boolean
  isError: boolean
  hidden?: boolean
}

export function BetsTableComponent({
  data,
  isLoading,
  isError,
  hidden,
}: Props) {
  if (isLoading) return <Text c="dimmed">Загрузка ставок…</Text>
  if (isError) {
    return (
      <Alert color="red" title="Ошибка">
        Не удалось загрузить ставки
      </Alert>
    )
  }
  if (hidden) {
    return (
      <Alert color="yellow" title="История скрыта">
        История ставок скрыта организатором (hide_bets_history).
      </Alert>
    )
  }
  if (!data) return null

  if (!data.bets.length) {
    return (
      <Text c="dimmed" py="md">
        Ставок пока нет
      </Text>
    )
  }

  const leader = data.bets.find((b) => b.place === 1)
  const participants = new Set(
    data.bets.filter((b) => !b.is_rejected).map((b) => b.organization_id),
  ).size

  return (
    <Stack>
      <Group justify="space-between">
        <Title order={4}>Ставки</Title>
        <Text size="sm">Участников: {participants}</Text>
      </Group>
      {leader && (
        <Text size="sm">
          Текущий лидер:{' '}
          <Text span fw={700}>
            {leader.organization_name}
          </Text>
          {isOwnBet(leader.organization_id) ? ' (вы)' : ''}
        </Text>
      )}
      <Table striped highlightOnHover withTableBorder>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Место</Table.Th>
            <Table.Th>Перевозчик</Table.Th>
            <Table.Th>С НДС</Table.Th>
            <Table.Th>Без НДС</Table.Th>
            <Table.Th>Флаги</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {data.bets.map((bet) => (
            <Table.Tr
              key={bet.id}
              className={bet.place === 1 ? 'bets-row-leader' : undefined}
            >
              <Table.Td>{bet.place ?? '—'}</Table.Td>
              <Table.Td>
                {bet.organization_name}
                {isOwnBet(bet.organization_id) ? ' (вы)' : ''}
              </Table.Td>
              <Table.Td>{formatMoney(bet.price_with_vat)}</Table.Td>
              <Table.Td>{formatMoney(bet.price_no_vat)}</Table.Td>
              <Table.Td>
                <Group gap={4}>
                  {bet.place === 1 && !bet.is_rejected && (
                    <Badge color="signal" variant="filled">
                      Лидер
                    </Badge>
                  )}
                  {bet.is_win && (
                    <Badge color="green" variant="filled">
                      Победитель
                    </Badge>
                  )}
                  {bet.is_rejected && (
                    <Badge color="red" title={bet.cancel_reason || undefined}>
                      Отменена
                    </Badge>
                  )}
                </Group>
                {bet.is_rejected && bet.cancel_reason && (
                  <Text size="xs" c="dimmed">
                    {bet.cancel_reason}
                  </Text>
                )}
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Stack>
  )
}
