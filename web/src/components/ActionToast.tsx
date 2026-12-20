"use client";

import { useEffect, useId, useRef, useState } from "react";

const TICK_MS = 100;
const UNDO_DURATION_MS = 8000;
const PLAIN_DURATION_MS = 5000;

type AriaNotifyDocument = Document & { ariaNotify?: (announcement: string) => void };

export interface ActionToastProps {
  /** Message to display after a save or change. */
  message?: string;
  /** Unique token for the toast instance (e.g. audit ID) so repeated messages re-open it. */
  toastKey?: string;
  /** Optional server action bound to reverse the change. */
  undoAction?: () => Promise<void>;
  /** Auto-dismiss timeout in milliseconds (defaults to 8s with undo, 5s without). */
  durationMs?: number;
}

function ToastPanel({
  message,
  undoAction,
  duration,
  liveRef,
}: {
  message: string;
  undoAction?: () => Promise<void>;
  duration: number;
  liveRef: React.RefObject<HTMLDivElement | null>;
}) {
  const toastId = useId();
  const popoverRef = useRef<HTMLDivElement>(null);
  const priorFocusRef = useRef<HTMLElement | null>(null);

  const [open, setOpen] = useState(true);
  const [remainingMs, setRemainingMs] = useState(duration);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  const paused = hovered || focused;

  // Announce the toast message and strip transient query params so reloads don't replay it.
  useEffect(() => {
    const text = undoAction ? `${message} Actions available.` : message;
    const doc = document as AriaNotifyDocument;
    if (typeof doc.ariaNotify === "function") {
      doc.ariaNotify(text);
    } else {
      liveRef.current!.textContent = text;
    }

    const url = new URL(window.location.href);
    if (url.searchParams.has("ok") || url.searchParams.has("undo") || url.searchParams.has("error")) {
      url.searchParams.delete("ok");
      url.searchParams.delete("undo");
      url.searchParams.delete("error");
      window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
    }
  }, [message, undoAction, liveRef]);

  // Promote to the Top Layer when the native Popover API is available.
  useEffect(() => {
    const el = popoverRef.current;
    if (el && typeof el.showPopover === "function") el.showPopover();
  }, []);

  // Auto-dismiss countdown; pauses while hovered or focused.
  useEffect(() => {
    if (!open || paused) return;
    const id = window.setInterval(() => {
      setRemainingMs((prev) => {
        const next = prev - TICK_MS;
        if (next <= 0) {
          setOpen(false);
          return 0;
        }
        return next;
      });
    }, TICK_MS);
    return () => window.clearInterval(id);
  }, [open, paused]);

  if (!open) return null;

  const dismiss = (restoreFocus: boolean) => {
    setOpen(false);
    if (restoreFocus && priorFocusRef.current?.isConnected) {
      priorFocusRef.current.focus();
    }
  };

  const secondsLeft = Math.max(1, Math.ceil(remainingMs / 1000));
  const progress = Math.max(0, Math.min(100, (remainingMs / duration) * 100));

  return (
    <div
      ref={popoverRef}
      id={toastId}
      popover="manual"
      data-open="true"
      className="action-toast"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          priorFocusRef.current = e.relatedTarget instanceof HTMLElement ? e.relatedTarget : null;
        }
        setFocused(true);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setFocused(false);
        }
      }}
    >
      <div className="action-toast-body">
        <span className="action-toast-msg">{message}</span>
        <div className="action-toast-actions">
          <span className="action-toast-timer" aria-hidden="true">
            {secondsLeft}s
          </span>
          {undoAction && (
            <form action={undoAction} onSubmit={() => dismiss(false)}>
              <button className="btn btn-small btn-primary" type="submit">
                Undo
              </button>
            </form>
          )}
          <button
            type="button"
            className="action-toast-close"
            popoverTarget={toastId}
            popoverTargetAction="hide"
            aria-label="Dismiss notification"
            onClick={() => dismiss(true)}
          >
            ×
          </button>
        </div>
      </div>
      <div className="action-toast-track" aria-hidden="true">
        <div className="action-toast-bar" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}

/** Timed bottom-corner toast with progress bar, hover/focus pause, and optional Undo action. */
export function ActionToast({ message, toastKey, undoAction, durationMs }: ActionToastProps) {
  const liveRef = useRef<HTMLDivElement>(null);
  const duration = durationMs ?? (undoAction ? UNDO_DURATION_MS : PLAIN_DURATION_MS);

  return (
    <div role="region" aria-label="Notifications" className="toast-region">
      <p className="sr-only">Screen reader announcements</p>
      <div ref={liveRef} className="sr-only" aria-live="polite" aria-atomic="true" />
      {message && (
        <ToastPanel
          key={`${toastKey ?? ""}:${message}`}
          message={message}
          undoAction={undoAction}
          duration={duration}
          liveRef={liveRef}
        />
      )}
    </div>
  );
}
