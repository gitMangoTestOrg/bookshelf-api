# bookshelf-api reference

Every endpoint of the API as it is on `main`. Bodies are JSON. Every error has the same shape:

```json
{ "error": { "code": "not_found", "message": "Book not found." } }
```

Codes: `invalid_json`, `validation_failed`, `not_found`, `method_not_allowed`, `payload_too_large`,
`invalid_year_range`, `invalid_sort`, `invalid_pagination`, `rate_limited` and `internal`. A 500 answers
`internal` with a `requestId` and no details.

## Books

### GET /books

Answers `{ "items": [...] }`. Optional query parameters:

| Parameter | Meaning |
| --- | --- |
| `q` | Keeps books whose title or author contains the text, ignoring case and accents. |
| `yearFrom`, `yearTo` | Keeps books published in that range, both years included. Either may be absent. |
| `sort` | `title`, `-title`, `year` or `-year`; the minus means descending. |
| `page` | Page number, from 1. Default 1. |
| `limit` | Books per page, from 1 to 100. Default 20. |

With pagination, the answer also has `page`, `limit`, `total` and `pages`.

### GET /books/:id

Answers the book with `200`, or `404 not_found`. Sends an `etag`; a request with a matching
`if-none-match` gets `304` with no body.

### POST /books

Creates a book from `title` (1 to 200 characters), `author`, `year` (an integer from 1450 to next year),
and optional `isbn` (ISBN-10 or ISBN-13) and `authorId`. Answers `201` with the book and a `location`
header, `400 invalid_json`, or `400 validation_failed` with `details` naming each field.

### PUT /books/:id

Changes the fields sent, with the same rules as POST. Answers `200` with the book, or `404 not_found`.

### DELETE /books/:id

Answers `204` with no body, or `404 not_found`.

## Ratings

### POST /books/:id/ratings

Body `{ "score": n }`, with `n` an integer from 1 to 5. Answers `201` with the book's `{ count, average }`,
`400 validation_failed` for any other score, or `404 not_found`.

### GET /books/:id/ratings

Answers `{ "count": n, "average": x }`, the average rounded to one decimal. `average` is `null` when the
book is unrated.

## Authors

### GET /authors

Answers `{ "items": [...] }`.

### GET /authors/:id

Answers the author, or `404 not_found`.

### POST /authors

Body `{ "name": "...", "born": 1775 }`; `name` is 1 to 120 characters and `born` an optional integer year.
Answers `201` with a `location` header, or `400 validation_failed`.

### GET /authors/:id/books

Answers `{ "items": [...] }`, the books whose `authorId` is that author, or `404 not_found`.

## Catalogue

### GET /stats

Answers `{ books, authors, ratedBooks, averageRating, booksByDecade }`. `averageRating` is the mean of
each rated book's own average, rounded to one decimal, `null` when nothing is rated. `booksByDecade` maps
a decade such as `"1990s"` to a count.

### GET /health

Answers `200` with `{ "status": "ok" }`. It is exempt from the rate limit.

## Headers

- Rate limit: every answer except `/health` carries `x-ratelimit-limit` and `x-ratelimit-remaining`. Over the limit a client
  gets `429 rate_limited` with a `retry-after` in seconds.
- ETag: `GET /books/:id` only, as above.
- CORS: every answer carries `access-control-allow-origin`, set from `CORS_ORIGIN`. A preflight `OPTIONS`
  is answered `204` with the allowed methods and `content-type`.

## Environment variables

| Variable | Default | Meaning |
| --- | --- | --- |
| `PORT` | `3000` | The port the server listens on. |
| `DATA_FILE` | `./data/bookshelf.json` | Where books and authors are saved. |
| `LOG_LEVEL` | unset | One of `debug`, `info`, `warn`, `error`; unset is silent. |
| `RATE_LIMIT_PER_MINUTE` | `60` | Requests a client address may make a minute. |
| `CORS_ORIGIN` | `http://localhost:5173` | The origin allowed to call the API from a browser. |
