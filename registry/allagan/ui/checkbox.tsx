import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"

import { cn } from "@/lib/utils"

type CheckboxProps = CheckboxPrimitive.Root.Props & {
  label: React.ReactNode
}

function Checkbox({
  className,
  label,
  ...props
}: CheckboxProps) {
  return (
    <label
      data-slot="checkbox-field"
      className="group flex cursor-pointer items-center gap-2 select-none"
    >
      <CheckboxPrimitive.Root
        data-slot="checkbox"
        className={cn(
          "relative inline-flex size-3.5 shrink-0 rounded-none border border-[#4c5056] bg-[#0b0c0d] outline-none focus-visible:ring-1 focus-visible:ring-[#f29f1b] focus-visible:ring-offset-1 focus-visible:ring-offset-background data-disabled:cursor-not-allowed data-disabled:opacity-50",
          className
        )}
        {...props}
      >
        <CheckboxPrimitive.Indicator
          data-slot="checkbox-indicator"
          className="absolute inset-px bg-[#f29f1b]"
        />
      </CheckboxPrimitive.Root>
      <span
        data-slot="checkbox-label"
        className="font-sans text-[13px] tracking-wide text-[#e2e4e6] antialiased [text-shadow:1px_1px_0px_rgba(0,0,0,1)]"
      >
        {label}
      </span>
    </label>
  )
}

export { Checkbox, type CheckboxProps }
