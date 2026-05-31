const crypto = require('crypto');

function modPow(base, exponent, modulus) {
    if (modulus === 1n) return 0n;

    let result = 1n;
    base = base % modulus;

    while (exponent > 0n) {
        if (exponent % 2n === 1n) {
            result = (result * base) % modulus;
        }

        exponent = exponent >> 1n;
        base = (base * base) % modulus;
    }

    return result;
}

// Генерация 512-битного числа
function random512BitBigInt() {
    return BigInt('0x' + crypto.randomBytes(64).toString('hex'));
}

function generatePseudoPrime() {
    let num = random512BitBigInt();

    if (num % 2n === 0n) {
        num += 1n;
    }

    return num;
}

const p = generatePseudoPrime();
const q = generatePseudoPrime();

const n = p * q;
const e = 65537n;

let x = random512BitBigInt() % n;

console.log("RSA PRNG");
console.log("Generating pseudo-random bits...\n");

// Запуск таймера
const startTime = process.hrtime.bigint();

let bits = "";

for (let i = 0; i < 32; i++) {
    x = modPow(x, e, n);

    // младший бит
    const bit = x & 1n;

    bits += bit.toString();

    console.log(`Step ${i + 1}: bit = ${bit}`);
}

// Остановка таймера
const endTime = process.hrtime.bigint();
const elapsedTime = Number(endTime - startTime) / 1_000_000; // перевод в миллисекунды

console.log("\nGenerated sequence:");
console.log(bits);
console.log(`\nExecution time: ${elapsedTime.toFixed(3)} ms`);