/** Runs before every test file: stubs server-only and the Next.js request APIs. */
import { beforeEach, vi } from "vitest";
import { NotFoundError, RedirectError, cookieJar, revalidatePath, revalidateTag } from "./next";

vi.mock("server-only", () => ({}));

vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  redirect: (url: string) => {
    throw new RedirectError(url);
  },
  notFound: () => {
    throw new NotFoundError();
  },
  usePathname: () => "/",
}));

vi.mock("next/cache", () => ({ revalidatePath, revalidateTag }));

vi.mock("next/headers", async () => {
  const { cookieStore } = await import("./next");
  return { cookies: async () => cookieStore, headers: async () => new Headers() };
});

beforeEach(() => {
  cookieJar.clear();
  vi.clearAllMocks();
});
