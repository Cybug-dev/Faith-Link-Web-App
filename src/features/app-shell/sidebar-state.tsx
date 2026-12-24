import { useMemo, useState, type ReactNode } from 'react'
import { SidebarStateContext } from './sidebar-context'

/** Shares desktop sidebar open state with page content such as the Home hero banner. */
export function SidebarStateProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)
  const value = useMemo(() => ({ isOpen, setIsOpen }), [isOpen])
  return <SidebarStateContext value={value}>{children}</SidebarStateContext>
}
