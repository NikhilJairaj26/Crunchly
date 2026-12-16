/**
 * `next dev --webpack` on the WebAssembly compiler, for PCs where Windows blocks Next's native one.
 * Next 16.5 looks for an installed @next/swc-wasm-nodejs in the wrong folder, so tell it where it is.
 */
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { dirname } from "node:path";

const require = createRequire(import.meta.url);
const next = require.resolve("next/dist/bin/next");
const env = { ...process.env, NEXT_TEST_WASM_DIR: dirname(require.resolve("@next/swc-wasm-nodejs/package.json")) };
spawn(process.execPath, [next, "dev", "--webpack", ...process.argv.slice(2)], { stdio: "inherit", env }).on("exit", (code) => process.exit(code ?? 0));
