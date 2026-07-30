import { create } from 'zustand'

type UiState = {
  filtersOpen: boolean
  setFiltersOpen: (open: boolean) => void
  toggleFilters: () => void
}

export const useUiStore = create<UiState>((set) => ({
  filtersOpen: false,
  setFiltersOpen: (open) => set({ filtersOpen: open }),
  toggleFilters: () => set((s) => ({ filtersOpen: !s.filtersOpen })),
}))
