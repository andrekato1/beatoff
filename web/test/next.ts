/**
 * Stand-ins for the Next.js request APIs that server code calls. test/setup.ts wires them
 * in with vi.mock, so every test file gets them.
 */
import { vi } from "vitest";

/** What `redirect()` throws in tests, so code stops at the redirect the way it does in Next. */
export class RedirectError extends Error {
  constructor(public readonly url: string) {
    super(`NEXT_REDIRECT ${url}`);
  }
}

/** What `notFound()` throws in tests. */
export class NotFoundError extends Error {
  constructor() {
    super("NEXT_NOT_FOUND");
  }
}

type Cookie = { name: string; value: string; [key: string]: unknown };

/** The cookies of the current fake request. Cleared before every test. */
export const cookieJar = new Map<string, Cookie>();

export const cookieStore = {
  get: (name: string) => cookieJar.get(name),
  has: (name: string) => cookieJar.has(name),
  getAll: () => [...cookieJar.values()],
  set: vi.fn((name: string | Cookie, value?: string, options: Record<string, unknown> = {}) => {
    const c = typeof name === "string" ? { ...options, name, value: value ?? "" } : name;
    cookieJar.set(c.name, c);
  }),
  delete: vi.fn((name: string) => {
    cookieJar.delete(name);
  }),
};

export const revalidatePath = vi.fn();
export const revalidateTag = vi.fn();

/** Runs a server action or page that should redirect, and returns the URL it redirected to. */
export async function redirectOf(run: () => unknown): Promise<string> {
  try {
    await run();
  } catch (err) {
    if (err instanceof RedirectError) return err.url;
    throw err;
  }
  throw new Error("Expected a redirect, but none happened.");
}

/** Splits a redirect URL into its path, hash and decoded query parameters, for readable assertions. */
export function parseRedirect(url: string) {
  const u = new URL(url, "http://test.local");
  return { path: u.pathname, hash: u.hash.slice(1), params: Object.fromEntries(u.searchParams) };
}
