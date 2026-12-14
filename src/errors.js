import { randomUUID } from 'node:crypto';

export class HttpError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function statusOf(err) {
  return err instanceof HttpError ? err.status : 500;
}

// An HttpError answers its own message. Any other error gets a fixed message and a request id;
// its stack goes to stderr on one line, under that id.
export function errorBody(err) {
  if (err instanceof HttpError) return { error: { code: err.code, message: err.message, details: err.details } };
  const requestId = randomUUID();
  console.error(JSON.stringify({ requestId, stack: err.stack }));
  const message = process.env.NODE_ENV === 'production' ? 'Internal error' : err.message;
  return { error: { code: 'internal', message, requestId } };
}
