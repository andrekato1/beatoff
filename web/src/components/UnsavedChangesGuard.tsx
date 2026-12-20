"use client";

import { useEffect, useRef } from "react";

const DEFAULT_MESSAGE = "You have unsaved changes. Leave this page anyway?";

function snapshotForm(form: HTMLFormElement): string {
  const parts: string[] = [];
  for (const el of form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(
    "input, textarea, select",
  )) {
    if (el instanceof HTMLInputElement && (el.type === "checkbox" || el.type === "radio")) {
      parts.push(`${el.name}:${el.value}:${el.checked}`);
    } else {
      parts.push(`${el.name}:${el.value}`);
    }
  }
  return parts.join("\0");
}

function isLeavingLink(event: MouseEvent): boolean {
  if (event.defaultPrevented || event.button !== 0) return false;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
  if (!(link instanceof HTMLAnchorElement)) return false;
  if ((link.target && link.target !== "_self") || link.hasAttribute("download")) return false;
  const current = new URL(window.location.href);
  const next = new URL(link.href, current);
  return next.origin !== current.origin || next.pathname !== current.pathname || next.search !== current.search;
}

export interface UnsavedChangesGuardProps {
  /** Changing this key resets the clean baseline (e.g. after a save or undo redirect). */
  resetKey?: string;
  /** Confirmation prompt shown when navigating away via an in-page link. */
  message?: string;
  children: React.ReactNode;
}

/**
 * Watches every form inside its subtree and warns before reloading, closing the tab,
 * or following a link away while any form has unsaved edits.
 */
export function UnsavedChangesGuard({ resetKey = "", message = DEFAULT_MESSAGE, children }: UnsavedChangesGuardProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const baselinesRef = useRef(new WeakMap<HTMLFormElement, string>());
  const dirtyRef = useRef(false);

  // Capture clean baselines on mount and whenever a save/undo completes.
  useEffect(() => {
    const root = rootRef.current!;
    const baselines = new WeakMap<HTMLFormElement, string>();
    for (const form of root.querySelectorAll("form")) {
      baselines.set(form, snapshotForm(form));
    }
    baselinesRef.current = baselines;
    dirtyRef.current = false;
  }, [resetKey]);

  // Listen for form edits, form submissions, reloads, and outgoing link clicks.
  useEffect(() => {
    const root = rootRef.current!;

    const recompute = () => {
      let dirty = false;
      for (const form of root.querySelectorAll("form")) {
        if (snapshotForm(form) !== baselinesRef.current.get(form)) {
          dirty = true;
          break;
        }
      }
      dirtyRef.current = dirty;
    };

    const onSubmit = () => {
      dirtyRef.current = false;
    };

    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!dirtyRef.current) return;
      event.preventDefault();
      event.returnValue = "";
    };

    const onClick = (event: MouseEvent) => {
      if (!dirtyRef.current || !isLeavingLink(event)) return;
      if (window.confirm(message)) {
        dirtyRef.current = false;
      } else {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    };

    root.addEventListener("input", recompute, true);
    root.addEventListener("change", recompute, true);
    root.addEventListener("reset", recompute, true);
    root.addEventListener("submit", onSubmit, true);
    window.addEventListener("beforeunload", onBeforeUnload);
    // Capture on window so this runs before document-level PageTransition and next/link handlers.
    window.addEventListener("click", onClick, true);

    return () => {
      root.removeEventListener("input", recompute, true);
      root.removeEventListener("change", recompute, true);
      root.removeEventListener("reset", recompute, true);
      root.removeEventListener("submit", onSubmit, true);
      window.removeEventListener("beforeunload", onBeforeUnload);
      window.removeEventListener("click", onClick, true);
    };
  }, [message]);

  return <div ref={rootRef}>{children}</div>;
}
