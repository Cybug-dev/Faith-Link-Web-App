import { BookOpen, CalendarDays, Church, Gamepad2, House, MoreHorizontal, Settings, Trophy, Users, ClipboardList, type LucideIcon } from 'lucide-react'

export type NavItem = { label: string; to: string; icon: LucideIcon; isSoon?: boolean }

export const PRIMARY_NAV: NavItem[] = [
  { label: 'Home', to: '/home', icon: House },
  { label: 'Lessons', to: '/lessons', icon: BookOpen },
  { label: 'Church', to: '/church', icon: Church },
  { label: 'More', to: '#more', icon: MoreHorizontal },
]

export const MORE_NAV: NavItem[] = [
  { label: 'Quizzes', to: '/quizzes', icon: ClipboardList, isSoon: true },
  { label: 'Live Games', to: '/live-games', icon: Gamepad2, isSoon: true },
  { label: 'Groups', to: '/groups', icon: Users, isSoon: true },
  { label: 'Events', to: '/events', icon: CalendarDays, isSoon: true },
  { label: 'Leaderboard', to: '/leaderboard', icon: Trophy, isSoon: true },
  { label: 'Settings', to: '/settings', icon: Settings, isSoon: true },
]

export const SIDEBAR_NAV: NavItem[] = [
  { label: 'Home', to: '/home', icon: House },
  { label: 'Bible Lessons', to: '/lessons', icon: BookOpen },
  { label: 'Quizzes', to: '/quizzes', icon: ClipboardList, isSoon: true },
  { label: 'Live Games', to: '/live-games', icon: Gamepad2, isSoon: true },
  { label: 'Groups', to: '/groups', icon: Users, isSoon: true },
  { label: 'Events', to: '/events', icon: CalendarDays, isSoon: true },
  { label: 'Leaderboard', to: '/leaderboard', icon: Trophy, isSoon: true },
  { label: 'My Church', to: '/church', icon: Church },
  { label: 'Settings', to: '/settings', icon: Settings, isSoon: true },
]
