import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, m } from 'motion/react'
import { useEffect, useState } from 'react'
import { useLocation, useOutlet } from 'react-router'

// Mirror the motion tokens: --motion-duration-fast / -slow and --motion-ease-out.
const EASE_OUT = [0.2, 0, 0, 1] as const
const RISE_PX = 8

// Keeps the leaving page on screen while it fades out, instead of swapping to the new one mid-fade.
function FrozenOutlet() {
  const outlet = useOutlet()
  const [frozen] = useState(outlet)
  return frozen
}

/** Signed-in pages fade out, then the next one fades in with a small rise. "Reduce motion" keeps only the fade. */
export function PageTransition() {
  const { pathname } = useLocation()
  const order = ['/home', '/lessons', '/church']
  const index = order.indexOf(pathname.startsWith('/church') ? '/church' : pathname)
  const isMobile = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(width < 64rem)').matches
  const savedIndex = typeof window !== 'undefined' ? window.sessionStorage.getItem('faithlink-route-index') : null
  const storedIndex = savedIndex === null ? index : Number(savedIndex)
  const previousIndex = Number.isFinite(storedIndex) && storedIndex >= 0 ? storedIndex : index
  const enterX = isMobile && index >= 0 && previousIndex >= 0 && index !== previousIndex ? (index > previousIndex ? 8 : -8) : 0
  useEffect(() => {
    if (index >= 0) window.sessionStorage.setItem('faithlink-route-index', String(index))
  }, [index])
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <AnimatePresence mode="wait" initial={false}>
          <m.div key={pathname} initial={{ opacity: 0, x: enterX, y: isMobile ? 0 : RISE_PX }} animate={{ opacity: 1, x: 0, y: 0, transition: { duration: 0.3, ease: EASE_OUT } }} exit={{ opacity: 0, x: 0, y: 0, transition: { duration: 0.15, ease: EASE_OUT } }}>
            <FrozenOutlet />
          </m.div>
        </AnimatePresence>
      </MotionConfig>
    </LazyMotion>
  )
}
