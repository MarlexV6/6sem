const fs = require('fs');

async function saveScreenshot(driver, fileName) {

    let image = await driver.takeScreenshot();

    fs.writeFileSync(
        `./screenshots/${fileName}.png`,
        image,
        'base64'
    );
}

async function printCookies(driver) {

    let cookies = await driver.manage().getCookies();

    console.log('\nCOOKIES:\n');

    cookies.forEach(cookie => {
        console.log(cookie);
    });
}

module.exports = {
    saveScreenshot,
    printCookies
};