import http from 'node:http';
import { createApp } from './app.js';
import { loadConfig } from './config.js';
import { createCollection } from './store.js';
import { createFileStorage } from './storage.js';
import { installShutdown } from './shutdown.js';

let config;
try {
  config = loadConfig(process.env);
} catch (err) {
  console.error(err.message);
  process.exit(1);
}

const storage = createFileStorage(config.dataFile);
const data = storage.load();
const onChange = () => storage.save({ books: books.list(), authors: authors.list() });
const books = createCollection({ initial: data.books, onChange });
const authors = createCollection({ initial: data.authors, onChange });

const handler = await createApp({ books, authors, env: process.env });
const server = http.createServer(handler);
server.listen(config.port, () => console.log(`bookshelf-api listening on ${config.port}`));
installShutdown(server, { save: onChange });
