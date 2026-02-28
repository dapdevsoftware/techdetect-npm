/**
 * Post-build script: generate an ESM wrapper (dist/index.mjs) from the
 * CJS output so the package works with both require() and import.
 */
const fs = require("fs");
const path = require("path");

const esmContent = `// ESM wrapper — re-exports from CJS build
import mod from "./index.js";
export const TechDetect = mod.TechDetect;
export const TechDetectError = mod.TechDetectError;
export default mod.TechDetect;
`;

fs.writeFileSync(
  path.join(__dirname, "..", "dist", "index.mjs"),
  esmContent,
  "utf8"
);

console.log("Created dist/index.mjs (ESM wrapper)");
