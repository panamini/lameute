import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const MIME_TYPES = new Map([
  ['.css', 'text/css; charset=utf-8'],
  ['.html', 'text/html; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.svg', 'image/svg+xml'],
]);

function resolveRequestPath(root, pathname) {
  const decoded = decodeURIComponent(pathname);
  const relative = decoded === '/' ? 'index.html' : decoded.replace(/^\/+/, '');
  const absolute = resolve(root, relative);
  const rootPrefix = root.endsWith(sep) ? root : `${root}${sep}`;
  return absolute === root || absolute.startsWith(rootPrefix) ? absolute : null;
}

export async function startStaticServer({ root = '.', port = 4173, host = '127.0.0.1' } = {}) {
  const absoluteRoot = resolve(root);
  const server = createServer(async (request, response) => {
    try {
      const url = new URL(request.url ?? '/', `http://${request.headers.host ?? 'localhost'}`);
      const filePath = resolveRequestPath(absoluteRoot, url.pathname);
      if (!filePath) {
        response.writeHead(403).end('Forbidden');
        return;
      }

      const info = await stat(filePath);
      if (!info.isFile()) throw new Error('Not a file');

      response.writeHead(200, {
        'Cache-Control': 'no-store',
        'Content-Length': info.size,
        'Content-Type': MIME_TYPES.get(extname(filePath)) ?? 'application/octet-stream',
      });
      createReadStream(filePath).pipe(response);
    } catch {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found');
    }
  });

  await new Promise((resolveReady, reject) => {
    server.once('error', reject);
    server.listen(port, host, resolveReady);
  });

  return server;
}

function parseArguments(args) {
  const options = { root: '.', port: 4173, host: '127.0.0.1' };
  for (let index = 0; index < args.length; index += 1) {
    const key = args[index];
    const value = args[index + 1];
    if (key === '--root' && value) options.root = value;
    if (key === '--port' && value) options.port = Number(value);
    if (key === '--host' && value) options.host = value;
    if (key === '--root' || key === '--port' || key === '--host') index += 1;
  }
  return options;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const options = parseArguments(process.argv.slice(2));
  const server = await startStaticServer(options);
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : options.port;
  console.log(`La Meute is running at http://${options.host}:${port}`);
}
