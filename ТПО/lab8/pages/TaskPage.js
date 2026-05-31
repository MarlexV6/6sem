const { By, until } = require('selenium-webdriver');

class TaskPage {

    constructor(driver) {
        this.driver = driver;
    }

    async addTask(taskName) {

        let addTaskBtn = await this.driver.wait(
            until.elementLocated(By.css(
                '[data-testid="quick-add-task-button"]'
            )),
            15000
        );

        await addTaskBtn.click();

        let taskInput = await this.driver.wait(
            until.elementLocated(By.css(
                '[role="textbox"][contenteditable="true"]'
            )),
            10000
        );

        await taskInput.sendKeys(taskName);

        let submitBtn = await this.driver.findElement(
            By.css('[data-testid="task-editor-submit-button"]')
        );

        await submitBtn.click();
    }

    async isTaskDisplayed(taskName) {

        let task = await this.driver.wait(
            until.elementLocated(
                By.xpath(`//*[contains(text(),"${taskName}")]`)
            ),
            10000
        );

        return await task.isDisplayed();
    }

    async completeTask() {

        let checkbox = await this.driver.findElement(
            By.css('button[role="checkbox"]')
        );

        await checkbox.click();
    }
}

module.exports = TaskPage;