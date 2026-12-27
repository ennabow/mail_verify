export const RULES = [
  { code: 'has_at', label: 'Есть символ @', error: 'Нет символа @' },
  { code: 'single_at', label: 'Только один символ @', error: 'Символов @ больше одного' },
  { code: 'parts', label: 'Есть локальная часть и домен', error: 'Пустая локальная часть или домен' },
  { code: 'domain_dot', label: 'Есть точка в домене', error: 'В домене нет точки' },
  { code: 'no_spaces', label: 'Нет пробелов', error: 'Адрес содержит пробелы' },
  { code: 'allowed_chars', label: 'Только допустимые символы', error: 'Пусто или есть недопустимые символы' },
] as const;

export function validate(email: string) {
  const parts = email.split('@');
  const local = parts[0];
  const domain = parts.length > 1 ? parts[parts.length - 1] : '';
  const passed = {
    has_at: parts.length > 1,
    single_at: parts.length <= 2,
    parts: parts.length > 1 && local !== '' && domain !== '',
    domain_dot: domain.includes('.'),
    no_spaces: !/\s/.test(email),
    // пробелы и @ проверяются отдельными правилами
    allowed_chars: /^[A-Za-z0-9._\-@\s]+$/.test(email),
  };
  return { passed, isValid: Object.values(passed).every(Boolean), domain };
}
