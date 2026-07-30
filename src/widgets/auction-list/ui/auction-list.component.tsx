import {
  Alert,
  Center,
  Group,
  Pagination,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
} from '@mantine/core'
import { AuctionCardComponent } from '@/entities/auction/ui/auction-card.component'
import { mapListItemVm } from '@/entities/auction/model/mappers'
import type { AuctionListResponseBase } from '@/shared/api/types'

type Props = {
  data?: AuctionListResponseBase
  isLoading: boolean
  isError: boolean
  errorMessage?: string
  page: number
  onPageChange: (page: number) => void
  onIntent: (uuid: string) => void
  onCancelIntent: (uuid: string) => void
}

export function AuctionListComponent({
  data,
  isLoading,
  isError,
  errorMessage,
  page,
  onPageChange,
  onIntent,
  onCancelIntent,
}: Props) {
  if (isLoading) {
    return (
      <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} height={240} radius="sm" />
        ))}
      </SimpleGrid>
    )
  }

  if (isError) {
    return (
      <Alert color="red" title="Список не загрузился" radius="sm">
        {errorMessage ?? 'Проверьте соединение и обновите страницу'}
      </Alert>
    )
  }

  if (!data?.data.length) {
    return (
      <Center className="empty-board">
        <Stack align="center" gap={6}>
          <Text fw={700}>По этим условиям рейсов нет</Text>
          <Text c="dimmed" size="sm">
            Сбросьте фильтры или измените город и даты
          </Text>
        </Stack>
      </Center>
    )
  }

  return (
    <Stack gap="lg">
      <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
        {data.data.map((item) => (
          <AuctionCardComponent
            key={item.main.order_uid}
            item={mapListItemVm(item)}
            onIntent={onIntent}
            onCancelIntent={onCancelIntent}
          />
        ))}
      </SimpleGrid>
      <Group justify="center">
        <Pagination
          value={page}
          onChange={onPageChange}
          total={Math.max(1, data.meta.last_page)}
          color="signal"
          radius="sm"
        />
      </Group>
    </Stack>
  )
}
