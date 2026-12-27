import { readFileSync } from 'node:fs';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { getCheck, listChecks, reset, saveCheck } from './db.ts';
import { lookupMx, type Mx } from './mx.ts';
import { page } from './page.ts';
import { validate } from './validate.ts';

const port = Number(process.env.PORT ?? 3000);
const css = readFileSync(new URL('../public/styles.css', import.meta.url));

async function readBody(req: IncomingMessage) {
  let body = '';
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 10_000) throw new Error('too large');
  }
  return body;
}

async function check(email: string) {
  const result = validate(email);
  const mx: Mx = result.isValid ? await lookupMx(result.domain) : { status: 'skipped', records: '' };
  return saveCheck(email, result, mx);
}

function send(res: ServerResponse, status: number, type: string, body: string | Buffer) {
  res.writeHead(status, { 'Content-Type': `${type}; charset=utf-8` });
  res.end(body);
}
const json = (res: ServerResponse, status: number, data: unknown) =>
  send(res, status, 'application/json', JSON.stringify(data));

createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', 'http://localhost');
    const route = `${req.method} ${url.pathname}`;

    if (route === 'GET /') {
      const history = listChecks();
      const id = url.searchParams.get('check');
      return send(res, 200, 'text/html', page(id ? getCheck(Number(id)) : history[0], history));
    }
    if (route === 'GET /styles.css') return send(res, 200, 'text/css', css);
    if (route === 'POST /check') {
      const email = new URLSearchParams(await readBody(req)).get('email') ?? '';
      const saved = await check(email);
      res.writeHead(303, { Location: `/?check=${saved.id}` });
      return res.end();
    }
    if (route === 'POST /api/check') {
      let email: unknown;
      try { email = JSON.parse(await readBody(req))?.email; } catch { /* ниже вернём 400 */ }
      if (typeof email !== 'string') return json(res, 400, { error: 'Поле email должно быть строкой' });
      return json(res, 201, await check(email));
    }
    if (route === 'GET /api/checks') return json(res, 200, listChecks());
    if (route === 'POST /api/test/reset' && process.env.TEST_MODE === '1') {
      reset();
      return json(res, 200, { ok: true });
    }
    send(res, 404, 'text/plain', 'Не найдено');
  } catch (e) {
    console.error(e);
    send(res, 500, 'text/plain', 'Ошибка сервера');
  }
}).listen(port, '127.0.0.1', () => console.log(`MailVerify: http://localhost:${port}`));
