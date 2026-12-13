import { HttpError } from '../errors.js';
import { readJson, sendJson } from '../http.js';

const invalid = (field, message) =>
  new HttpError(400, 'validation_failed', 'The author is not valid.', [{ field, message }]);

export default function authors(router, ctx) {
  router.add('GET', '/authors', (req, res) => sendJson(res, 200, { items: ctx.authors.list() }));

  router.add('GET', '/authors/:id', (req, res, { id }) => {
    const author = ctx.authors.get(id);
    if (!author) throw new HttpError(404, 'not_found', 'Author not found.');
    sendJson(res, 200, author);
  });

  router.add('POST', '/authors', async (req, res) => {
    const input = await readJson(req);
    if (!input || typeof input !== 'object') throw invalid('body', 'must be a JSON object');
    if (typeof input.name !== 'string' || input.name.length < 1 || input.name.length > 120) {
      throw invalid('name', 'must be 1 to 120 characters');
    }
    if (input.born !== undefined && !Number.isInteger(input.born)) throw invalid('born', 'must be an integer year');
    const author = ctx.authors.create({ name: input.name, born: input.born });
    res.writeHead(201, { 'content-type': 'application/json', location: `/authors/${author.id}` });
    res.end(JSON.stringify(author));
  });
}
