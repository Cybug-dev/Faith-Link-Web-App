import { createContext, useContext, type Dispatch, type SetStateAction } from 'react'

export type SidebarState = {
  isOpen: boolean
  setIsOpen: Dispatch<SetStateAction<boolean>>
}

export const SidebarStateContext = createContext<SidebarState | null>(null)

export function useSidebarState(): SidebarState | null {
  return useContext(SidebarStateContext)
}
