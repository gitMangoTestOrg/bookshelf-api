import http from 'node:http';
import { createApp } from '../../src/app.js';
import { createCollection } from '../../src/store.js';

export async function startTestServer() {
  const books = createCollection();
  const authors = createCollection();
  const server = http.createServer(await createApp({ books, authors, env: {} }));
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  return {
    url: `http://127.0.0.1:${port}`,
    books,
    authors,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}
