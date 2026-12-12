import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRouter } from './router.js';
import { HttpError, errorBody, statusOf } from './errors.js';
import { sendJson } from './http.js';

const here = path.dirname(fileURLToPath(import.meta.url));

// Every .js file of a folder, in filename order. A missing folder has no files.
async function modulesIn(folder) {
  const dir = path.join(here, folder);
  if (!fs.existsSync(dir)) return [];
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.js')).sort();
  return Promise.all(files.map((f) => import(pathToFileURL(path.join(dir, f)).href)));
}

export async function createApp({ books, authors, env = {} }) {
  const ctx = { books, authors, env };
  const router = createRouter();
  for (const mod of await modulesIn('routes')) await mod.default(router, ctx);
  const middleware = (await modulesIn('middleware')).map((mod) => mod.default(ctx));

  const dispatch = async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const found = router.match(req.method, url.pathname);
    if (!found) throw new HttpError(404, 'not_found', `No route for ${url.pathname}.`);
    if (found.methodNotAllowed) throw new HttpError(405, 'method_not_allowed', `${req.method} is not allowed here.`);
    await found.handler(req, res, found.params);
  };

  return async (req, res) => {
    let i = 0;
    const next = () => {
      const mw = middleware[i++];
      return mw ? mw(req, res, next) : dispatch(req, res);
    };
    try {
      await next();
    } catch (err) {
      if (res.headersSent) res.end();
      else sendJson(res, statusOf(err), errorBody(err));
    }
  };
}
