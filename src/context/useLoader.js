import { createContext, useContext } from 'react'

export const LoaderContext = createContext({
  addEventListener: () => {},
  removeEventListener: () => {},
  emitEvent: () => {},
  markHeroReady: () => {},
  assetsReady: false,
  isLoading: true,
  reducedMotion: false,
  navRef: { current: null },
})

export function useLoader() {
  return useContext(LoaderContext)
}
