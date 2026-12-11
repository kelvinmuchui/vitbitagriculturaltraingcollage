import { spawn } from 'node:child_process';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const viteCli = path.join(projectRoot, 'node_modules', 'vite', 'bin', 'vite.js');
const children = [];
let stopping = false;

const stop = (exitCode) => {
  if (stopping) return;
  stopping = true;
  process.exitCode = exitCode;
  children.forEach((child) => {
    if (child.exitCode === null) child.kill();
  });
};

const start = (name, args, extraEnv = {}) => {
  const child = spawn(process.execPath, args, {
    cwd: projectRoot,
    stdio: 'inherit',
    env: { ...process.env, ...extraEnv },
  });
  children.push(child);
  child.on('error', (error) => {
    console.error(`Could not start ${name}:`, error);
    stop(1);
  });
  child.on('exit', (code, signal) => {
    if (!stopping) {
      console.error(`${name} exited unexpectedly (${signal || code}).`);
      stop(code ?? 1);
    }
  });
};

const findAvailablePort = (port, excludedPorts = new Set()) => {
  if (excludedPorts.has(port)) return findAvailablePort(port + 1, excludedPorts);
  return new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.once('error', (error) => {
      if (error.code === 'EADDRINUSE' && port < 65535) {
        findAvailablePort(port + 1, excludedPorts).then(resolve, reject);
        return;
      }
      reject(error);
    });
    probe.listen(port, '0.0.0.0', () => {
      probe.close((error) => error ? reject(error) : resolve(port));
    });
  });
};

process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));

const startDevelopmentServers = async () => {
  const apiPort = await findAvailablePort(Number(process.env.API_PORT || 3001));
  const vitePort = await findAvailablePort(
    Number(process.env.VITE_PORT || 3000),
    new Set([apiPort]),
  );
  console.log(`Starting the Application API on port ${apiPort}.`);
  console.log(`Starting Vite on port ${vitePort}.`);
  start('Application API', ['server.js'], { PORT: String(apiPort), API_PORT: String(apiPort) });
  start('Vite development server', [
    viteCli,
    `--port=${vitePort}`,
    '--host=0.0.0.0',
    '--strictPort',
  ], {
    VITE_API_PORT: String(apiPort),
    VITE_PORT: String(vitePort),
  });
};

startDevelopmentServers().catch((error) => {
  console.error('Could not find an available port for the Application API:', error);
  stop(1);
});
