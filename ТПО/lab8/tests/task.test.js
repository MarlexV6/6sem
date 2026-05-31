const { expect } = require('chai');

const buildDriver = require('../utils/driver');

const LoginPage = require('../pages/LoginPage');
const TaskPage = require('../pages/TaskPage');

describe('Task Tests', function () {

    this.timeout(60000);

    let driver;

    const TEST_EMAIL = 'maa20064@gmail.com';
    const TEST_PASSWORD = 'Todoist!TestPass1';

    before(async () => {

        driver = await buildDriver();

        const loginPage = new LoginPage(driver);

        await loginPage.login(
            TEST_EMAIL,
            TEST_PASSWORD
        );

        await driver.sleep(5000);
    });

    after(async () => {

        await driver.quit();
    });

    it('Add new task', async () => {

        const taskPage = new TaskPage(driver);

        const taskName =
            'Test Task ' + Date.now();

        await taskPage.addTask(taskName);

        await driver.sleep(3000);

        let result =
            await taskPage.isTaskDisplayed(taskName);

        expect(result).to.equal(true);
    });
});