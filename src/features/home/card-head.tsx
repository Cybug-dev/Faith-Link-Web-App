import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { SectionLink, type SectionLinkProps } from './section-link'

type CardHeadProps = {
  id: string
  title: string
  subtitle?: string
  /** Soft amber tile with an icon to the left of the title. */
  icon?: ReactNode
  link?: SectionLinkProps
  /** Hairline under the heading, as on Upcoming Events. */
  hasDivider?: boolean
  className?: string
}

/** Heading row for Home cards: optional icon tile, title, subtitle, and shared "See All →". */
export function CardHead({
  id,
  title,
  subtitle,
  icon,
  link,
  hasDivider = false,
  className,
}: CardHeadProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-3',
        hasDivider && 'border-b border-(--color-border-row) pb-4',
        className,
      )}
    >
      {icon ? (
        <span
          aria-hidden="true"
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-tile bg-accent-subtle text-(--color-accent-subtle-text) shadow-xs [&_svg]:size-(--icon-sm)"
        >
          {icon}
        </span>
      ) : null}

      <div className="min-w-0 flex-1">
        <h2
          id={id}
          className="m-0 text-(length:--type-sm) leading-(--type-sm-lh) font-bold tracking-(--ls-headline) text-(--color-card-title) [overflow-wrap:anywhere] tablet:text-(length:--type-base) tablet:leading-(--type-base-lh)"
        >
          {title}
        </h2>
        {subtitle ? (
          <p className="m-0 text-metadata text-(--color-card-muted) [overflow-wrap:anywhere]">{subtitle}</p>
        ) : null}
      </div>

      {link ? <SectionLink {...link} /> : null}
    </div>
  )
}
