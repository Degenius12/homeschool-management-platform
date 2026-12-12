import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center rounded-2xl text-sm font-extrabold transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring disabled:opacity-50 disabled:pointer-events-none',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_4px_0_rgba(0,0,0,.2)] active:translate-y-1 active:shadow-none',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-[0_4px_0_rgba(0,0,0,.2)] active:translate-y-1 active:shadow-none',
        outline: 'bg-card text-foreground shadow-[0_4px_0_#cbd5e1] ring-2 ring-inset ring-slate-200 hover:bg-accent hover:text-accent-foreground active:translate-y-1 active:shadow-none',
        secondary: 'bg-yellow-400 text-slate-900 hover:bg-yellow-300 shadow-[0_4px_0_rgba(0,0,0,.2)] active:translate-y-1 active:shadow-none',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
        link: 'underline-offset-4 hover:underline text-primary',
        success: 'bg-success text-success-foreground hover:bg-success/90 shadow-[0_4px_0_rgba(0,0,0,.2)] active:translate-y-1 active:shadow-none',
      },
      size: {
        default: 'h-11 py-2 px-5',
        sm: 'h-9 px-3 rounded-xl',
        lg: 'h-12 px-8 text-base',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = 'Button'

export { Button, buttonVariants }
