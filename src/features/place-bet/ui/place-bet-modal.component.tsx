import { Modal } from '@mantine/core'
import { PlaceBetFormComponent } from '@/features/place-bet/ui/place-bet-form.component'
import type { AuctionShowResponse } from '@/shared/api/types'

type Props = {
  opened: boolean
  onClose: () => void
  detail: AuctionShowResponse
}

export function PlaceBetModalComponent({ opened, onClose, detail }: Props) {
  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        detail.trading.your.bet
          ? `Изменить ставку · ${detail.main.cargo_num}`
          : `Сделать ставку · ${detail.main.cargo_num}`
      }
      centered
      radius="md"
      size="md"
    >
      <PlaceBetFormComponent
        key={`${detail.main.order_uid}-${detail.trading.your.last_bet ?? 'new'}-${opened}`}
        auctionUuid={detail.main.order_uid}
        detail={detail}
        onSuccess={onClose}
      />
    </Modal>
  )
}
