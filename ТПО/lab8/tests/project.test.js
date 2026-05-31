const { expect } = require('chai');

const buildDriver = require('../utils/driver');

const LoginPage = require('../pages/LoginPage');
const ProjectPage = require('../pages/ProjectPage');

describe('Project Tests', function () {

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

    it('Create new project', async () => {

        const projectPage = new ProjectPage(driver);

        const projectName =
            'Test Project ' + Date.now();

        await projectPage.createProject(projectName);

        await driver.sleep(3000);

        let result =
            await projectPage.isProjectDisplayed(projectName);

        expect(result).to.equal(true);
    });
});