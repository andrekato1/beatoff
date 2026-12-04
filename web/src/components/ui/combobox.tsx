"use client";

import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import { ArrowDown01Icon, Cancel01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "cn";

export interface ComboboxOption {
  value: string;
  label: string;
  meta?: string;
}

export interface FormComboboxProps {
  id?: string;
  name: string;
  options: ComboboxOption[];
  defaultValue?: string;
  placeholder?: string;
  emptyMessage?: string;
  required?: boolean;
  ariaLabel?: string;
  className?: string;
}

function matchesOption(item: ComboboxOption, query: string): boolean {
  const q = query.trim().toLowerCase();
  return item.label.toLowerCase().includes(q) || (item.meta?.toLowerCase().includes(q) ?? false);
}

/** Searchable shadcn/Base UI combobox wired for native HTML form submission. */
export function FormCombobox({
  id,
  name,
  options,
  defaultValue,
  placeholder = "Search…",
  emptyMessage = "No matches found.",
  required,
  ariaLabel,
  className,
}: FormComboboxProps) {
  const initial = defaultValue ? (options.find((o) => o.value === defaultValue) ?? null) : null;

  return (
    <ComboboxPrimitive.Root<ComboboxOption>
      name={name}
      items={options}
      defaultValue={initial}
      required={required}
      autoHighlight
      filter={matchesOption}
      itemToStringLabel={(item) => item.label}
      itemToStringValue={(item) => item.value}
      isItemEqualToValue={(a, b) => a.value === b.value}
    >
      <div
        data-slot="combobox-control"
        className={cn(
          "relative flex w-full items-center border border-border bg-background text-foreground transition-colors focus-within:border-foreground focus-within:ring-2 focus-within:ring-ring/40",
          className,
        )}
      >
        <ComboboxPrimitive.Input
          id={id}
          aria-label={ariaLabel}
          placeholder={placeholder}
          className="h-[46px] w-full bg-transparent py-2.5 pr-16 pl-3.5 text-base text-foreground outline-none placeholder:text-muted-foreground/75"
        />
        <div className="absolute right-2 flex items-center gap-0.5">
          <ComboboxPrimitive.Clear
            aria-label="Clear selection"
            className="inline-flex size-7 cursor-pointer items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
          >
            <HugeiconsIcon icon={Cancel01Icon} size={14} strokeWidth={2} />
          </ComboboxPrimitive.Clear>
          <ComboboxPrimitive.Trigger
            aria-label="Toggle options"
            className="inline-flex size-7 cursor-pointer items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
          >
            <HugeiconsIcon icon={ArrowDown01Icon} size={15} strokeWidth={2} />
          </ComboboxPrimitive.Trigger>
        </div>
      </div>

      <ComboboxPrimitive.Portal>
        <ComboboxPrimitive.Positioner sideOffset={4} align="start" className="z-50">
          <ComboboxPrimitive.Popup
            data-slot="combobox-content"
            className="max-h-72 w-(--anchor-width) min-w-[240px] overflow-y-auto border border-foreground/30 bg-popover p-1 text-popover-foreground shadow-xl outline-none"
          >
            <ComboboxPrimitive.Empty className="px-3 py-2.5 text-sm text-muted-foreground empty:hidden">
              {emptyMessage}
            </ComboboxPrimitive.Empty>
            <ComboboxPrimitive.List className="flex flex-col gap-0.5">
              {(item: ComboboxOption) => (
                <ComboboxPrimitive.Item
                  key={item.value}
                  value={item}
                  className="group flex cursor-pointer items-center justify-between gap-3 px-2.5 py-2 text-sm text-popover-foreground outline-none select-none data-highlighted:bg-primary data-highlighted:text-primary-foreground"
                >
                  <span className="flex min-w-0 items-baseline gap-2">
                    <span className="truncate font-medium">{item.label}</span>
                    {item.meta && (
                      <span className="shrink-0 font-mono text-xs text-muted-foreground group-data-[highlighted]:text-primary-foreground/75">
                        {item.meta}
                      </span>
                    )}
                  </span>
                  <ComboboxPrimitive.ItemIndicator className="inline-flex shrink-0 items-center">
                    <HugeiconsIcon icon={Tick02Icon} size={14} strokeWidth={2.4} />
                  </ComboboxPrimitive.ItemIndicator>
                </ComboboxPrimitive.Item>
              )}
            </ComboboxPrimitive.List>
          </ComboboxPrimitive.Popup>
        </ComboboxPrimitive.Positioner>
      </ComboboxPrimitive.Portal>
    </ComboboxPrimitive.Root>
  );
}
