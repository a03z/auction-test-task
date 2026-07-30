import { createTheme, type MantineColorsTuple } from '@mantine/core'

/** Road-signal amber — primary action / live price */
const signal: MantineColorsTuple = [
  '#FFF8E8',
  '#FEEDED',
  '#FBDFAF',
  '#F7C96E',
  '#F2B43A',
  '#E89B18',
  '#C97E0A',
  '#A3640C',
  '#854F10',
  '#6B4012',
]

/** Highway-sign blue — secondary status */
const guide: MantineColorsTuple = [
  '#EAF1F8',
  '#D0E0EF',
  '#A8C5DF',
  '#7AA6CB',
  '#5189B5',
  '#2F6F9E',
  '#1E4D7B',
  '#183E63',
  '#143352',
  '#102943',
]

/** Dispatch-board theme: waybill surfaces + signal amber, not SaaS teal */
export const appTheme = createTheme({
  primaryColor: 'signal',
  colors: { signal, guide },
  fontFamily:
    '"Source Sans 3", "Segoe UI", system-ui, -apple-system, sans-serif',
  fontFamilyMonospace: '"IBM Plex Mono", ui-monospace, monospace',
  headings: {
    fontFamily: '"Barlow Condensed", "Arial Narrow", sans-serif',
    fontWeight: '700',
  },
  defaultRadius: 'sm',
  components: {
    Button: {
      defaultProps: { fw: 600, radius: 'sm' },
    },
    Paper: {
      defaultProps: { radius: 'sm' },
    },
    Card: {
      defaultProps: { radius: 'sm', padding: 0 },
    },
    Badge: {
      defaultProps: { radius: 'sm', tt: 'none' },
    },
    Modal: {
      defaultProps: { radius: 'sm' },
    },
  },
})
