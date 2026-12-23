// Imports books from a CSV file with the header title,author,year,isbn.
// Usage: node scripts/import-csv.mjs <file.csv> [api-url]
import fs from 'node:fs';
import { validateBook } from '../src/validate.js';

const [file, base = 'http://127.0.0.1:3000'] = process.argv.slice(2);
if (!file) {
  console.error('usage: node scripts/import-csv.mjs <file.csv> [api-url]');
  process.exit(2);
}

const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/).filter((line) => line.trim());
const [header, ...rows] = lines;
if (header !== 'title,author,year,isbn') {
  console.error('the header must be title,author,year,isbn');
  process.exit(2);
}

let created = 0;
const rejected = [];
for (const [i, row] of rows.entries()) {
  const [title, author, year, isbn] = row.split(',');
  const book = { title, author, year: Number(year), ...(isbn ? { isbn } : {}) };
  const checked = validateBook(book);
  if (!checked.ok) {
    rejected.push({ line: i + 2, errors: checked.errors });
    continue;
  }
  const res = await fetch(`${base}/books`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(book),
  });
  if (res.status === 201) created++;
  else rejected.push({ line: i + 2, status: res.status });
}

console.log(`created ${created}`);
console.log(`rejected ${rejected.length}`);
for (const r of rejected) console.log(JSON.stringify(r));
