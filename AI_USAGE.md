# Использование AI

Писал задание вместе с AI-агентом в Cursor. Ниже — кто что делал, какие решения были мои, и что специально перепроверял.

## Что делал AI

- Каркас: Vite + React + TS, FSD, провайдеры, TanStack Router/Query, MSW.
- Переписывание под UL OpenAPI (`/api/v1`, nested DTO, ProblemDetail / 422).
- Черновики списка, фильтров, деталки, формы ставки, unit-тестов, README.
- Позже по запросу: визуал «Рейс» / waybill-карточки, codegen (`openapi-typescript`), фасад manual/openapi типов, multi-select `status` / `auc_type`, доработки prefetch и валидации ставки.

Код не принимал «как есть»: гонял сценарии руками, правил баги и обрезал лишнее.

## Что решал сам

- **Mantine, не shadcn.** Для тестового быстрее закрыл dates / toast / modal. Shadcn/Radix + Tailwind логичнее под UI-kit в проде (как в вакансии УЛ) — сознательный tradeoff по сроку, не «shadcn плохой».
- **Zustand только под UI** (открытие фильтров). Данные с API — в TanStack Query.
- **Фильтры в URL + Zod** — шаринг ссылки и устойчивость к мусору в query. `status` и `auc_type` — multi-select под массивы API.
- **Ставка — модалка `?bet=true`**, не отдельный роут: deep-link без лишнего route tree.
- **Типы:** сначала руками под UI/моки; затем добавил `pnpm api:types` и переключение источника одной строкой — без слепой миграции всего приложения на optional-поля codegen.
- Имена компонентов — `*.component.tsx`, как в задании.

## Что от AI отрезал / поправил

- Лишние абстракции (сервисы сущностей, Storybook, тяжёлые table-lib).
- Список карточками + пагинация, без data-grid.
- Баги ставок: min/max/available под Up/Down, `clampBehavior="strict"` ломал ввод → `blur`, лидер и контраст в тёмной теме.
- Наивный prefetch на каждый hover → dwell, cancel при уходе, `staleTime`, skip на touch.
- Request/FixPrice больше не считаются «как Down»; клиентские bounds стыкуются с `available` мока.
- Debounce на номер заявки; `bet=false` убран из URL (остаётся только `bet=true` или параметр отсутствует).
- `apiFetch`: безопасный разбор не-JSON ответов.

## Что проверял особенно внимательно

- Мутация ставки в MSW: цена, `status_mobile`, `your`, `place`, лидер по `organization_id`.
- После успеха — `refetchQueries` list/detail/bets.
- Флаги: `can_set_bet`, `hide_bets_history`, `hide_points_address_and_contacts`, `no_view_cargo_price`.
- Zod для search params (массив / csv для `status` и `auc_type`).
- Клиентская валидация ставки + разбор 422 / ProblemDetail.

## Какие риски остались

- Seed не закрывает все боевые кейсы схемы.
- Городов нет в OpenAPI — локальный справочник; `OWN_ORG` / `CITIES` живут в моках (для демо; в проде — session и dictionary API).
- MSW поднимается вместе с приложением (для тестового ок; в проде — только `import.meta.env.DEV`).
- Нет e2e; Mantine тянет заметный CSS.

## Если бы был ещё день

- Playwright на фильтр → деталка → ставка.
- CI (lint / test / build).
- Вынести `OWN_ORG` / города из слоя mocks наружу entity/widget.

