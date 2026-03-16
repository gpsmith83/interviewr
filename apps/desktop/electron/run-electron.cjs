const { spawn } = require('node:child_process');

const rendererUrl = process.env.RENDERER_URL || 'http://localhost:5173';

const isWin = process.platform === 'win32';
const command = isWin ? 'npx electron .' : 'npx electron .';

const child = spawn(command, {
  stdio: 'inherit',
  shell: true,
  env: {
    ...process.env,
    RENDERER_URL: rendererUrl,
  },
});

child.on('exit', (code) => process.exit(code ?? 1));
