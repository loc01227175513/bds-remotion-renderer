// bundle.js - Pre-bundle Remotion composition at build time
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const entryPoint = path.join(__dirname, 'remotion', 'index.ts');
const outDir = path.join(__dirname, 'remotion-bundle');

async function main() {
  console.log(`[Bundle] Pre-bundling Remotion from ${entryPoint}...`);
  const loc = await bundle({
    entryPoint,
    outDir,
  });
  console.log(`[Bundle] Successfully pre-bundled to: ${loc}`);
}

main().catch((err) => {
  console.error('[Bundle] Build-time bundle failed:', err);
  process.exit(1);
});
