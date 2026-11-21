import { cva } from 'class-variance-authority'

/**
 * Touch targets start at 44px; desktop compact variants retain their smaller heights.
 * One primary button per view; labels name the outcome ("Create account").
 * Shared by Button and by router Links that must look exactly like a button.
 */
export const buttonVariants = cva(
  'group/button inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap select-none transition-colors duration-(--motion-duration-fast) ease-standard focus-visible:outline-ring disabled:cursor-not-allowed disabled:border-transparent disabled:bg-muted disabled:bg-none disabled:text-fg-disabled disabled:shadow-none aria-busy:cursor-progress [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        // Navy labels retain contrast across the amber gradient and brightness states.
        primary: 'bg-(image:--gradient-accent) text-primary-foreground shadow-raised hover:brightness-105 active:brightness-95',
        secondary: 'bg-inverse text-fg-inverse hover:bg-inverse-raised',
        outline:
          'border border-line-control bg-surface text-fg hover:border-line-control-hover hover:bg-subtle',
        surface: 'bg-surface text-fg shadow-raised hover:bg-subtle',
        ghost: 'text-fg-accent hover:bg-accent-subtle',
        /** Plain ink text, no fill (e.g. Skip). */
        text: 'text-fg hover:bg-accent-subtle',
        danger: 'bg-danger-solid text-fg-inverse hover:bg-danger-fg',
        /** Solid brand amber with ink text: the in-card action (Join), as the base component. */
        solid: 'bg-accent font-bold text-fg shadow-card hover:bg-accent-hover hover:shadow-raised',
        /** Quiet warm grey with a hairline: the secondary in-card action (View). */
        soft: 'border border-line-soft bg-soft font-bold text-fg hover:bg-soft-hover',
      },
      size: {
        sm: 'h-(--hit-min) rounded-control px-4 text-control desktop:h-9',
        /** Compact card action: 44px on phones, 32px on desktop. */
        xs: 'h-(--hit-min) rounded-tile px-4 text-control desktop:h-8',
        md: 'h-(--control-h-md) rounded-control px-(--space-control-inline) text-control',
        lg: 'h-(--control-h-lg) rounded-control px-8 text-label-lg',
        /** Round icon-only button (back, next arrow). Give it an aria-label. */
        icon: 'size-(--control-h-md) rounded-control px-0 text-control',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)
