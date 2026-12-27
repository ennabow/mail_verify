import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { RULES, validate } from './validate.ts';
import type { Mx } from './mx.ts';

const file = process.env.DB_FILE ?? 'data/mailverify.db';
mkdirSync(dirname(file), { recursive: true });
const db = new DatabaseSync(file);

db.exec(`
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS rules (
    code TEXT PRIMARY KEY, position INTEGER NOT NULL, label TEXT NOT NULL, error TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS checks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL,
    is_valid INTEGER NOT NULL,
    mx_status TEXT NOT NULL,
    mx_records TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS check_results (
    check_id INTEGER NOT NULL REFERENCES checks(id) ON DELETE CASCADE,
    rule_code TEXT NOT NULL REFERENCES rules(code),
    passed INTEGER NOT NULL,
    PRIMARY KEY (check_id, rule_code)
  );
`);

const addRule = db.prepare(`INSERT INTO rules VALUES (?, ?, ?, ?)
  ON CONFLICT(code) DO UPDATE SET position = excluded.position, label = excluded.label, error = excluded.error`);
RULES.forEach((r, i) => addRule.run(r.code, i, r.label, r.error));

export type Check = {
  id: number; email: string; isValid: boolean; mx: Mx; createdAt: string;
  rules: { code: string; label: string; error: string; passed: boolean }[];
};

function toCheck(row: any): Check {
  const rules = db.prepare(
    `SELECT r.code, r.label, r.error, c.passed FROM check_results c
     JOIN rules r ON r.code = c.rule_code WHERE c.check_id = ? ORDER BY r.position`,
  ).all(row.id) as any[];
  return {
    id: Number(row.id), email: row.email, isValid: !!row.is_valid,
    mx: { status: row.mx_status, records: row.mx_records }, createdAt: row.created_at,
    rules: rules.map((r) => ({ code: r.code, label: r.label, error: r.error, passed: !!r.passed })),
  };
}

export function saveCheck(email: string, result: ReturnType<typeof validate>, mx: Mx): Check {
  const { lastInsertRowid: id } = db.prepare(
    'INSERT INTO checks (email, is_valid, mx_status, mx_records, created_at) VALUES (?, ?, ?, ?, ?)',
  ).run(email, Number(result.isValid), mx.status, mx.records, new Date().toISOString());
  const add = db.prepare('INSERT INTO check_results VALUES (?, ?, ?)');
  for (const [code, ok] of Object.entries(result.passed)) add.run(id, code, Number(ok));
  return getCheck(Number(id))!;
}

export function getCheck(id: number): Check | undefined {
  if (!Number.isSafeInteger(id)) return undefined;
  const row = db.prepare('SELECT * FROM checks WHERE id = ?').get(id);
  return row ? toCheck(row) : undefined;
}

export function listChecks(limit = 20): Check[] {
  return db.prepare('SELECT * FROM checks ORDER BY id DESC LIMIT ?').all(limit).map(toCheck);
}

export function reset() {
  db.exec("DELETE FROM checks; DELETE FROM sqlite_sequence WHERE name = 'checks';");
}
