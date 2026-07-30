# Грузовые аукционы (SPA)

Тестовое задание: список / деталка / ставки / размещение ставки по UL Auctions OpenAPI (`/api/v1`). Бэкенд не нужен — ответы отдаёт MSW.

## Стек

React 19, TypeScript, Vite, TanStack Router, TanStack Query, React Hook Form + Zod, MSW, Feature-Sliced Design, Zustand (только UI), Mantine.

Компоненты названы `*.component.tsx`.

## Запуск

```bash
pnpm install
pnpm dev
```

Открыть http://localhost:5173. Запросы идут на `/api/v1/*` и перехватываются MSW.

```bash
pnpm test      # unit: mappers, search-params, bet-schema, store.setBet
pnpm build
pnpm api:types # codegen → src/shared/api/generated/schema.ts
```

## Что реализовано

| Экран / фича | Детали |
|--------------|--------|
| Список | Карточки, пагинация, скелетон, empty state |
| Фильтры | В URL + Zod; `status` / `auc_type` — multi-select; debounce на номер заявки |
| Деталка | Вкладки обзор / ставки; флаги скрытия цены, контактов, истории |
| Ставка | Модалка по `?bet=true`; Up/Down bounds + `available`; 422 → поле формы |
| Prefetch | Detail при задержке курсора на карточке (dwell + `staleTime`, не на touch) |

## Роуты

| Путь | Назначение |
|------|------------|
| `/` | Список; search: `page`, `per_page`, фильтры |
| `/auctions/$auctionUuid` | Деталка; `?tab=bets`; `?bet=true` — модалка ставки |

## OpenAPI и типы

Контракт: [`openapi.auctions.v0.json`](./openapi.auctions.v0.json).

```bash
pnpm api:types
```

Импорты приложения — только `@/shared/api/types`. Источник переключается одной строкой в [`src/shared/api/types.ts`](./src/shared/api/types.ts):

- `types.manual` — ручные DTO (дефолт для UI/моков)
- `types.openapi` — алиасы на codegen

Справочника городов в схеме нет — локальный список в моках (`CITIES`).

## Структура (FSD)

`app` → `pages` → `widgets` → `features` → `entities` → `shared`; моки в `src/mocks`.

Использование AI: [`AI_USAGE.md`](./AI_USAGE.md).

## Известные упрощения

- Seed / MSW, не живой бэкенд; один mock-перевозчик (`OWN_ORG`).
- Города не из API.
- Нет e2e; unit покрывает чистую логику.
