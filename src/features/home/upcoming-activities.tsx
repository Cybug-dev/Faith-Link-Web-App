import { ArrowRight, Calendar } from 'lucide-react'
import { useComingSoon } from '@/components/coming-soon/coming-soon-context'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'
import { CardHead } from './card-head'
import type { ActivityItem } from './home-sample-data'

const statusTone = {
  amber: 'bg-(--color-chip-amber-bg) text-(--color-text-accent-hover)',
  green: 'bg-(--color-chip-green-bg) text-(--color-chip-green-text)',
  blue: 'bg-(--color-chip-blue-bg) text-(--color-chip-blue-text)',
} as const

export function UpcomingActivities({ activities }: { activities: ActivityItem[] }) {
  const showComingSoon = useComingSoon()
  return (
    <section aria-labelledby="upcoming-heading" className="flex min-w-0 flex-col gap-1 rounded-card bg-surface p-4 desktop:p-6">
      <CardHead
        id="upcoming-heading"
        title="Upcoming Events"
        subtitle="Fellowship and gatherings this week"
        icon={<Calendar />}
        link={{ label: 'See All', to: '/activities', accessibleLabel: 'See all events' }}
        hasDivider
        className="pb-5"
      />
      {activities.length === 0 ? (
        <p className="mt-3 text-body-sm text-(--color-text-secondary)">Nothing planned yet. Your church’s next events will show here.</p>
      ) : (
        <ul className="mt-4 flex min-w-0 flex-col gap-2.5 p-0">
          {activities.map((activity, index) => {
            const canJoin = activity.action === 'join'
            const isFeatured = index === 0
            return (
              <li
                key={activity.id}
                className={cn(
                  'group/event grid min-w-0 grid-cols-[3.5rem_minmax(0,1fr)] items-center gap-x-3 gap-y-3 rounded-md p-3 transition-[background-color,box-shadow,transform] duration-(--motion-duration-fast) ease-out motion-reduce:transition-none tablet:grid-cols-[3.5rem_minmax(0,1fr)_auto] tablet:gap-x-4 tablet:p-4',
                  isFeatured
                    ? 'bg-inverse p-4 text-fg-inverse shadow-raised hover:-translate-y-0.5 hover:shadow-(--elevation-card-hover) motion-reduce:hover:translate-y-0'
                    : 'bg-(--color-card-fill-subtle) hover:bg-(--color-tone-amber-bg)',
                )}
              >
                <span
                  className={cn(
                    'flex size-14 flex-col items-center justify-center rounded-tile',
                    isFeatured ? 'bg-accent shadow-sm' : 'bg-(--color-accent-subtle-bg)',
                  )}
                >
                  <span className={cn('text-metadata font-semibold tracking-(--ls-wide) uppercase', isFeatured ? 'text-(--color-text-primary)' : 'text-(--color-text-accent-hover)')}>{activity.month}</span>
                  <span className="text-(length:--type-lg) leading-none font-semibold text-(--color-text-primary) tabular-nums">{activity.day}</span>
                </span>
                <div className="min-w-0">
                  <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                    <h3 className={cn(
                      'm-0 min-w-0 leading-snug font-semibold [overflow-wrap:anywhere]',
                      isFeatured ? 'text-(length:--type-base) text-fg-inverse' : 'text-(length:--type-sm) text-(--color-card-title)',
                    )}>
                      {activity.title}
                    </h3>
                    <span className={cn(
                      'rounded-full px-2 py-0.5 text-metadata font-semibold',
                      isFeatured ? 'bg-white/10 text-fg-inverse' : statusTone[activity.status.tone],
                    )}>
                      {activity.status.label}
                    </span>
                  </div>
                  <p className={cn(
                    'mt-1 text-metadata leading-relaxed [overflow-wrap:anywhere]',
                    isFeatured ? 'text-(--color-text-inverse-muted)' : 'text-(--color-text-muted)',
                  )}>
                    {activity.when}<span aria-hidden="true"> · </span><span className="sr-only">, </span>{activity.place}
                  </p>
                </div>
                <Button
                  variant={canJoin ? 'primary' : 'surface'}
                  size="xs"
                  className={cn(
                    'group/event-action col-start-2 w-fit justify-self-start px-4 font-semibold transition-[background-color,box-shadow,filter,transform] duration-(--motion-duration-fast) ease-out hover:-translate-y-0.5 hover:shadow-raised active:translate-y-0 active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 tablet:col-start-3 tablet:justify-self-end',
                    isFeatured && 'col-span-2 col-start-1 w-full tablet:col-span-1 tablet:w-fit',
                  )}
                  aria-label={`${canJoin ? 'Join' : 'View'} ${activity.title}`}
                  onClick={() => showComingSoon(canJoin ? 'Joining events' : 'Event details')}
                >
                  {canJoin ? 'Join' : 'View'} <ArrowRight aria-hidden className="size-4 transition-transform duration-(--motion-duration-fast) group-hover/event-action:translate-x-0.5 group-focus-visible/event-action:translate-x-0.5 motion-reduce:transition-none motion-reduce:transform-none" />
                </Button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
