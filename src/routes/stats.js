import { sendJson } from '../http.js';

// The catalogue at a glance: book and author counts, how many books are rated, and their average.
export default function stats(router, ctx) {
  router.add('GET', '/stats', (req, res) => {
    const books = ctx.books.list();
    const rated = books.filter((book) => (book.ratingCount ?? 0) > 0);
    const totalOfAverages = rated.reduce((total, book) => total + book.ratingSum / book.ratingCount, 0);
    const averageRating = rated.length ? Math.round((totalOfAverages / rated.length) * 10) / 10 : null;
    const booksByDecade = {};
    for (const book of books) {
      if (!Number.isInteger(book.year)) continue;
      const decade = `${Math.floor(book.year / 10) * 10}s`;
      booksByDecade[decade] = (booksByDecade[decade] ?? 0) + 1;
    }
    sendJson(res, 200, {
      books: books.length,
      authors: ctx.authors.list().length,
      ratedBooks: rated.length,
      averageRating,
      booksByDecade,
    });
  });
}
