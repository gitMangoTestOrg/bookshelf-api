import { HttpError } from './errors.js';

// The book with this id, or the 404 answer every book route gives for an unknown one.
export function findBookOr404(books, id) {
  const book = books.get(id);
  if (!book) throw new HttpError(404, 'not_found', 'Book not found.');
  return book;
}
