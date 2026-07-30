import { useEffect, useRef, useState } from 'react'
import {
  Badge,
  Button,
  Checkbox,
  Collapse,
  Group,
  MultiSelect,
  NumberInput,
  Select,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
} from '@mantine/core'
import { DateInput } from '@mantine/dates'
import dayjs from 'dayjs'
import {
  countActiveFilters,
  type AuctionSearchParams,
} from '@/features/sync-filters/model/search-params'
import { useUiStore } from '@/shared/model/ui-store'
import { CITIES } from '@/mocks/store'
import { TRADING_STATUS_LABELS, AUC_TYPE_LABELS } from '@/shared/lib/labels'

type Props = {
  value: AuctionSearchParams
  onChange: (next: AuctionSearchParams) => void
  onReset: () => void
}

/** Matches list `status_mobile` / search-params (без Unknown — не для UI) */
const LIST_TRADING_STATUSES = [
  'NotParticipating',
  'Leading',
  'Losing',
  'Winner',
  'Confirmed',
] as const

const STATUS_OPTIONS = LIST_TRADING_STATUSES.map((value) => ({
  value,
  label: TRADING_STATUS_LABELS[value] ?? value,
}))

const TYPE_OPTIONS = (['Request', 'Up', 'Down', 'FixPrice'] as const).map((v) => ({
  value: v,
  label: AUC_TYPE_LABELS[v] ?? v,
}))

const CARGO_DEBOUNCE_MS = 300

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      className="filters-chevron"
      data-open={open}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
    >
      <path
        d="M6 9l6 6 6-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function AuctionFiltersComponent({ value, onChange, onReset }: Props) {
  const open = useUiStore((s) => s.filtersOpen)
  const toggleFilters = useUiStore((s) => s.toggleFilters)
  const cityOptions = CITIES.map((c) => ({ value: c.name, label: c.name }))
  const active = countActiveFilters(value)
  const [cargoDraft, setCargoDraft] = useState(value.cargo_num ?? '')
  const valueRef = useRef(value)
  const onChangeRef = useRef(onChange)
  valueRef.current = value
  onChangeRef.current = onChange

  useEffect(() => {
    setCargoDraft(value.cargo_num ?? '')
  }, [value.cargo_num])

  useEffect(() => {
    const next = cargoDraft.trim() || undefined
    if (next === valueRef.current.cargo_num) return
    const id = window.setTimeout(() => {
      const current = valueRef.current
      if (next === current.cargo_num) return
      onChangeRef.current({ ...current, cargo_num: next, page: 1 })
    }, CARGO_DEBOUNCE_MS)
    return () => window.clearTimeout(id)
  }, [cargoDraft])

  const patch = (partial: Partial<AuctionSearchParams>) =>
    onChange({ ...value, ...partial, page: 1 })

  return (
    <div className="filters-panel">
      <button
        type="button"
        className="filters-toggle"
        onClick={toggleFilters}
        aria-expanded={open}
      >
        <Group gap="sm">
          <Text fw={700}>Фильтры</Text>
          {active > 0 && (
            <Badge size="sm" variant="filled" color="signal">
              {active}
            </Badge>
          )}
        </Group>
        <Group gap="xs">
          {active > 0 && (
            <Button
              size="compact-sm"
              variant="subtle"
              color="gray"
              onClick={(e) => {
                e.stopPropagation()
                onReset()
              }}
            >
              Сбросить
            </Button>
          )}
          <ChevronIcon open={open} />
        </Group>
      </button>

      <Collapse in={open}>
        <Stack gap="md" p="md" pt="xs" style={{ borderTop: '1px solid var(--app-line)' }}>
          <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="sm">
            <TextInput
              label="Номер заявки"
              placeholder="CRG-1001"
              value={cargoDraft}
              onChange={(e) => setCargoDraft(e.currentTarget.value)}
            />
            <MultiSelect
              label="Мой статус торгов"
              placeholder={value.status?.length ? undefined : 'Любой'}
              clearable
              searchable
              data={STATUS_OPTIONS}
              value={value.status ?? []}
              onChange={(v) =>
                patch({
                  status: v.length
                    ? (v as NonNullable<AuctionSearchParams['status']>)
                    : undefined,
                })
              }
            />
            <MultiSelect
              label="Тип аукциона"
              placeholder={value.auc_type?.length ? undefined : 'Любой'}
              clearable
              searchable
              data={TYPE_OPTIONS}
              value={value.auc_type ?? []}
              onChange={(v) =>
                patch({
                  auc_type: v.length
                    ? (v as NonNullable<AuctionSearchParams['auc_type']>)
                    : undefined,
                })
              }
            />
            <Select
              label="Город погрузки"
              placeholder="Выберите город"
              clearable
              searchable
              data={cityOptions}
              value={value.load_city ?? null}
              onChange={(v) => patch({ load_city: v ?? undefined })}
            />
            <Select
              label="Город выгрузки"
              placeholder="Выберите город"
              clearable
              searchable
              data={cityOptions}
              value={value.unload_city ?? null}
              onChange={(v) => patch({ unload_city: v ?? undefined })}
            />
            <DateInput
              label="Погрузка от"
              placeholder="Дата"
              valueFormat="YYYY-MM-DD"
              clearable
              value={
                value.load_date_from
                  ? dayjs(value.load_date_from.slice(0, 10)).toDate()
                  : null
              }
              onChange={(d) =>
                patch({
                  load_date_from: d ? dayjs(d).format('YYYY-MM-DD') : undefined,
                })
              }
            />
            <DateInput
              label="Погрузка до"
              placeholder="Дата"
              valueFormat="YYYY-MM-DD"
              clearable
              value={
                value.load_date_to
                  ? dayjs(value.load_date_to.slice(0, 10)).toDate()
                  : null
              }
              onChange={(d) =>
                patch({
                  load_date_to: d ? dayjs(d).format('YYYY-MM-DD') : undefined,
                })
              }
            />
            <NumberInput
              label="Цена от"
              placeholder="0"
              value={value.current_price_from ?? ''}
              onChange={(v) =>
                patch({ current_price_from: typeof v === 'number' ? v : undefined })
              }
              thousandSeparator=" "
            />
            <NumberInput
              label="Цена до"
              placeholder="—"
              value={value.current_price_to ?? ''}
              onChange={(v) =>
                patch({ current_price_to: typeof v === 'number' ? v : undefined })
              }
              thousandSeparator=" "
            />
          </SimpleGrid>
          <Group justify="space-between" wrap="wrap">
            <Group>
              <Checkbox
                label="Только доступные"
                checked={value.is_available === true}
                onChange={(e) =>
                  patch({
                    is_available: e.currentTarget.checked ? true : undefined,
                  })
                }
              />
              <Checkbox
                label="Я участник"
                checked={value.is_bidder === true}
                onChange={(e) =>
                  patch({
                    is_bidder: e.currentTarget.checked ? true : undefined,
                  })
                }
              />
            </Group>
            <Button variant="light" color="gray" onClick={onReset}>
              Сбросить все
            </Button>
          </Group>
        </Stack>
      </Collapse>
    </div>
  )
}
