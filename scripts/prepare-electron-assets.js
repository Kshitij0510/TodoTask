const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');

const copies = [
  {
    from: path.join(root, 'frontend', 'out'),
    to: path.join(root, 'electron-app', 'frontend-out'),
    label: 'Next.js static export',
  },
  {
    from: path.join(root, 'backend', 'dist'),
    to: path.join(root, 'electron-app', 'backend-dist'),
    label: 'NestJS backend build',
  },
  {
    from: path.join(root, 'backend', 'node_modules'),
    to: path.join(root, 'electron-app', 'backend-node_modules'),
    label: 'NestJS backend dependencies',
  },
];

for (const copy of copies) {
  if (!fs.existsSync(copy.from)) {
    throw new Error(`${copy.label} missing at ${copy.from}. Run the matching build first.`);
  }

  fs.rmSync(copy.to, { recursive: true, force: true });
  fs.cpSync(copy.from, copy.to, { recursive: true });
  console.log(`Copied ${copy.label} to ${copy.to}`);
}
