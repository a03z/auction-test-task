import { Group, Stack, Text } from '@mantine/core'
import { getRouteApi } from '@tanstack/react-router'
import { useAuctionListQuery, usePrefetchAuction } from '@/entities/auction/api/queries'
import { AuctionFiltersComponent } from '@/widgets/auction-filters/ui/auction-filters.component'
import { AuctionListComponent } from '@/widgets/auction-list/ui/auction-list.component'
import {
  buildListRequest,
  parseAuctionSearch,
  searchParamsToUrl,
  type AuctionSearchParams,
} from '@/features/sync-filters/model/search-params'

const routeApi = getRouteApi('/')

export function AuctionsListPageComponent() {
  const search = routeApi.useSearch()
  const navigate = routeApi.useNavigate()
  const { schedule: prefetch, cancel: cancelPrefetch } = usePrefetchAuction()
  const body = buildListRequest(search)
  const query = useAuctionListQuery(body)

  const setSearch = (next: AuctionSearchParams) => {
    void navigate({
      search: searchParamsToUrl(next) as AuctionSearchParams,
    })
  }

  const total = query.data?.meta.total

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="flex-end" wrap="wrap" gap="sm">
        <div>
          <div className="board-kicker">Доска торгов</div>
          <h1 className="board-title">Открытые рейсы</h1>
          <Text c="dimmed" size="sm" mt={6} maw={420}>
            Найдите маршрут и сделайте ставку, пока торги идут
          </Text>
        </div>
        {total != null && (
          <p className="board-count" style={{ margin: 0 }}>
            в выдаче <strong>{total}</strong>
          </p>
        )}
      </Group>

      <AuctionFiltersComponent
        value={search}
        onChange={setSearch}
        onReset={() => setSearch(parseAuctionSearch({}))}
      />

      <AuctionListComponent
        data={query.data}
        isLoading={query.isLoading}
        isError={query.isError}
        errorMessage={query.error?.message}
        page={search.page}
        onPageChange={(page) => setSearch({ ...search, page })}
        onIntent={prefetch}
        onCancelIntent={cancelPrefetch}
      />
    </Stack>
  )
}
