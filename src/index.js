import http from 'node:http';
import { createApp } from './app.js';
import { createCollection } from './store.js';

const handler = await createApp({ books: createCollection(), authors: createCollection(), env: process.env });
const port = Number(process.env.PORT ?? 3000);
http.createServer(handler).listen(port, () => console.log(`bookshelf-api listening on ${port}`));
