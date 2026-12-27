import type { Check } from './db.ts';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const when = (iso: string) =>
  new Date(iso).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' });
const MX_SHORT = { found: 'найдена', not_found: 'нет', error: 'ошибка', skipped: '—' };

function mxText(c: Check) {
  const domain = esc(c.email.split('@').pop()!);
  if (c.mx.status === 'found') return `MX для ${domain}: ${esc(c.mx.records)}. Почтовый домен существует`;
  if (c.mx.status === 'not_found') return `MX-запись для ${domain} не найдена`;
  if (c.mx.status === 'error') return `Не удалось проверить MX для ${domain}`;
  return 'MX не проверялась: сначала исправьте синтаксис';
}

function result(c: Check) {
  const errors = c.rules.filter((r) => !r.passed).map((r) => r.error).join('; ');
  return `<section class="result-block ${c.isValid ? 'is-valid' : 'is-invalid'}" data-testid="result">
    <h3 class="section-heading">Результат</h3>
    <p class="result-text" data-testid="verdict">Email ${c.isValid ? 'корректен' : 'некорректен'}</p>
    <p class="hint" data-testid="checked-email">${esc(c.email)}</p>
    ${errors ? `<p class="hint" data-testid="error-details">${esc(errors)}</p>` : ''}
    <ul class="check-list">${c.rules.map((r) =>
      `<li class="${r.passed ? 'is-ok' : 'is-fail'}" data-testid="rule-${r.code}">${r.passed ? '✓' : '✗'} ${esc(r.label)}</li>`).join('')}</ul>
    <div class="mx" data-testid="mx">${mxText(c)}</div>
  </section>`;
}

export function page(current: Check | undefined, history: Check[]) {
  const state = current ? (current.isValid ? 'is-valid' : 'is-invalid') : '';
  return `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="stylesheet" href="/styles.css">
  <title>MailVerify — проверка email</title>
</head>
<body>
  <header class="site-header"><div class="header-inner">
    <a href="/" class="brand-link">
      <h1 class="logo">Mail<span class="logo-accent">Verify</span></h1>
      <p class="tagline">Проверка формата email-адреса</p>
    </a>
  </div></header>
  <main class="site-main">
    <h2 class="page-title">Проверка email</h2>
    <p class="page-lead">Сначала синтаксис, затем MX-запись домена. Каждая проверка сохраняется.</p>
    <section class="card"><div class="card-body">
      <form method="post" action="/check">
        <div class="form-row">
          <div class="field">
            <label class="form-label" for="email">Email</label>
            <input type="text" id="email" name="email" class="form-control ${state}" value="${esc(current?.email ?? '')}" autocomplete="off">
          </div>
          <div class="acts"><button type="submit" class="btn">Проверить</button></div>
        </div>
      </form>
      <p class="hint">Буквы, цифры, точка, дефис, подчёркивание. Один @. Точка в домене. Без пробелов.</p>
    </div></section>
    ${current ? result(current) : ''}
    <section class="card"><div class="card-body">
      <h3 class="section-heading">История проверок</h3>
      ${history.length ? `<table data-testid="history">
        <thead><tr><th>Email</th><th>Вердикт</th><th>MX</th><th>Когда</th></tr></thead>
        <tbody>${history.map((c) => `<tr>
          <td><a href="/?check=${c.id}">${esc(c.email || '(пусто)')}</a></td>
          <td><span class="st ${c.isValid ? 'ok' : 'no'}">${c.isValid ? 'Корректен' : 'Некорректен'}</span></td>
          <td>${MX_SHORT[c.mx.status]}</td>
          <td>${when(c.createdAt)}</td>
        </tr>`).join('')}</tbody>
      </table>` : '<p class="hint" data-testid="history-empty">Проверок пока нет. Введите адрес выше.</p>'}
    </div></section>
  </main>
  <footer class="site-footer"><div class="footer-inner">&copy; 2026 MailVerify</div></footer>
</body>
</html>`;
}
