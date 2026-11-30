"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Navigation link that sets `aria-current="page"` and applies `activeClassName` when the route matches. */
export function NavLink({
  href,
  exact = false,
  alsoMatchPrefix,
  activeClassName,
  className,
  ...props
}: ComponentProps<typeof Link> & {
  href: string;
  exact?: boolean;
  alsoMatchPrefix?: string;
  activeClassName?: string;
}) {
  const pathname = usePathname();
  const active = exact
    ? pathname === href || (alsoMatchPrefix !== undefined && pathname.startsWith(alsoMatchPrefix))
    : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(className, active && activeClassName)}
      {...props}
    />
  );
}
