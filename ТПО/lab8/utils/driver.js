const { Builder } = require('selenium-webdriver');

const chrome = require('selenium-webdriver/chrome');
const firefox = require('selenium-webdriver/firefox');

async function buildDriver(browser = process.env.BROWSER || 'firefox') {

    if (browser === 'chrome') {

        let options = new chrome.Options();

        options.addArguments('--start-maximized');

        return await new Builder()
            .forBrowser('chrome')
            .setChromeOptions(options)
            .build();
    }

    let options = new firefox.Options();

    options.addArguments('--width=1400');
    options.addArguments('--height=1000');

    return await new Builder()
        .forBrowser('firefox')
        .setFirefoxOptions(options)
        .build();
}

module.exports = buildDriver;