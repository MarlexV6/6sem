const { By, until } = require('selenium-webdriver');

const LOGIN_URL = 'https://todoist.com/auth/login';

class LoginPage {

    constructor(driver) {
        this.driver = driver;
    }

    async open() {
        await this.driver.get(LOGIN_URL);
    }

    async enterEmail(email) {

        let field = await this.driver.wait(
            until.elementLocated(By.css('input[type="email"]')),
            10000
        );

        await field.clear();
        await field.sendKeys(email);
    }

    async clickContinue() {

        let button = await this.driver.findElement(
            By.css('button[type="submit"]')
        );

        await button.click();
    }

    async enterPassword(password) {

        let field = await this.driver.wait(
            until.elementLocated(By.css('input[type="password"]')),
            10000
        );

        await field.clear();
        await field.sendKeys(password);
    }

    async clickLogin() {

        let button = await this.driver.findElement(
            By.css('button[type="submit"]')
        );

        await button.click();
    }

    async login(email, password) {

        await this.open();

        await this.enterEmail(email);

        await this.clickContinue();

        await this.enterPassword(password);

        await this.clickLogin();
    }
}

module.exports = LoginPage;