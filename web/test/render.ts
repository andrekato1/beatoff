/**
 * Renders server components (pages, layouts) to HTML the way Next does on the server, async
 * components included, and parses the result so tests can query it. Runs in the Node environment.
 */
import { within } from "@testing-library/dom";
import { JSDOM } from "jsdom";
import { isValidElement, type ReactElement, type ReactNode } from "react";
import { prerender } from "react-dom/static";

/** Renders to a parsed document. Returns the body, Testing Library queries bound to it, and its text. */
export async function renderPage(node: ReactNode | Promise<ReactNode>) {
  const { prelude } = await prerender(await node);
  const html = await new Response(prelude).text();
  const { document } = new JSDOM(html).window;
  const body = document.body;
  return { html, body, ...within(body), text: squash(body.textContent ?? "") };
}

/** Collapses whitespace, for comparing rendered text. */
export const squash = (s: string) => s.replace(/\s+/g, " ").trim();

/**
 * Finds the server actions bound to <form action={...}> in a rendered element tree, in document
 * order. Only looks through host elements and fragments, not inside other components.
 */
export function formActions(node: ReactNode): ((fd: FormData) => Promise<unknown>)[] {
  const found: ((fd: FormData) => Promise<unknown>)[] = [];
  const walk = (n: ReactNode) => {
    if (Array.isArray(n)) return n.forEach(walk);
    if (!isValidElement(n)) return;
    const el = n as ReactElement<{ action?: unknown; formAction?: unknown; children?: ReactNode }>;
    for (const a of [el.props.action, el.props.formAction]) {
      if (typeof a === "function") found.push(a as (fd: FormData) => Promise<unknown>);
    }
    walk(el.props.children);
  };
  walk(node);
  return found;
}
