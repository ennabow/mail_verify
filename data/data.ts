import {EmailCases, RulesList} from "../tests/email_types";
const verdictPass = 'Email корректен';
const verdictFail = 'Email некорректен';

export let rules: RulesList = {
    has_at: {
        code: 'has_at',
        error: 'Нет символа @',
        label: 'Есть символ @',
    },
    single_at: {
        code: 'single_at',
        error: 'Символов @ больше одного',
        label: 'Только один символ @',
    },
    parts: {
        code: 'parts',
        error: 'Пустая локальная часть или домен',
        label: 'Есть локальная часть и домен',
    },
    domain_dot: {
        code: 'domain_dot',
        error: 'В домене нет точки',
        label: 'Есть точка в домене',
    },
    no_spaces: {
        code: 'no_spaces',
        error: 'Адрес содержит пробелы',
        label: 'Нет пробелов',
    },
    allowed_chars: {
        code: 'allowed_chars',
        error: 'Пусто или есть недопустимые символы',
        label: 'Только допустимые символы',
    },
    short_name: {
        code: 'short_name',
        error: 'Локальная часть короткая, минимум 4 символа',
        label: 'Корректное количество символов в локальной части',
    },
};

export const incorrectValues: EmailCases[] = [
    {
        name: 'letter only',
        value: 'a',
        verdict: verdictFail,
        rules: [rules.has_at.error, rules.domain_dot.error, rules.parts.error]
    },
    {name: '@ only', value: '@', verdict: verdictFail, rules: [rules.domain_dot.error, rules.parts.error]},
    {
        name: 'a few @',
        value: 'ada@com@',
        verdict: verdictFail,
        rules: [rules.single_at.error, rules.domain_dot.error, rules.parts.error]
    },
    {
        name: 'without domain',
        value: 'ada@rtcom',
        verdict: verdictFail,
        rules: [rules.domain_dot.error]
    },
    {
        name: 'without dot character',
        value: 'ad.a@ercom',
        verdict: verdictFail,
        rules: [rules.domain_dot.error]
    },
    {
        name: 'empty input',
        value: '',
        verdict: verdictFail,
        rules: [rules.has_at.error, rules.domain_dot.error, rules.parts.error, rules.allowed_chars.error]
    },
    {name: 'short email value', value: 'a@a.ru', verdict: verdictFail, rules: [rules.short_name. error]},
    {
        name: 'includes invalid symbols',
        value: 'a#!*%^";@a.ru',
        verdict: verdictFail,
        rules: [rules.allowed_chars.error]
    },
    {name: 'includes spaces symbols', value: 'john ultima@a.ru', verdict: verdictFail, rules: [rules.no_spaces.error]},
]

export const correctValues: EmailCases[] = [
    {
        name: 'gmail.com',
        value: 'ennabow@gmail.com',
        verdict: verdictPass,
        rules: [rules.has_at.label, rules.single_at.label, rules.no_spaces.label, rules.domain_dot.label, rules.parts.label, rules.allowed_chars.label]
    },
    {
        name: 'yahoo.com',
        value: 'ennabow@yahoo.com',
        verdict: verdictPass,
        rules: [rules.has_at.label, rules.single_at.label, rules.no_spaces.label, rules.domain_dot.label, rules.parts.label, rules.allowed_chars.label]
    },
    {
        name: 'yandex.ru',
        value: 'ennabow@yandex.ru',
        verdict: verdictPass,
        rules: [rules.has_at.label, rules.single_at.label, rules.no_spaces.label, rules.domain_dot.label, rules.parts.label, rules.allowed_chars.label]
    },
    {
        name: 'mail.ru',
        value: 'ennabow@mail.ru',
        verdict: verdictPass,
        rules: [rules.has_at.label, rules.single_at.label, rules.no_spaces.label, rules.domain_dot.label, rules.parts.label, rules.allowed_chars.label]
    },
    {
        name: 'email has number',
        value: 'ennabow1@mail.ru',
        verdict: verdictPass,
        rules: [rules.has_at.label, rules.single_at.label, rules.no_spaces.label, rules.domain_dot.label, rules.parts.label, rules.allowed_chars.label]
    },
    {
        name: 'email has _, -,',
        value: 'enna-b_ow@mail.ru',
        verdict: verdictPass,
        rules: [rules.has_at.label, rules.single_at.label, rules.no_spaces.label, rules.domain_dot.label, rules.parts.label, rules.allowed_chars.label]
    },
]