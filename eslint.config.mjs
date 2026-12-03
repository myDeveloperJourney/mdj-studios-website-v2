import nextConfig from "eslint-config-next";
import nextTypescript from "eslint-config-next/typescript";

const eslintConfig = [
  {
    ignores: ["sites/**"],
  },
  ...nextConfig,
  ...nextTypescript,
];

export default eslintConfig;
