const { expect } = require('chai');

const buildDriver = require('../utils/driver');

const LoginPage = require('../pages/LoginPage');
const ProjectPage = require('../pages/ProjectPage');
const TaskPage = require('../pages/TaskPage');

describe('E2E Tests', function () {

    this.timeout(90000);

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

    it('Create project -> add task -> complete task', async () => {

        const projectPage = new ProjectPage(driver);

        const taskPage = new TaskPage(driver);

        const projectName =
            'E2E Project ' + Date.now();

        const taskName =
            'E2E Task ' + Date.now();

        await projectPage.createProject(projectName);

        await driver.sleep(3000);

        let projectResult =
            await projectPage.isProjectDisplayed(projectName);

        expect(projectResult).to.equal(true);

        await taskPage.addTask(taskName);

        await driver.sleep(3000);

        let taskResult =
            await taskPage.isTaskDisplayed(taskName);

        expect(taskResult).to.equal(true);

        await taskPage.completeTask();

        await driver.sleep(3000);
    });
});