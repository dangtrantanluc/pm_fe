"use client";

import * as React from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { CheckIcon } from "lucide-react";

import { cn } from "./utils";

// SỬA 1: Dùng React.forwardRef bao bọc component
const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>, // Định nghĩa kiểu của Ref (ElementRef lấy đúng kiểu DOM node của Radix)
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root> // Định nghĩa kiểu của Props
>(({ className, ...props }, ref) => ( // SỬA 2: Thêm tham số 'ref' ở đây
  <CheckboxPrimitive.Root
    ref={ref} // SỬA 3: Gắn 'ref' vào component gốc của Radix
    data-slot="checkbox"
    className={cn(
      "peer border bg-input-background dark:bg-input/30 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground dark:data-[state=checked]:bg-primary data-[state=checked]:border-primary focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive size-4 shrink-0 rounded-[4px] border shadow-xs transition-shadow outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    {...props}
  >
    <CheckboxPrimitive.Indicator
      data-slot="checkbox-indicator"
      className="flex items-center justify-center text-current transition-none"
    >
      <CheckIcon className="size-3.5" />
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>
));

// SỬA 4: Đặt displayName để dễ debug trong React DevTools
Checkbox.displayName = CheckboxPrimitive.Root.displayName;

export { Checkbox };