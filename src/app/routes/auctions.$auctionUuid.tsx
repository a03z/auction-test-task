import { Outlet, createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { useAuctionDetailQuery } from '@/entities/auction/api/queries'
import { PlaceBetModalComponent } from '@/features/place-bet/ui/place-bet-modal.component'

const searchSchema = z.object({
  tab: z.enum(['overview', 'bets']).optional().catch(undefined),
  bet: z
    .union([
      z.boolean(),
      z.literal('true'),
      z.literal('1'),
      z.literal('false'),
      z.literal('0'),
    ])
    .optional()
    .transform((v) =>
      v === true || v === 'true' || v === '1' ? true : undefined,
    )
    .catch(undefined),
})

export const Route = createFileRoute('/auctions/$auctionUuid')({
  validateSearch: (s) => searchSchema.parse(s),
  component: AuctionUuidLayout,
})

function AuctionUuidLayout() {
  const { auctionUuid } = Route.useParams()
  const { bet } = Route.useSearch()
  const navigate = Route.useNavigate()
  const detailQuery = useAuctionDetailQuery(auctionUuid)

  const closeBetModal = () => {
    void navigate({
      search: (prev) => ({ ...prev, bet: undefined }),
    })
  }

  return (
    <>
      <Outlet />
      {detailQuery.data && (
        <PlaceBetModalComponent
          opened={Boolean(bet)}
          onClose={closeBetModal}
          detail={detailQuery.data}
        />
      )}
    </>
  )
}
