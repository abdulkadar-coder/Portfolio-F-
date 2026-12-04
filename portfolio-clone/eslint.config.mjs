import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "build/**",
      "tools/**",
      "next-env.d.ts",
    ],
  },
  {
    rules: {
      // The site is a static export with `images.unoptimized`, so plain <img>
      // elements are intentional and avoid an unnecessary optimization layer.
      "@next/next/no-img-element": "off",
    },
  },
];

export default eslintConfig;
