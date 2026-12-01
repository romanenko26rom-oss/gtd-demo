import { createContext, useContext } from 'react'

export const ScrollContext = createContext({
  lenisRef: { current: null },
  cursorGlowRef: { current: null },
  bgRef: { current: null },
  bgOverlayRef: { current: null },
  navCtaWrapRef: { current: null },
  navCtaVisible: false,
  setNavCtaVisible: () => {},
  scrollToTop: () => {},
})

export function useScroll() {
  return useContext(ScrollContext)
}
