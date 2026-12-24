import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { SectionLink, type SectionLinkProps } from './section-link'

type HomeSectionProps = {
  id: string
  title: string
  /** Shared "See All →" control on the right of the heading. */
  link?: SectionLinkProps
  className?: string
  children: ReactNode
}

/** Section heading above loose Home content (not inside a card), e.g. Quick Actions. */
export function HomeSection({ id, title, link, className, children }: HomeSectionProps) {
  const headingId = `${id}-heading`

  return (
    <section aria-labelledby={headingId} className={cn('flex min-w-0 flex-col gap-3', className)}>
      <div className="flex items-center justify-between gap-4">
        <h2
          id={headingId}
          className="m-0 min-w-0 text-(length:--type-lg) leading-(--type-lg-lh) font-bold tracking-(--ls-headline) text-(--color-card-title) [overflow-wrap:anywhere] tablet:text-(length:--type-xl) tablet:leading-(--type-xl-lh)"
        >
          {title}
        </h2>
        {link ? <SectionLink {...link} /> : null}
      </div>
      {children}
    </section>
  )
}
