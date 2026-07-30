import { ActionIcon, Group, Stack, Tooltip, useMantineColorScheme } from '@mantine/core'
import { Link, Outlet } from '@tanstack/react-router'

function ThemeToggleComponent() {
  const { colorScheme, setColorScheme } = useMantineColorScheme()
  const dark = colorScheme === 'dark'

  return (
    <Tooltip label={dark ? 'Светлая тема' : 'Тёмная тема'} withArrow>
      <ActionIcon
        variant="subtle"
        color="gray"
        size="lg"
        radius="sm"
        aria-label={dark ? 'Включить светлую тему' : 'Включить тёмную тему'}
        onClick={() => setColorScheme(dark ? 'light' : 'dark')}
      >
        {dark ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
            <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
            <path
              d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path
              d="M21 14.5A8.5 8.5 0 1 1 9.5 3 7 7 0 0 0 21 14.5Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </ActionIcon>
    </Tooltip>
  )
}

export function AppLayoutComponent() {
  return (
    <div>
      <header className="app-shell-header" style={{ position: 'sticky', top: 0, zIndex: 50 }}>
        <Group
          h={60}
          px="md"
          maw={1120}
          mx="auto"
          justify="space-between"
          w="100%"
        >
          <Link
            to="/"
            search={{ page: 1, per_page: 10 }}
            className="brand-mark"
          >
            <span className="brand-shield" aria-hidden>
              Р
            </span>
            <span>
              <span className="brand-word">Рейс</span>
              <span className="brand-tag" style={{ display: 'block', marginTop: 2 }}>
                грузовые торги
              </span>
            </span>
          </Link>
          <ThemeToggleComponent />
        </Group>
      </header>
      <main className="app-main">
        <Stack px="md" py="lg" gap="lg">
          <Outlet />
        </Stack>
      </main>
    </div>
  )
}
