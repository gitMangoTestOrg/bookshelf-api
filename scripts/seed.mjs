// Writes the sample catalogue in fixtures/catalogue.json to DATA_FILE, when that file does not exist yet.
// Usage: npm run seed   (DATA_FILE defaults to ./data/bookshelf.json, as in the server)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createFileStorage } from '../src/storage.js';

const file = process.env.DATA_FILE ?? './data/bookshelf.json';
if (fs.existsSync(file)) {
  console.log(`${file} already exists; nothing to seed.`);
  process.exit(0);
}

const here = path.dirname(fileURLToPath(import.meta.url));
const catalogue = JSON.parse(fs.readFileSync(path.join(here, '..', 'fixtures', 'catalogue.json'), 'utf8'));
const createdAt = new Date().toISOString();

const authorById = new Map();
const authors = catalogue.authors.map((a, i) => {
  const author = { id: String(i + 1), name: a.name, born: a.born, createdAt };
  authorById.set(a.key, author);
  return author;
});

const books = catalogue.books.map((b, i) => {
  const author = authorById.get(b.authorKey);
  if (!author) throw new Error(`book "${b.title}" names unknown author ${b.authorKey}`);
  return { id: String(i + 1), title: b.title, author: author.name, authorId: author.id, year: b.year, isbn: b.isbn, createdAt };
});

createFileStorage(file).save({ books, authors });
console.log(`seeded ${authors.length} authors and ${books.length} books into ${file}`);
