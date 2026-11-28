import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";
import jsdoc from "eslint-plugin-jsdoc";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // The code conventions in CLAUDE.md ("Code conventions (web/)") that a tool can check.
  {
    rules: {
      eqeqeq: ["error", "always"],
      // `import type` for type-only imports. `typeof import("...")` stays allowed for vi.mock's importOriginal.
      "@typescript-eslint/consistent-type-imports": ["error", { disallowTypeAnnotations: false }],
    },
  },
  {
    files: ["src/**", "test/**", "scripts/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["../*"],
              message: "Import from outside this folder with the @/ alias (web/src) or @test/ (web/test).",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    // Tests, and Next.js convention files whose exports the framework names (pages, layouts, route handlers).
    // shadcn/ui primitives in src/components/ui are vendor code, kept as generated.
    ignores: [
      "src/**/*.test.{ts,tsx}",
      "src/**/page.tsx",
      "src/**/layout.tsx",
      "src/**/route.ts",
      "src/components/ui/**",
    ],
    plugins: { jsdoc },
    rules: {
      "jsdoc/require-jsdoc": [
        "error",
        {
          publicOnly: true,
          require: { FunctionDeclaration: true },
          contexts: ["ExportNamedDeclaration > VariableDeclaration > VariableDeclarator > ArrowFunctionExpression"],
          // --fix would insert empty /** */ stubs. The comment has to be written.
          enableFixer: false,
        },
      ],
      "jsdoc/no-blank-blocks": "error",
    },
  },
  // Last, so it turns off every formatting rule above. Prettier owns formatting.
  prettier,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
