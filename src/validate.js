// Validation of book payloads: validateBook(input, { partial }) → { ok, errors: [{ field, message }] }.
const FIELDS = ['title', 'author', 'year', 'isbn', 'authorId'];

export function validIsbn(value) {
  const s = value.replace(/-/g, '');
  if (/^\d{9}[\dX]$/.test(s)) {
    let sum = 0;
    for (let i = 0; i < 10; i++) sum += (s[i] === 'X' ? 10 : Number(s[i])) * (10 - i);
    return sum % 11 === 0;
  }
  if (/^\d{13}$/.test(s)) {
    let sum = 0;
    for (let i = 0; i < 13; i++) sum += Number(s[i]) * (i % 2 === 0 ? 1 : 3);
    return sum % 10 === 0;
  }
  return false;
}

export function validateBook(input, { partial = false } = {}) {
  const errors = [];
  const fail = (field, message) => errors.push({ field, message });
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, errors: [{ field: 'body', message: 'must be a JSON object' }] };
  }
  for (const key of Object.keys(input)) if (!FIELDS.includes(key)) fail(key, 'is not a known field');
  const checkIfPresent = (key) => !partial || input[key] !== undefined;

  if (checkIfPresent('title') && (typeof input.title !== 'string' || input.title.length < 1 || input.title.length > 200)) {
    fail('title', 'must be 1 to 200 characters');
  }
  if (checkIfPresent('author') && (typeof input.author !== 'string' || !input.author.trim())) {
    fail('author', 'is required');
  }
  if (checkIfPresent('year')) {
    const max = new Date().getFullYear() + 1;
    if (!Number.isInteger(input.year) || input.year < 1450 || input.year > max) {
      fail('year', `must be an integer from 1450 to ${max}`);
    }
  }
  if (input.isbn !== undefined && (typeof input.isbn !== 'string' || !validIsbn(input.isbn))) {
    fail('isbn', 'must be a valid ISBN-10 or ISBN-13');
  }
  if (input.authorId !== undefined && typeof input.authorId !== 'string') fail('authorId', 'must be a string');
  return { ok: errors.length === 0, errors };
}
