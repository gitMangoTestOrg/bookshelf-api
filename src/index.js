import http from 'node:http';
import { createApp } from './app.js';
import { createCollection } from './store.js';
import { createFileStorage } from './storage.js';

const storage = createFileStorage(process.env.DATA_FILE ?? './data/bookshelf.json');
const data = storage.load();
const onChange = () => storage.save({ books: books.list(), authors: authors.list() });
const books = createCollection({ initial: data.books, onChange });
const authors = createCollection({ initial: data.authors, onChange });

const handler = await createApp({ books, authors, env: process.env });
const port = Number(process.env.PORT ?? 3000);
http.createServer(handler).listen(port, () => console.log(`bookshelf-api listening on ${port}`));
