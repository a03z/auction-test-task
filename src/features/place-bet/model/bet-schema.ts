import { z } from 'zod'
import type { AuctionType } from '@/shared/api/types'

function definedNums(values: Array<number | null | undefined>): number[] {
  return values.filter((n): n is number => n != null && Number.isFinite(n))
}

/** Bounds for the bet input. Up/Down also respect `available` (competitor step). */
export function betInputBounds(opts: {
  aucType?: AuctionType | null
  current?: number | null
  available?: number | null
  min?: number | null
  max?: number | null
}): { min?: number; max?: number } {
  if (opts.aucType === 'Down') {
    const caps = definedNums([opts.current, opts.available, opts.max])
    return {
      min: opts.min ?? undefined,
      max: caps.length ? Math.min(...caps) : undefined,
    }
  }
  if (opts.aucType === 'Up') {
    const floors = definedNums([opts.current, opts.available, opts.min])
    return {
      min: floors.length ? Math.max(...floors) : undefined,
      max: opts.max ?? undefined,
    }
  }
  // Request / FixPrice / Unknown: API min/max only (no current/available clamp)
  return {
    min: opts.min ?? undefined,
    max: opts.max ?? undefined,
  }
}

export function createBetSchema(opts: {
  min?: number | null
  max?: number | null
  step?: number | null
  aucType?: AuctionType | null
  current?: number | null
  available?: number | null
}) {
  const bounds = betInputBounds({
    aucType: opts.aucType,
    current: opts.current,
    available: opts.available,
    min: opts.min,
    max: opts.max,
  })

  return z.object({
    price: z
      .number({ invalid_type_error: 'Укажите цену', required_error: 'Укажите цену' })
      .positive('Цена должна быть больше 0')
      .superRefine((value, ctx) => {
        if (bounds.min != null && value < bounds.min) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `Минимум ${bounds.min}`,
          })
        }
        if (bounds.max != null && value > bounds.max) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `Максимум ${bounds.max}`,
          })
        }
        if (
          opts.step != null &&
          opts.step > 0 &&
          Math.round(value * 100) % Math.round(opts.step * 100) !== 0
        ) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `Шаг ставки ${opts.step}`,
          })
        }
      }),
  })
}

export type BetFormValues = z.infer<ReturnType<typeof createBetSchema>>

export function defaultBetPrice(opts: {
  available?: number | null
  own?: number | null
  min?: number | null
  max?: number | null
  current?: number | null
  aucType?: AuctionType | null
}): number | undefined {
  const bounds = betInputBounds(opts)
  if (opts.available != null) {
    if (bounds.min != null && opts.available < bounds.min) return bounds.min
    if (bounds.max != null && opts.available > bounds.max) return bounds.max
    return opts.available
  }
  if (opts.own != null) return opts.own
  if (opts.aucType === 'Up') return bounds.min ?? bounds.max
  if (opts.aucType === 'Down') return bounds.max ?? bounds.min
  return bounds.min ?? bounds.max
}
