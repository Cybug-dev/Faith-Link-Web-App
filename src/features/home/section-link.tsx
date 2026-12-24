import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/cn'

export type SectionLinkProps =
  | { label: string; accessibleLabel: string; to: string; onClick?: never; className?: string }
  /** For pages not built yet (e.g. opens the coming-soon popup). */
  | { label: string; accessibleLabel: string; onClick: () => void; to?: never; className?: string }

/** Caption scale from the previous Home design: 10px on phones, 12px from tablet up. */
const sectionLinkClassName = cn(
  'group/section-link inline-flex shrink-0 items-center gap-1 rounded-sm px-2 -me-2',
  'min-h-(--control-h-xs) font-semibold',
  'text-(length:--type-2xs) leading-(--type-2xs-lh) tablet:text-(length:--type-xs) tablet:leading-(--type-xs-lh)',
  'text-(--color-card-muted) no-underline',
  'transition-colors duration-(--motion-duration-fast) ease-(--motion-ease-standard)',
  'hover:text-(--color-card-link-hover) active:text-(--color-card-link-hover)',
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
  'motion-reduce:transition-none',
)

/**
 * Shared "See All →" control for Home sections and cards.
 * Renders a real route Link or a button for unbuilt destinations.
 */
export function SectionLink({ label, accessibleLabel, to, onClick, className }: SectionLinkProps) {
  const content = (
    <>
      <span className="min-w-0">{label}</span>
      <ArrowRight
        aria-hidden="true"
        className="size-(--type-2xs) shrink-0 transition-transform duration-(--motion-duration-fast) ease-(--motion-ease-standard) group-hover/section-link:translate-x-0.5 group-focus-visible/section-link:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover/section-link:translate-x-0 motion-reduce:group-focus-visible/section-link:translate-x-0 tablet:size-(--type-xs)"
      />
    </>
  )

  if (to !== undefined) {
    return (
      <Link to={to} className={cn(sectionLinkClassName, className)} aria-label={accessibleLabel}>
        {content}
      </Link>
    )
  }

  return (
    <button
      type="button"
      className={cn(sectionLinkClassName, 'cursor-pointer border-0 bg-transparent font-[inherit]', className)}
      aria-label={accessibleLabel}
      onClick={onClick}
    >
      {content}
    </button>
  )
}
