import nextConfig from "eslint-config-next";
import nextTypescript from "eslint-config-next/typescript";

const eslintConfig = [
  {
    ignores: [".next/**", "node_modules/**", "scripts/**"],
  },
  ...nextConfig,
  ...nextTypescript,
];

export default eslintConfig;
