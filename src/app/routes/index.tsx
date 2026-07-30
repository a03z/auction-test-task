import { createFileRoute } from '@tanstack/react-router'
import { parseAuctionSearch } from '@/features/sync-filters/model/search-params'
import { AuctionsListPageComponent } from '@/pages/auctions-list/ui/auctions-list-page.component'

export const Route = createFileRoute('/')({
  validateSearch: (search) => parseAuctionSearch(search),
  component: AuctionsListPageComponent,
})
