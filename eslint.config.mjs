import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Browser games: exported builds (Unity WebGL), copied in as built.
    "public/games/**",
    // The travel map: built in its own project (seite_bauen.py), copied in.
    "public/weltkarte/**",
  ]),
]);

export default eslintConfig;
