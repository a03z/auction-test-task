import { Alert, Paper, Skeleton, Stack, Tabs } from '@mantine/core'
import { getRouteApi } from '@tanstack/react-router'
import {
  useAuctionBetsQuery,
  useAuctionDetailQuery,
} from '@/entities/auction/api/queries'
import { AuctionDetailComponent } from '@/entities/auction/ui/auction-detail.component'
import { BetsTableComponent } from '@/widgets/bets-table/ui/bets-table.component'

const routeApi = getRouteApi('/auctions/$auctionUuid')

export function AuctionDetailPageComponent() {
  const { auctionUuid } = routeApi.useParams()
  const { tab } = routeApi.useSearch()
  const navigate = routeApi.useNavigate()
  const detailQuery = useAuctionDetailQuery(auctionUuid)
  const betsQuery = useAuctionBetsQuery(auctionUuid)

  const openBetModal = () => {
    void navigate({
      search: (prev) => ({ ...prev, bet: true }),
    })
  }

  if (detailQuery.isLoading) {
    return <Skeleton height={360} radius="md" />
  }

  if (detailQuery.isError || !detailQuery.data) {
    return (
      <Alert color="red" title="Ошибка" radius="md">
        {detailQuery.error?.message ?? 'Аукцион не найден'}
      </Alert>
    )
  }

  const hideHistory =
    detailQuery.data.hide_bets_history ??
    detailQuery.data.trading.hide_bets_history

  return (
    <Stack gap="md">
      <Tabs
        value={tab ?? 'overview'}
        onChange={(v) =>
          void navigate({
            search: (prev) => ({
              ...prev,
              tab: v === 'overview' ? undefined : (v as 'bets'),
            }),
          })
        }
        color="signal"
      >
        <Tabs.List>
          <Tabs.Tab value="overview">Обзор</Tabs.Tab>
          <Tabs.Tab value="bets">Ставки</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="overview" pt="md">
          <AuctionDetailComponent
            detail={detailQuery.data}
            onPlaceBet={openBetModal}
          />
        </Tabs.Panel>
        <Tabs.Panel value="bets" pt="md">
          <Paper
            p="md"
            radius="sm"
            style={{
              background: 'var(--app-surface)',
              border: '1px solid var(--app-line)',
            }}
          >
            <BetsTableComponent
              data={betsQuery.data}
              isLoading={betsQuery.isLoading}
              isError={betsQuery.isError}
              hidden={hideHistory}
            />
          </Paper>
        </Tabs.Panel>
      </Tabs>
    </Stack>
  )
}
