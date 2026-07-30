import { useMemo } from 'react'
import { Alert, Button, NumberInput, Stack, Text } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Controller, useForm } from 'react-hook-form'
import { auctionApi } from '@/entities/auction/api/auction-api'
import { auctionKeys } from '@/entities/auction/api/query-keys'
import { formatMoney } from '@/entities/auction/model/mappers'
import {
  betInputBounds,
  createBetSchema,
  defaultBetPrice,
  type BetFormValues,
} from '@/features/place-bet/model/bet-schema'
import { ApiError } from '@/shared/api/client'
import type { AuctionShowResponse, ValidationProblem } from '@/shared/api/types'

type Props = {
  auctionUuid: string
  detail: AuctionShowResponse
  onSuccess?: () => void
}

function parseNumberInput(v: string | number): number | undefined {
  if (typeof v === 'number') return Number.isFinite(v) ? v : undefined
  const raw = String(v).replace(/\s/g, '').replace(',', '.')
  if (!raw) return undefined
  const n = Number(raw)
  return Number.isFinite(n) ? n : undefined
}

export function PlaceBetFormComponent({
  auctionUuid,
  detail,
  onSuccess,
}: Props) {
  const trading = detail.trading
  const price = trading.price
  const qc = useQueryClient()
  const aucType = detail.main.auc_type
  const directionHint =
    aucType === 'Up'
      ? 'выше — лучше'
      : aucType === 'Down'
        ? 'ниже — лучше'
        : 'по условиям заявки'
  const bounds = useMemo(
    () =>
      betInputBounds({
        aucType,
        current: price.current,
        available: price.available,
        min: price.min,
        max: price.max,
      }),
    [aucType, price.current, price.available, price.min, price.max],
  )

  const schema = useMemo(
    () =>
      createBetSchema({
        min: price.min,
        max: price.max,
        step: price.step,
        aucType,
        current: price.current,
        available: price.available,
      }),
    [price.min, price.max, price.step, price.current, price.available, aucType],
  )

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<BetFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      price: defaultBetPrice({
        available: price.available,
        own: trading.your.last_bet_with_vat ?? trading.your.last_bet,
        min: price.min,
        max: price.max,
        current: price.current,
        aucType,
      }),
    },
  })

  const mutation = useMutation({
    mutationFn: (values: BetFormValues) =>
      auctionApi.setBet(auctionUuid, { price: values.price }),
    onSuccess: async () => {
      await Promise.all([
        qc.refetchQueries({ queryKey: auctionKeys.lists() }),
        qc.refetchQueries({ queryKey: auctionKeys.detail(auctionUuid) }),
        qc.refetchQueries({ queryKey: auctionKeys.bets(auctionUuid) }),
      ])
      notifications.show({
        color: 'green',
        title: 'Ставка принята',
        message: 'Список, детали и ставки обновлены',
      })
      onSuccess?.()
    },
    onError: (err) => {
      if (err instanceof ApiError && err.status === 422) {
        const body = err.body as ValidationProblem
        const priceError = body.errors?.find((e) => e.field === 'price')
        if (priceError) setError('price', { message: priceError.message })
        notifications.show({
          color: 'red',
          title: 'Ошибка валидации',
          message: priceError?.message ?? body.message,
        })
        return
      }
      notifications.show({
        color: 'red',
        title: 'Не удалось сделать ставку',
        message: err instanceof Error ? err.message : 'Ошибка',
      })
    },
  })

  if (!trading.can_set_bet) {
    return (
      <Alert color="yellow" title="Ставка недоступна" radius="md">
        Для этого аукциона установка ставки закрыта.
      </Alert>
    )
  }

  return (
    <form onSubmit={handleSubmit((v) => mutation.mutate(v))}>
      <Stack>
        <Text size="sm">
          Тип: <Text span fw={700}>{detail.main.auc_type}</Text>
          {' · '}
          {directionHint}
        </Text>
        <Text size="sm">
          Рекомендуемая цена: {formatMoney(price.available)}. Шаг:{' '}
          {price.step ?? '—'}
        </Text>
        {trading.your.bet && (
          <Text size="sm" c="dimmed">
            Текущая ваша ставка:{' '}
            {formatMoney(trading.your.last_bet_with_vat ?? trading.your.last_bet)}
          </Text>
        )}
        <Text size="sm" c="dimmed">
          min {bounds.min ?? '—'} · max {bounds.max ?? '—'}
        </Text>
        <Controller
          name="price"
          control={control}
          render={({ field }) => (
            <NumberInput
              label="Цена ставки"
              required
              thousandSeparator=" "
              min={bounds.min}
              max={bounds.max}
              step={price.step ?? undefined}
              clampBehavior="blur"
              allowDecimal={false}
              value={field.value ?? ''}
              onChange={(v) => field.onChange(parseNumberInput(v))}
              onBlur={field.onBlur}
              name={field.name}
              error={errors.price?.message}
            />
          )}
        />
        <Button type="submit" loading={mutation.isPending} color="signal" fullWidth>
          {trading.your.bet ? 'Изменить ставку' : 'Сделать ставку'}
        </Button>
      </Stack>
    </form>
  )
}
