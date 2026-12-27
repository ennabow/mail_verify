import { Resolver } from 'node:dns/promises';

export type Mx = { status: 'found' | 'not_found' | 'error' | 'skipped'; records: string };

export async function lookupMx(domain: string): Promise<Mx> {
  // MX_MODE=mock: ответы без сети, чтобы автотесты были стабильными
  if (process.env.MX_MODE === 'mock') {
    if (domain === 'dns-error.test') return { status: 'error', records: '' };
    if (domain.startsWith('no-mx.')) return { status: 'not_found', records: '' };
    return { status: 'found', records: `10 mail.${domain}` };
  }
  try {
    const resolver = new Resolver({ timeout: 3000, tries: 2 });
    const list = (await resolver.resolveMx(domain)).filter((r) => r.exchange && r.exchange !== '.');
    if (!list.length) return { status: 'not_found', records: '' };
    list.sort((a, b) => a.priority - b.priority);
    return { status: 'found', records: list.map((r) => `${r.priority} ${r.exchange}`).join(', ') };
  } catch (e) {
    const code = (e as NodeJS.ErrnoException).code;
    return { status: code === 'ENOTFOUND' || code === 'ENODATA' ? 'not_found' : 'error', records: '' };
  }
}
