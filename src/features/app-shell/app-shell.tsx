import { useEffect, useRef, useState } from 'react'
import { Menu } from '@base-ui/react/menu'
import { BellIcon } from '@phosphor-icons/react/dist/csr/Bell'
import { CaretDownIcon } from '@phosphor-icons/react/dist/csr/CaretDown'
import { MagnifyingGlassIcon } from '@phosphor-icons/react/dist/csr/MagnifyingGlass'
import { PlusIcon } from '@phosphor-icons/react/dist/csr/Plus'
import { SignOutIcon } from '@phosphor-icons/react/dist/csr/SignOut'
import { useLocation, useNavigate } from 'react-router'
import { Logo } from '@/components/brand/logo'
import { useComingSoon } from '@/components/coming-soon/coming-soon-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { authClient } from '@/features/auth/auth-client'
import { completeSignOut, listenForSignOut } from '@/features/auth/session'
import { MobileBottomNav } from './mobile-bottom-nav'
import { PageTransition } from './page-transition'
import { useViewer } from './use-viewer'
import { Sidebar } from './sidebar'
import { SidebarStateProvider } from './sidebar-state'
import './app-shell.scss'

const PROFILE_NAME_MAX_LENGTH = 12

const PAGE_LABELS: Record<string, string> = { '/home': 'Home', '/church': 'Community hub', '/lessons': 'Bible lessons' }

const IS_MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

function pageLabel(pathname: string): string | undefined {
  const section = Object.keys(PAGE_LABELS).find((path) => pathname === path || pathname.startsWith(`${path}/`))
  return section && PAGE_LABELS[section]
}

function truncateName(name: string, maxLength: number): string {
  return name.length > maxLength ? `${name.slice(0, maxLength - 1)}…` : name
}

function NotificationsButton({ unread, onClick }: { unread: number; onClick: () => void }) {
  const label = unread > 0 ? `Notifications, ${unread} new` : 'Notifications'
  return (
    <Button variant="surface" size="icon" className="notify-button" aria-label={label} onClick={onClick}>
      <BellIcon aria-hidden weight="regular" className="notify-icon" />
      {unread > 0 && <span aria-hidden className="notify-dot" />}
    </Button>
  )
}

/**
 * Signed-in layout. Phone and tablet: top bar (logo, bell, avatar), content, bottom navigation.
 * Desktop (>= 1024px): collapsible dark sidebar, top bar with search, content.
 * The shell stays mounted between pages so only the content changes.
 */
export function AppShell() {
  const viewer = useViewer()
  const showComingSoon = useComingSoon()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const label = pageLabel(pathname)
  const searchRef = useRef<HTMLInputElement>(null)
  const [isScrolled, setIsScrolled] = useState(() => typeof window !== 'undefined' && window.scrollY > 0)
  const [signingOut, setSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState<string | null>(null)

  async function handleSignOut() {
    if (signingOut) return
    setSigningOut(true)
    setSignOutError(null)
    try {
      await authClient.signOut()
      completeSignOut()
      void navigate('/sign-in', { replace: true })
    } catch {
      setSignOutError('Could not log out. Please try again.')
      setSigningOut(false)
    }
  }

  useEffect(() => listenForSignOut(() => window.location.replace('/sign-in')), [])

  useEffect(() => {
    const updateScrollState = () => setIsScrolled(window.scrollY > 0)
    updateScrollState()
    window.addEventListener('scroll', updateScrollState, { passive: true })
    return () => window.removeEventListener('scroll', updateScrollState)
  }, [])

  // Cmd/Ctrl + K jumps to search, as the hint in the field says.
  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  return (
    <SidebarStateProvider>
      <div className="app-shell" data-home={pathname === '/home' || pathname === '/home/'}>
      <Sidebar />

      <header className="topbar" aria-label="Application header" data-scrolled={isScrolled}>
        <Logo mark="cross" className="topbar-logo" />
        <div className="topbar-brand">
          <span className="topbar-wordmark">
            FaithLink
            <span aria-hidden className="topbar-wordmark-dot" />
          </span>
          {label && <span className="topbar-page">{label}</span>}
        </div>
        <search className="topbar-search">
          {/* Search results come with the backend; until then Enter opens the coming-soon popup. */}
          <form
            onSubmit={(event) => {
              event.preventDefault()
              showComingSoon('Search')
            }}
          >
            <Input
              type="search"
              startIcon={MagnifyingGlassIcon}
              placeholder="Search lessons, quizzes and activities"
              aria-label="Search"
              className="topbar-search-input"
              ref={searchRef}
            />
            <kbd aria-hidden className="topbar-kbd">
              {IS_MAC ? '⌘' : 'Ctrl'} K
            </kbd>
          </form>
        </search>
        <div className="topbar-actions">
          <button type="button" className="topbar-invite" onClick={() => showComingSoon('Invites')}>
            <PlusIcon aria-hidden weight="regular" className="topbar-invite-icon" />
            New Invite
          </button>
          <NotificationsButton unread={viewer.unreadNotifications} onClick={() => showComingSoon('Notifications')} />
          <Menu.Root>
            <Menu.Trigger
              type="button"
              className="profile-button"
              aria-label={`${viewer.fullName}, ${viewer.role}, account menu`}
            >
              <span aria-hidden className="avatar">
                {viewer.photoUrl ? <img src={viewer.photoUrl} alt="" className="avatar-photo" /> : viewer.initials}
                <span className="avatar-online" />
              </span>
              <span className="profile-text">
                <span className="profile-name">{truncateName(viewer.firstName, PROFILE_NAME_MAX_LENGTH)}</span>
                <span className="profile-role">{viewer.role}</span>
              </span>
              <CaretDownIcon aria-hidden weight="regular" className="profile-chevron" />
            </Menu.Trigger>
            <Menu.Portal>
              <Menu.Positioner align="end" sideOffset={8} className="profile-menu-positioner">
                <Menu.Popup className="profile-menu" aria-label="Account">
                  <Menu.Item
                    className="profile-menu-item"
                    closeOnClick={false}
                    disabled={signingOut}
                    onClick={() => { void handleSignOut() }}
                  >
                    <SignOutIcon aria-hidden weight="regular" />
                    {signingOut ? 'Logging out…' : 'Log out'}
                  </Menu.Item>
                  {signOutError && <p className="profile-menu-error" role="alert">{signOutError}</p>}
                </Menu.Popup>
              </Menu.Positioner>
            </Menu.Portal>
          </Menu.Root>
        </div>
      </header>

      <main id="main" className="app-content" tabIndex={-1}>
        <PageTransition />
      </main>

      <MobileBottomNav viewer={viewer} />
    </div>
    </SidebarStateProvider>
  )
}
