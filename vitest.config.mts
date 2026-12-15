import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
  test: {
    environment: "jsdom",
    coverage: {
      provider: "v8",
      include: ["app/**/*.{ts,tsx}", "components/landing/**/*.{ts,tsx}", "lib/**/*.{ts,tsx}"],
      reporter: ["text", "json-summary", "lcov"],
      thresholds: { lines: 80, statements: 80, functions: 80, branches: 80 },
    },
  },
});
