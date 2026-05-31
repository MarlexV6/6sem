const { expect } = require('chai');

const buildDriver = require('../utils/driver');

const LoginPage = require('../pages/LoginPage');

const {
    saveScreenshot,
    printCookies
} = require('../utils/helpers');

describe('Authorization Tests', function () {

    this.timeout(60000);

    let driver;

    const TEST_EMAIL = 'maa20064@gmail.com';
    const TEST_PASSWORD = 'Todoist!TestPass1';

    before(async () => {

        driver = await buildDriver();
    });

    after(async () => {

        await driver.quit();
    });

    it('Login to Todoist', async () => {

        const loginPage = new LoginPage(driver);

        await loginPage.login(
            TEST_EMAIL,
            TEST_PASSWORD
        );

        await driver.sleep(5000);

        let currentUrl = await driver.getCurrentUrl();

        expect(currentUrl).to.include('/app');

        await printCookies(driver);

        await saveScreenshot(driver, 'authorization');
    });

    it.skip('Skipped test example', async () => {

    });
});