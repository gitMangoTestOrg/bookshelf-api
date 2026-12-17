import { HttpError } from './errors.js';

// A request body larger than this is refused, so one client cannot make the server buffer any amount.
export const MAX_BODY_BYTES = 1024 * 1024;

export function sendJson(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json' });
  res.end(JSON.stringify(body));
}

const tooLarge = () => new HttpError(413, 'payload_too_large', `The request body is larger than ${MAX_BODY_BYTES} bytes.`);

export async function readJson(req) {
  if (Number(req.headers['content-length']) > MAX_BODY_BYTES) throw tooLarge();
  let raw = '';
  let bytes = 0;
  for await (const chunk of req) {
    bytes += chunk.length;
    if (bytes > MAX_BODY_BYTES) throw tooLarge();
    raw += chunk;
  }
  try {
    return JSON.parse(raw);
  } catch {
    throw new HttpError(400, 'invalid_json', 'The request body is not valid JSON.');
  }
}
