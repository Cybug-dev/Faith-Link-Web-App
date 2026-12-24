import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, m, useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Settings as SettingsIcon, X } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router'
import { useComingSoon } from '@/components/coming-soon/coming-soon-context'
import type { Viewer } from './sample-viewer'
import { MORE_NAV, PRIMARY_NAV } from './nav-items'

type MobileViewer = Pick<Viewer, 'firstName' | 'fullName' | 'initials' | 'photoUrl' | 'role'>

const SHEET_MARKER = '__faithlinkMoreSheet'
export function MobileBottomNav({ viewer }: { viewer: MobileViewer }) {
  const location = useLocation()
  const navigate = useNavigate()
  const showComingSoon = useComingSoon()
  const reduceMotion = useReducedMotion()
  const [open, setOpen] = useState(false)
  const [keyboardOpen, setKeyboardOpen] = useState(() => {
    if (typeof window === 'undefined') return false
    const focusedInput = document.activeElement instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)
    return focusedInput || Boolean(window.visualViewport && window.innerHeight - window.visualViewport.height > 140)
  })
  const triggerRef = useRef<HTMLButtonElement>(null)
  const sheetRef = useRef<HTMLDialogElement>(null)

  const insideSheet = MORE_NAV.some((item) => item.to === location.pathname)
  const activePath = insideSheet ? '#more' : location.pathname.startsWith('/church') ? '/church' : location.pathname

  useEffect(() => {
    const update = () => {
      const viewport = window.visualViewport
      const focusedInput = document.activeElement instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)
      setKeyboardOpen(focusedInput || Boolean(viewport && window.innerHeight - viewport.height > 140))
    }
    window.visualViewport?.addEventListener('resize', update)
    window.addEventListener('focusin', update)
    window.addEventListener('focusout', update)
    return () => {
      window.visualViewport?.removeEventListener('resize', update)
      window.removeEventListener('focusin', update)
      window.removeEventListener('focusout', update)
    }
  }, [])

  const dismiss = useCallback((restoreFocus = true) => {
    if (window.history.state?.[SHEET_MARKER]) window.history.back()
    setOpen(false)
    if (restoreFocus) requestAnimationFrame(() => triggerRef.current?.focus())
  }, [])

  useEffect(() => {
    if (!open) return
    const onPop = () => {
      setOpen(false)
      requestAnimationFrame(() => triggerRef.current?.focus())
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismiss()
      if (event.key === 'Tab') {
        const nodes = sheetRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled), a[href]')
        if (!nodes?.length) return
        const first = nodes[0]
        const last = nodes[nodes.length - 1]
        if (first && last && event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
        else if (first && last && !event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
      }
    }
    window.addEventListener('popstate', onPop)
    window.addEventListener('keydown', onKey)
    document.body.dataset.sheetOpen = 'true'
    sheetRef.current?.querySelector<HTMLElement>('button')?.focus()
    return () => {
      window.removeEventListener('popstate', onPop)
      window.removeEventListener('keydown', onKey)
      delete document.body.dataset.sheetOpen
    }
  }, [dismiss, open])

  const openSheet = () => {
    if (!open) {
      window.history.pushState({ ...window.history.state, [SHEET_MARKER]: true }, '', location.pathname + location.search)
      setOpen(true)
    }
  }

  const selectItem = (item: (typeof MORE_NAV)[number]) => {
    if (item.isSoon) {
      dismiss()
      showComingSoon(item.label)
      return
    }
    navigate(item.to, { replace: true })
    setOpen(false)
  }

  const scrollTop = () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <div className="mobile-nav-wrap" hidden={keyboardOpen}>
          <nav className="bottom-nav" aria-label="Main navigation">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon
              const active = activePath === item.to
              if (item.label === 'More') {
                const moreActive = active || open || insideSheet
                return <button ref={triggerRef} key={item.to} type="button" className={`dock-item${moreActive ? ' is-active' : ''}`} aria-current={moreActive ? 'page' : undefined} aria-label="More navigation" aria-expanded={open} onClick={open ? () => dismiss(false) : openSheet}><m.span className="dock-pill" layout={moreActive} layoutId={moreActive ? 'activeDockPill' : undefined} transition={reduceMotion ? { duration: 0.12 } : { type: 'spring', stiffness: 420, damping: 32 }}><Icon aria-hidden className="dock-icon" /><span>More</span></m.span></button>
              }
              return <button key={item.to} type="button" className={`dock-item${active ? ' is-active' : ''}`} aria-current={active ? 'page' : undefined} onClick={() => active ? scrollTop() : navigate(item.to)}><m.span className="dock-pill" layout={active} layoutId={active ? 'activeDockPill' : undefined} animate={active && !reduceMotion ? item.label === 'Lessons' ? { rotateY: [0, 16, 0] } : { y: [0, -3, 0] } : { y: 0, rotateY: 0 }} transition={{ type: 'spring', stiffness: 420, damping: 32, y: { type: 'tween', duration: 0.22 }, rotateY: { type: 'tween', duration: 0.22 } }}><Icon aria-hidden className="dock-icon" /><span>{item.label}</span></m.span></button>
            })}
          </nav>
          <AnimatePresence>
            {open && <><m.button className="sheet-backdrop" type="button" aria-label="Close navigation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => dismiss()} /><m.dialog open ref={sheetRef} className="more-sheet" aria-label="More navigation" initial={{ y: '100%', opacity: 0.7 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '100%', opacity: 0.7 }} transition={reduceMotion ? { duration: 0.12 } : { type: 'spring', stiffness: 420, damping: 38 }} drag="y" dragConstraints={{ top: 0, bottom: 240 }} dragElastic={{ top: 0, bottom: 0.28 }} onDragEnd={(_, info) => { if (info.offset.y > 72 || info.velocity.y > 500) dismiss() }}><header className="sheet-header"><span className="sheet-avatar" aria-hidden>{viewer.photoUrl ? <img src={viewer.photoUrl} alt="" /> : viewer.initials}</span><span className="sheet-identity"><strong>{viewer.fullName}</strong><span>{viewer.role}</span></span><button type="button" className="sheet-close" aria-label="Close More menu" onClick={() => dismiss()}><X aria-hidden size={20} /></button></header><h2 className="sheet-group-label">Coming soon</h2><div className="sheet-items">{MORE_NAV.filter((item) => item.label !== 'Settings').map((item, index) => { const Icon = item.icon; return <m.button key={item.to} type="button" className={`sheet-tile sheet-tile-${item.to.slice(1)}`} aria-disabled="true" initial={{ opacity: 0, y: reduceMotion ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0.1 : 0.18, delay: reduceMotion ? 0 : index * 0.03 }} onClick={() => selectItem(item)}><span className="sheet-tile-icon"><Icon aria-hidden /></span><span className="sheet-tile-label">{item.label}</span></m.button> })}</div><div className="sheet-settings"><button type="button" className="sheet-setting" aria-disabled="true" onClick={() => selectItem(MORE_NAV.find((item) => item.label === 'Settings')!)}><SettingsIcon aria-hidden /><span>Settings</span><span className="sheet-setting-soon">Soon</span></button></div></m.dialog></>}
          </AnimatePresence>
        </div>
      </MotionConfig>
    </LazyMotion>
  )
}
