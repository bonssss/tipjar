import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl font-bold whitespace-nowrap transition-[background-color,box-shadow,transform] duration-150 select-none disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/88",
        // Only for actions that move money or lead to it.
        tip: "bg-hot text-ink hover:bg-[#ff6d52] active:scale-[0.98]",
        // On fixed bright colours, which are the same in both themes
        ink: "bg-ink text-white hover:bg-[#4a1a46] active:scale-[0.98]",
        // The main action on a poster surface
        poster: "bg-cta text-cta-foreground hover:bg-cta-hover active:scale-[0.98]",
        outline: "border-2 border-foreground/80 bg-transparent text-foreground hover:bg-muted",
        secondary: "bg-muted text-foreground hover:bg-border",
        ghost: "text-foreground hover:bg-muted",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/88",
      },
      size: {
        sm: "h-10 px-3.5 text-sm",
        default: "h-11 px-5 text-base",
        lg: "h-14 px-7 text-lg",
        icon: "size-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  )
);
Button.displayName = "Button";

export { Button, buttonVariants };
