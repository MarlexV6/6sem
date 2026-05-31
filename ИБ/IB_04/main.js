const express = require('express');
const bodyParser = require('body-parser');
const multer = require('multer');
const fs = require('fs');

const app = express();
const port = 3000;

const upload = multer({ dest: 'uploads/' });

app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    next();
});

app.use(bodyParser.json());
app.use(express.static('public'));

// ========== АЛФАВИТЫ ==========
const caesarAlphabet = 'абвгдеёжзийклмнопрстуфхцчшщъыьэюя';
const trithemiusAlphabet = 'абвгдежзийклмнопрстуфхцчшщъыьэюя'.split('');
const portaAlphabet = 'абвгдежзийклмнопрстуфхцчшщъыьэюя';

// ========== ШИФР ЦЕЗАРЯ ==========
function createCaesarKeyAlphabet(keyword) {
    const uniqueChars = [...new Set(keyword.toLowerCase())];
    const remainingChars = caesarAlphabet.split('').filter(char => !uniqueChars.includes(char));
    return uniqueChars.join('') + remainingChars.join('');
}

function caesarCipher(text, encrypt = true) {
    const keyAlphabet = createCaesarKeyAlphabet('Мойсинович');
    const key = 3;
    let result = '';

    for (let char of text.toLowerCase()) {
        const index = keyAlphabet.indexOf(char);
        if (index === -1) {
            result += char;
        } else {
            const newIndex = encrypt ? (index + key) % keyAlphabet.length : (index - key + keyAlphabet.length) % keyAlphabet.length;
            result += keyAlphabet[newIndex];
        }
    }

    return result;
}

// ========== ШИФР ТРИСЕМУСА ==========
function removeDuplicates(keyword) {
    const keywordList = [];
    const remainingAlphabet = [...trithemiusAlphabet];

    for (const char of keyword) {
        if (!keywordList.includes(char)) {
            keywordList.push(char);
        }
        const index = remainingAlphabet.indexOf(char);
        if (index !== -1) {
            remainingAlphabet.splice(index, 1);
        }
    }
    return [...keywordList, ...remainingAlphabet];
}

function formTable(keyword) {
    const combinedAlphabet = removeDuplicates(keyword);
    const table = [];
    while (combinedAlphabet.length) {
        table.push(combinedAlphabet.splice(0, 4));
    }
    return table;
}

function trithemiusEncrypt(keyword, text) {
    let result = '';
    const table = formTable(keyword);

    for (const char of text) {
        let encodedChar = char;
        for (let i = 0; i < table.length; i++) {
            const row = table[i];
            const colIndex = row.indexOf(char);
            if (colIndex !== -1) {
                encodedChar = table[(i + 1) % table.length][colIndex];
                break;
            }
        }
        result += encodedChar;
    }
    return result;
}

function trithemiusDecrypt(keyword, text) {
    let result = '';
    const table = formTable(keyword);

    for (const char of text) {
        let decodedChar = char;
        for (let i = 0; i < table.length; i++) {
            const row = table[i];
            const colIndex = row.indexOf(char);
            if (colIndex !== -1) {
                decodedChar = table[(i - 1 + table.length) % table.length][colIndex];
                break;
            }
        }
        result += decodedChar;
    }
    return result;
}

// ========== ШИФР ПОРТЫ (ПРАВИЛЬНЫЙ - ВЫВОД В ВИДЕ ТРЁХЗНАЧНЫХ ЧИСЕЛ) ==========
// Согласно описанию в лабораторной работе: шифрование выполняется парами букв,
// результат - трёхзначные числа (001-999)
function portaEncrypt(text, keyword = null) {
    // Очищаем текст: только буквы алфавита, приводим к нижнему регистру
    let cleanText = text.toLowerCase().split('').filter(c => portaAlphabet.includes(c)).join('');
    
    // Если нечетное количество букв, добавляем 'а' (как в описании)
    if (cleanText.length % 2 !== 0) {
        cleanText += 'а';
    }
    
    let resultNumbers = [];
    
    // Разбиваем на пары и шифруем каждую пару
    for (let i = 0; i < cleanText.length; i += 2) {
        const firstChar = cleanText[i];
        const secondChar = cleanText[i + 1];
        
        // Находим индексы (номер строки и столбца)
        const rowIndex = portaAlphabet.indexOf(firstChar);     // 0-31
        const colIndex = portaAlphabet.indexOf(secondChar);    // 0-31
        
        // Вычисляем число по формуле: (номер строки * мощность алфавита + номер столбца + 1)
        // +1 чтобы числа шли с 001, а не с 000
        const number = rowIndex * portaAlphabet.length + colIndex + 1;
        
        // Форматируем как трёхзначное число с ведущими нулями
        resultNumbers.push(number.toString().padStart(3, '0'));
    }
    
    return resultNumbers.join(' ');
}

function portaDecrypt(cipherText, keyword = null) {
    // Разбиваем зашифрованный текст на трёхзначные числа
    const numbers = cipherText.trim().split(/\s+/);
    let result = '';
    
    for (const numStr of numbers) {
        const num = parseInt(numStr, 10);
        if (isNaN(num)) continue;
        
        // Обратная операция: вычитаем 1, затем делим на мощность алфавита
        const value = num - 1;
        const rowIndex = Math.floor(value / portaAlphabet.length);
        const colIndex = value % portaAlphabet.length;
        
        // Проверяем валидность индексов
        if (rowIndex >= 0 && rowIndex < portaAlphabet.length && 
            colIndex >= 0 && colIndex < portaAlphabet.length) {
            result += portaAlphabet[rowIndex];
            result += portaAlphabet[colIndex];
        }
    }
    
    return result;
}

function portaCipher(text, keyword, encrypt = true) {
    if (encrypt) {
        return portaEncrypt(text, keyword);
    } else {
        return portaDecrypt(text, keyword);
    }
}

// ========== API ==========
app.post('/encrypt', (req, res) => {
    const { text, cipher } = req.body;
    let result;

    const startTime = performance.now();

    if (cipher === 'caesar') {
        result = caesarCipher(text);
    } else if (cipher === 'trithemius') {
        result = trithemiusEncrypt('мойсинович', text);
    } else if (cipher === 'porta') {
        result = portaCipher(text, 'порты', true);
    } else {
        result = 'Неизвестный шифр';
    }

    const endTime = performance.now();
    const executionTime = endTime - startTime;

    res.json({ result, executionTime });
});

app.post('/decrypt', (req, res) => {
    const { text, cipher } = req.body;
    let result;

    const startTime = performance.now();

    if (cipher === 'caesar') {
        result = caesarCipher(text, false);
    } else if (cipher === 'trithemius') {
        result = trithemiusDecrypt('мойсинович', text);
    } else if (cipher === 'porta') {
        result = portaCipher(text, 'порты', false);
    } else {
        result = 'Неизвестный шифр';
    }

    const endTime = performance.now();
    const executionTime = endTime - startTime;

    res.json({ result, executionTime });
});

app.post('/encrypt-file', upload.single('file'), (req, res) => {
    const cipher = req.body.cipher;
    const filePath = req.file.path;

    const startTime = performance.now();

    fs.readFile(filePath, 'utf8', (err, data) => {
        if (err) {
            return res.status(500).json({ error: 'Ошибка при чтении файла' });
        }

        let result;
        if (cipher === 'caesar') {
            result = caesarCipher(data);
        } else if (cipher === 'trithemius') {
            result = trithemiusEncrypt('мойсинович', data);
        } else if (cipher === 'porta') {
            result = portaCipher(data, 'порты', true);
        } else {
            result = 'Неизвестный шифр';
        }

        const endTime = performance.now();
        const executionTime = endTime - startTime;

        fs.unlinkSync(filePath);
        res.json({ result, executionTime });
    });
});

app.post('/decrypt-file', upload.single('file'), (req, res) => {
    const cipher = req.body.cipher;
    const filePath = req.file.path;

    const startTime = performance.now();

    fs.readFile(filePath, 'utf8', (err, data) => {
        if (err) {
            return res.status(500).json({ error: 'Ошибка при чтении файла' });
        }

        let result;
        if (cipher === 'caesar') {
            result = caesarCipher(data, false);
        } else if (cipher === 'trithemius') {
            result = trithemiusDecrypt('мойсинович', data);
        } else if (cipher === 'porta') {
            result = portaCipher(data, 'порты', false);
        } else {
            result = 'Неизвестный шифр';
        }

        const endTime = performance.now();
        const executionTime = endTime - startTime;

        fs.unlinkSync(filePath);
        res.json({ result, executionTime });
    });
});

app.listen(port, () => {
    console.log(`Сервер запущен на http://localhost:${port}`);
});