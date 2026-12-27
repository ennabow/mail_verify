import {test, expect} from '@playwright/test';

const verdictPass = 'Email корректен';
const verdictFail = 'Email некорректен';

type EmailCases = {
    name: string,
    value: string,
    verdict: string
}

const values: EmailCases[] = [
    {name: 'letter only', value: 'a', verdict: verdictFail},
    {name: '@ only', value: '@', verdict: verdictFail},
    {name: 'a few @', value: 'ada@com@', verdict: verdictFail},
    {name: 'without domain', value: 'ada@rtcom', verdict: verdictFail},
    {name: 'without dot character', value: 'ad.a@ercom', verdict: verdictFail},
    {name: 'empty input', value: '', verdict: verdictFail},
    {name: 'short email value', value: 'a@a.ru', verdict: verdictFail},
    {name: 'includes invalid symbols', value: 'a#!*%^";@a.ru', verdict: verdictFail},
    {name: 'includes spaces symbols', value: 'john ultima@a.ru', verdict: verdictFail},
    {name: 'gmail.com', value: 'ennabow@gmail.com', verdict: verdictPass},
    {name: 'yahoo.com', value: 'ennabow@yahoo.com', verdict: verdictPass},
    {name: 'yandex.ru', value: 'ennabow@yandex.ru', verdict: verdictPass},
    {name: 'mail.ru', value: 'ennabow@mail.ru', verdict: verdictPass},
    {name: 'email has number', value: 'ennabow1@mail.ru', verdict: verdictPass},
    {name: 'email has *, _, -,', value: 'enna-b_o*w@mail.ru', verdict: verdictPass},
]

test.beforeEach(async ({request, page}) => {
    const response = await request.post('/api/test/reset'); // чистая база перед каждым тестом
    await page.goto('/');

    expect(response.ok()).toBeTruthy();
});

for (const check of values) {
    test(`${check.name} ${check.verdict}`, async ({page}) => {
        await page.getByLabel('Email').fill(check.value);
        await page.getByRole('button', {name: 'Проверить'}).click();
        await expect(page.getByTestId('verdict')).toHaveText(check.verdict);
    });
}


test('clean input after submit', async ({page}) => {
    const emailInput = page.getByLabel('Email')
    await emailInput.fill('test');
    await page.getByRole('button', {name: 'Проверить'}).click();

    await expect(emailInput).toHaveValue('');
})

