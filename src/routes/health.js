import { sendJson } from '../http.js';

export default function health(router) {
  router.add('GET', '/health', (req, res) => sendJson(res, 200, { status: 'ok' }));
}
