import { describe, expect, it } from 'vitest'
import {
  betInputBounds,
  createBetSchema,
  defaultBetPrice,
} from '@/features/place-bet/model/bet-schema'

describe('betInputBounds', () => {
  it('caps Down max at the tighter of current and available', () => {
    expect(
      betInputBounds({
        aucType: 'Down',
        current: 90000,
        available: 86500,
        min: 50000,
        max: 120000,
      }),
    ).toEqual({ min: 50000, max: 86500 })
  })

  it('floors Up min at the tighter of current and available', () => {
    expect(
      betInputBounds({
        aucType: 'Up',
        current: 80000,
        available: 80500,
        min: 60000,
        max: 200000,
      }),
    ).toEqual({ min: 80500, max: 200000 })
  })

  it('does not clamp Request/FixPrice to current', () => {
    expect(
      betInputBounds({
        aucType: 'FixPrice',
        current: 90000,
        available: 89500,
        min: 50000,
        max: 120000,
      }),
    ).toEqual({ min: 50000, max: 120000 })
  })
})

describe('createBetSchema', () => {
  it('rejects above available on Down', () => {
    const down = createBetSchema({
      min: 50000,
      max: 120000,
      current: 90000,
      available: 86500,
      step: 500,
      aucType: 'Down',
    })
    expect(down.safeParse({ price: 90000 }).success).toBe(false)
    expect(down.safeParse({ price: 86500 }).success).toBe(true)
  })

  it('rejects below available on Up', () => {
    const up = createBetSchema({
      min: 60000,
      max: 200000,
      current: 80000,
      available: 80500,
      step: 500,
      aucType: 'Up',
    })
    expect(up.safeParse({ price: 80000 }).success).toBe(false)
    expect(up.safeParse({ price: 80500 }).success).toBe(true)
  })
})

describe('defaultBetPrice', () => {
  it('prefers available within bounds', () => {
    expect(
      defaultBetPrice({
        available: 86500,
        current: 90000,
        max: 120000,
        aucType: 'Down',
      }),
    ).toBe(86500)
  })
})
