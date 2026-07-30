import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { AppProvidersComponent } from '@/app/providers/app-providers.component'
import { enableMocking } from '@/mocks/browser'

async function bootstrap() {
  await enableMocking()
  const root = document.getElementById('root')
  if (!root) throw new Error('root element missing')
  createRoot(root).render(
    <StrictMode>
      <AppProvidersComponent />
    </StrictMode>,
  )
}

void bootstrap()
