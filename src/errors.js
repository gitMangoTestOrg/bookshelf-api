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

export function errorBody(err) {
  if (err instanceof HttpError) return { error: { code: err.code, message: err.message, details: err.details } };
  return { error: { code: 'internal', message: err.message } };
}
