import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const inputVariants = cva(
  "w-full min-w-0 text-base transition-all duration-200 outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground/70 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive md:text-sm",
  {
    variants: {
      variant: {
        // Soft rounded field for forms and dialogs.
        default:
          "h-10 rounded-xl border border-input bg-card px-3.5 hover:border-foreground/20 focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-ring/15 aria-invalid:ring-4 aria-invalid:ring-destructive/15",
        // Borderless field with a hairline underline that turns into a brand line on focus (login style).
        underline:
          "h-14 rounded-none border-0 border-b border-input bg-transparent px-0 text-base focus-visible:shadow-[inset_0_-2px_0_0_var(--primary)] aria-invalid:shadow-[inset_0_-2px_0_0_var(--destructive)]",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

function Input({
  className,
  type,
  variant,
  ...props
}: React.ComponentProps<"input"> & VariantProps<typeof inputVariants>) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      data-variant={variant ?? "default"}
      className={cn(inputVariants({ variant }), className)}
      {...props}
    />
  )
}
// eslint-disable-next-line react-refresh/only-export-components
export { Input, inputVariants }
