const { By, until } = require('selenium-webdriver');

class ProjectPage {

    constructor(driver) {
        this.driver = driver;
    }

    async createProject(projectName) {

        let addProjectBtn = await this.driver.wait(
            until.elementLocated(By.css(
                '[data-testid="add-project-button"]'
            )),
            15000
        );

        await addProjectBtn.click();

        let input = await this.driver.wait(
            until.elementLocated(By.css(
                '#edit_project_modal_field_name'
            )),
            10000
        );

        await input.sendKeys(projectName);

        let submitBtn = await this.driver.findElement(
            By.css('button[type="submit"]')
        );

        await submitBtn.click();
    }

    async isProjectDisplayed(projectName) {

        let project = await this.driver.wait(
            until.elementLocated(
                By.xpath(`//*[contains(text(),"${projectName}")]`)
            ),
            10000
        );

        return await project.isDisplayed();
    }
}

module.exports = ProjectPage;