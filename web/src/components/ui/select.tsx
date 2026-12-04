"use client";

import { Select as SelectPrimitive } from "@base-ui/react/select";
import { ArrowDown01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "cn";

export interface SelectOption {
  value: string;
  label: string;
}

export interface FormSelectProps {
  id?: string;
  name: string;
  options: SelectOption[];
  defaultValue: string;
  ariaLabel?: string;
  className?: string;
}

/** Styled shadcn/Base UI select wired for native HTML form submission. */
export function FormSelect({ id, name, options, defaultValue, ariaLabel, className }: FormSelectProps) {
  const items = Object.fromEntries(options.map((o) => [o.value, o.label]));

  return (
    <SelectPrimitive.Root name={name} defaultValue={defaultValue} items={items}>
      <SelectPrimitive.Trigger
        id={id}
        aria-label={ariaLabel}
        data-slot="select-trigger"
        className={cn(
          "inline-flex h-9 min-w-[136px] cursor-pointer items-center justify-between gap-2.5 border border-border bg-background px-3 text-sm text-foreground transition-colors outline-none hover:border-foreground/60 focus-visible:border-foreground focus-visible:ring-2 focus-visible:ring-ring/40",
          className,
        )}
      >
        <SelectPrimitive.Value className="truncate" />
        <SelectPrimitive.Icon className="inline-flex shrink-0 items-center text-muted-foreground">
          <HugeiconsIcon icon={ArrowDown01Icon} size={14} strokeWidth={2} />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal>
        <SelectPrimitive.Positioner sideOffset={4} align="start" className="z-50">
          <SelectPrimitive.Popup
            data-slot="select-content"
            className="min-w-(--anchor-width) border border-foreground/30 bg-popover p-1 text-popover-foreground shadow-xl outline-none"
          >
            <SelectPrimitive.List className="flex flex-col gap-0.5">
              {options.map((option) => (
                <SelectPrimitive.Item
                  key={option.value}
                  value={option.value}
                  className="flex cursor-pointer items-center justify-between gap-3 px-2.5 py-1.5 text-sm text-popover-foreground outline-none select-none data-highlighted:bg-primary data-highlighted:text-primary-foreground"
                >
                  <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                  <SelectPrimitive.ItemIndicator className="inline-flex shrink-0 items-center">
                    <HugeiconsIcon icon={Tick02Icon} size={14} strokeWidth={2.4} />
                  </SelectPrimitive.ItemIndicator>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.List>
          </SelectPrimitive.Popup>
        </SelectPrimitive.Positioner>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
