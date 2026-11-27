import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    // Stubs server-only and the Next.js request APIs (redirect, cookies, revalidatePath).
    setupFiles: ["./test/setup.ts"],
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
        statements: 34,
        branches: 23,
        functions: 38,
        lines: 33,
      },
    },
  },
});
