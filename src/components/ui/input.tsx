import { Input as InputPrimitive } from '@base-ui/react/input'
import type { LucideIcon } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/cn'

type InputProps = ComponentProps<'input'> & {
  /** Decorative leading icon; the field's label still names the control. */
  startIcon?: LucideIcon
  /** Trailing control, e.g. the password show/hide button. */
  endAdornment?: ReactNode
}

/** Shared field styling keeps form bindings and adornments independent of the underlying primitive. */
export function Input({ className, startIcon: StartIcon, endAdornment, ...props }: InputProps) {
  return (
    <div className="relative min-w-0">
      <InputPrimitive
        data-slot="input"
        className={cn(
          'peer h-(--control-h-md) w-full min-w-0 rounded-control bg-surface px-4 shadow-raised text-body-md text-fg transition-shadow duration-(--motion-duration-fast) placeholder:text-fg-placeholder focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-invalid:ring-2 aria-invalid:ring-danger-solid aria-invalid:focus-visible:ring-danger-solid disabled:cursor-not-allowed disabled:bg-subtle disabled:text-fg-disabled disabled:shadow-none read-only:bg-subtle',
          StartIcon && 'ps-11',
          endAdornment && 'pe-12',
          className,
        )}
        {...props}
      />
      {StartIcon && (
        <StartIcon
          aria-hidden
          className="pointer-events-none absolute start-3.5 top-1/2 size-5 -translate-y-1/2 text-fg-muted transition-colors duration-(--motion-duration-fast) peer-focus-visible:text-fg"
        />
      )}
      {endAdornment && <div className="absolute end-1 top-1/2 -translate-y-1/2">{endAdornment}</div>}
    </div>
  )
}
