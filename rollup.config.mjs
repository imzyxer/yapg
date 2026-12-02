import resolve from "@rollup/plugin-node-resolve";
import commonjs from "@rollup/plugin-commonjs";
import typescript from "@rollup/plugin-typescript";
import dts from "rollup-plugin-dts";
import terser from "@rollup/plugin-terser";

import pkg from "./package.json" with { type: "json" };
const production = !process.env.ROLLUP_WATCH;

export default [
  {
    input: "src/index.ts",
    output: [
      {
        dir: "dist",
        entryFileNames: pkg.main.slice("dist/".length),
        format: "cjs",
        sourcemap: !production,
        exports: "default",
      },
      {
        dir: "dist",
        entryFileNames: pkg.module.slice("dist/".length),
        format: "esm",
        sourcemap: !production,
        exports: "default",
      },
    ],
    plugins: [
      resolve(),
      commonjs(),
      typescript({ tsconfig: "./tsconfig.json" }),
      terser(),
    ],
  },
  {
    input: "dist/types/index.d.ts",
    output: [{ file: "dist/index.d.ts", format: "esm" }],
    plugins: [dts()],
  },
];
