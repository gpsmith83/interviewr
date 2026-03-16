const fs = require('node:fs');
const path = require('node:path');

const outDir = path.join(__dirname, '..', 'dist-electron');

/**
 * Rename specific compiled files to .cjs so they can be required from Electron
 * when the package is `type: module`.
 */
const renames = [
  { from: 'main.js', to: 'main.cjs' },
  { from: 'preload.js', to: 'preload.cjs' },
];

for (const r of renames) {
  const from = path.join(outDir, r.from);
  const to = path.join(outDir, r.to);
  if (fs.existsSync(from)) {
    fs.renameSync(from, to);
  }
}
