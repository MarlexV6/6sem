const { expect } = require('chai');

const { By, until } = require('selenium-webdriver');

const buildDriver = require('../utils/driver');

describe('Checkbox and Radio Tests', function () {

    this.timeout(60000);

    let driver;

    before(async () => {

        driver = await buildDriver();
    });

    after(async () => {

        await driver.quit();
    });

    it('Checkbox test', async () => {

        await driver.get(
            'https://demoqa.com/checkbox'
        );

        let toggle = await driver.wait(
            until.elementLocated(
                By.css('button[title="Toggle"]')
            ),
            10000
        );

        await toggle.click();

        let desktopCheckbox = await driver.findElement(
            By.css(
                'ol.rct-tree ol li:first-child span.rct-checkbox'
            )
        );

        await desktopCheckbox.click();

        let result = await driver.findElement(
            By.id('result')
        );

        let text = await result.getText();

        expect(text.toLowerCase()).to.include('desktop');
    });

    it('Radio button test', async () => {

        await driver.get(
            'https://demoqa.com/radio-button'
        );

        let yesRadio = await driver.wait(
            until.elementLocated(
                By.css('label[for="yesRadio"]')
            ),
            10000
        );

        await yesRadio.click();

        let result = await driver.findElement(
            By.css('span.text-success')
        );

        let text = await result.getText();

        expect(text).to.equal('Yes');
    });

    it.skip('Skipped example', async () => {

    });
});