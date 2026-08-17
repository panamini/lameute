import assert from 'node:assert/strict';
import { startStaticServer } from './server.mjs';

const server = await startStaticServer({ root: 'dist', port: 0 });

try {
  const address = server.address();
  assert(address && typeof address === 'object');
  const origin = `http://127.0.0.1:${address.port}`;

  const checks = [
    ['/', '<title>La Meute</title>'],
    ['/src/main.js', 'initializeWorld();'],
    ['/src/model.js', 'simulateOrder'],
    ['/src/art.js', 'environmentMarkup'],
    ['/src/styles.css', '.game-layout'],
  ];

  for (const [path, marker] of checks) {
    const response = await fetch(`${origin}${path}`);
    assert.equal(response.status, 200, `${path} should return 200`);
    const body = await response.text();
    assert(body.includes(marker), `${path} should contain ${marker}`);
  }

  const missing = await fetch(`${origin}/missing-file.svg`);
  assert.equal(missing.status, 404);
  console.log('Static production smoke test passed.');
} finally {
  await new Promise((resolveClose, reject) => {
    server.close((error) => (error ? reject(error) : resolveClose()));
  });
}
