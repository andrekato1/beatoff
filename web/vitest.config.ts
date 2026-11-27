import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      "@test": fileURLToPath(new URL("./test", import.meta.url)),
    },
  },
  test: {
    // Stubs server-only and the Next.js request APIs (redirect, cookies, revalidatePath).
    setupFiles: ["./test/setup.ts"],
    // Each database test file starts its own in-memory PGlite in its first beforeEach. With many
    // files starting at once (or coverage on a slow runner) that can take longer than the 10s default.
    hookTimeout: 30_000,
    coverage: {
      provider: "v8",
      // Every source file counts, tested or not, so the numbers show the real gap to 100%.
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/**/*.test.{ts,tsx}", "src/**/*.d.ts"],
      reporter: ["text-summary", "text"],
      // The goal is 100%. These are a ratchet: CI fails if coverage drops below them, and
      // `npm run test:coverage` raises them in this file whenever coverage goes up. Commit the raise.
      // Never lower them.
      thresholds: {
        autoUpdate: (value) => Math.floor(value),
        statements: 100,
        branches: 100,
        functions: 100,
        lines: 100,
      },
    },
  },
});
