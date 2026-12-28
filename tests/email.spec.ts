import {test, expect} from '@playwright/test';
import {correctValues, incorrectValues} from "../data/data";

test.beforeEach(async ({request, page}) => {
    const response = await request.post('/api/test/reset'); // чистая база перед каждым тестом
    await page.goto('/');
    expect(response.ok()).toBeTruthy();
});

const fillInput = async (page, value: string) => {
    await page.getByLabel('Email').fill(value);
    await page.getByRole('button', {name: 'Проверить'}).click();
}

for (const check of incorrectValues) {
    test.skip(`${check.name} ${check.verdict}`, async ({page}) => {
        await fillInput(page, check.value)
        await expect(page.getByTestId('verdict')).toHaveText(check.verdict);
    });
}

for (const check of correctValues) {
    test.skip(`${check.name} ${check.verdict}`, async ({page}) => {
        await fillInput(page, check.value)
        await expect(page.getByTestId('verdict')).toHaveText(check.verdict);
    });
}

for (const check of incorrectValues) {
    test.skip(`${check.name} message`, async ({page}) => {
        await fillInput(page, check.value)
        for (const rule of check.rules) {
            await expect(page.getByTestId('error-details')).toContainText(rule);
        }
    });
}

test.skip('clean input after submit', async ({page}) => {
    const emailInput = page.getByLabel('Email')
    await fillInput(page, 'test')
    await expect(emailInput).toHaveValue('');
})

test('mx doesnt work with errors', async ({ page }) => {
    await fillInput(page, '')
    const mxBox = page.getByTestId('mx');
    await expect(mxBox).toHaveText('MX не проверялась: сначала исправьте синтаксис');
})

test('mx doesnt work without errors', async ({ page }) => {
    await fillInput(page, 'test@gmail.com')
    const mxBox = page.getByTestId('mx');
    await expect(mxBox).toContainText('Почтовый домен существует');
})


