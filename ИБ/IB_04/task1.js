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
// Алфавит для шифров (русский, 33 буквы с Ё)
const fullAlphabet = 'абвгдеёжзийклмнопрстуфхцчшщъыьэюя';
// Алфавит без Ё для шифра Порты (32 буквы)
const portaAlphabet = 'абвгдежзийклмнопрстуфхцчшщъыьэюя';

// ========== 1. ШИФР ЦЕЗАРЯ (с ключевым словом "Мойсинович") ==========
function createCaesarKeyAlphabet(keyword) {
    const keyword_lower = keyword.toLowerCase();
    const uniqueChars = [];
    for (let char of keyword_lower) {
        if (!uniqueChars.includes(char) && fullAlphabet.includes(char)) {
            uniqueChars.push(char);
        }
    }
    const remainingChars = fullAlphabet.split('').filter(char => !uniqueChars.includes(char));
    return uniqueChars.join('') + remainingChars.join('');
}

function caesarCipher(text, encrypt = true) {
    const keyAlphabet = createCaesarKeyAlphabet('Мойсинович');
    const key = 3;
    let result = '';
    const text_lower = text.toLowerCase();

    for (let char of text_lower) {
        const index = keyAlphabet.indexOf(char);
        if (index === -1) {
            result += char;
        } else {
            let newIndex;
            if (encrypt) {
                newIndex = (index + key) % keyAlphabet.length;
            } else {
                newIndex = (index - key + keyAlphabet.length) % keyAlphabet.length;
            }
            result += keyAlphabet[newIndex];
        }
    }
    return result;
}

// ========== 2. ШИФР ТРИСЕМУСА ==========
const trithemiusAlphabet = 'абвгдежзийклмнопрстуфхцчшщъыьэюя'.split('');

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
    const cols = 4;
    for (let i = 0; i < combinedAlphabet.length; i += cols) {
        table.push(combinedAlphabet.slice(i, i + cols));
    }
    return table;
}

function trithemiusEncrypt(keyword, text) {
    let result = '';
    const table = formTable(keyword);
    const text_lower = text.toLowerCase();

    for (const char of text_lower) {
        let encodedChar = char;
        for (let i = 0; i < table.length; i++) {
            const row = table[i];
            const colIndex = row.indexOf(char);
            if (colIndex !== -1) {
                const nextRow = (i + 1) % table.length;
                if (colIndex < table[nextRow].length) {
                    encodedChar = table[nextRow][colIndex];
                } else {
                    encodedChar = table[nextRow][0];
                }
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
    const text_lower = text.toLowerCase();

    for (const char of text_lower) {
        let decodedChar = char;
        for (let i = 0; i < table.length; i++) {
            const row = table[i];
            const colIndex = row.indexOf(char);
            if (colIndex !== -1) {
                const prevRow = (i - 1 + table.length) % table.length;
                if (colIndex < table[prevRow].length) {
                    decodedChar = table[prevRow][colIndex];
                } else {
                    decodedChar = table[prevRow][0];
                }
                break;
            }
        }
        result += decodedChar;
    }
    return result;
}

// ========== 3. ШИФР ПОРТЫ (ПРАВИЛЬНАЯ РЕАЛИЗАЦИЯ) ==========
// Разделяем алфавит на две половины по 16 букв
const leftHalf = 'абвгдежзийклмноп';   // 16 букв (0-15)
const rightHalf = 'рстуфхцчшщъыьэюя'; // 16 букв (16-31)

// Преобразуем любую букву ключа в значение от 0 до 15
function getKeyValue(keyChar) {
    const pos = portaAlphabet.indexOf(keyChar.toLowerCase());
    if (pos === -1) return 0;
    return pos % 16; // Берем остаток от деления на 16 (0-15)
}

function portaEncrypt(text, keyword) {
    const text_lower = text.toLowerCase();
    const keyword_lower = keyword.toLowerCase();
    let result = '';
    let keyIndex = 0;

    for (let char of text_lower) {
        // Проверяем, есть ли символ в алфавите
        if (!portaAlphabet.includes(char)) {
            result += char;
            continue;
        }

        // Получаем значение текущей буквы ключа (0-15)
        const keyValue = getKeyValue(keyword_lower[keyIndex % keyword_lower.length]);
        keyIndex++;

        // Ищем символ в левой или правой половине
        const leftPos = leftHalf.indexOf(char);
        const rightPos = rightHalf.indexOf(char);

        if (leftPos !== -1) {
            // Буква из левой половины -> заменяем на букву из правой
            const newPos = (leftPos + keyValue) % 16;
            result += rightHalf[newPos];
        } else if (rightPos !== -1) {
            // Буква из правой половины -> заменяем на букву из левой
            const newPos = (rightPos - keyValue + 16) % 16;
            result += leftHalf[newPos];
        } else {
            result += char;
        }
    }
    return result;
}

function portaDecrypt(text, keyword) {
    const text_lower = text.toLowerCase();
    const keyword_lower = keyword.toLowerCase();
    let result = '';
    let keyIndex = 0;

    for (let char of text_lower) {
        if (!portaAlphabet.includes(char)) {
            result += char;
            continue;
        }

        const keyValue = getKeyValue(keyword_lower[keyIndex % keyword_lower.length]);
        keyIndex++;

        const leftPos = leftHalf.indexOf(char);
        const rightPos = rightHalf.indexOf(char);

        if (rightPos !== -1) {
            // Если символ из правой половины, идем в левую (обратное преобразование)
            const newPos = (rightPos - keyValue + 16) % 16;
            result += leftHalf[newPos];
        } else if (leftPos !== -1) {
            // Если символ из левой половины, идем в правую
            const newPos = (leftPos + keyValue) % 16;
            result += rightHalf[newPos];
        } else {
            result += char;
        }
    }
    return result;
}

// Функция-обертка для совместимости с API
function portaCipher(text, keyword, encrypt = true) {
    if (encrypt) {
        return portaEncrypt(text, keyword);
    } else {
        return portaDecrypt(text, keyword);
    }
}

// ========== API ЭНДПОИНТЫ ==========

// Шифрование текста
app.post('/encrypt', (req, res) => {
    const { text, cipher } = req.body;
    let result;
    let executionTime = 0;

    const startTime = performance.now();

    try {
        if (cipher === 'caesar') {
            result = caesarCipher(text, true);
        } else if (cipher === 'trithemius') {
            result = trithemiusEncrypt('ключ', text);
        } else if (cipher === 'porta') {
            result = portaCipher(text, 'порты', true);
        } else {
            return res.status(400).json({ error: 'Неизвестный шифр' });
        }
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }

    const endTime = performance.now();
    executionTime = endTime - startTime;

    res.json({ result, executionTime });
});

// Расшифрование текста
app.post('/decrypt', (req, res) => {
    const { text, cipher } = req.body;
    let result;
    let executionTime = 0;

    const startTime = performance.now();

    try {
        if (cipher === 'caesar') {
            result = caesarCipher(text, false);
        } else if (cipher === 'trithemius') {
            result = trithemiusDecrypt('ключ', text);
        } else if (cipher === 'porta') {
            result = portaCipher(text, 'порты', false);
        } else {
            return res.status(400).json({ error: 'Неизвестный шифр' });
        }
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }

    const endTime = performance.now();
    executionTime = endTime - startTime;

    res.json({ result, executionTime });
});

// Шифрование файла
app.post('/encrypt-file', upload.single('file'), (req, res) => {
    const cipher = req.body.cipher;
    const filePath = req.file.path;

    fs.readFile(filePath, 'utf8', (err, data) => {
        if (err) {
            fs.unlinkSync(filePath);
            return res.status(500).json({ error: 'Ошибка при чтении файла' });
        }

        const startTime = performance.now();
        let result;

        try {
            if (cipher === 'caesar') {
                result = caesarCipher(data, true);
            } else if (cipher === 'trithemius') {
                result = trithemiusEncrypt('ключ', data);
            } else if (cipher === 'porta') {
                result = portaCipher(data, 'порты', true);
            } else {
                fs.unlinkSync(filePath);
                return res.status(400).json({ error: 'Неизвестный шифр' });
            }
        } catch (error) {
            fs.unlinkSync(filePath);
            return res.status(500).json({ error: error.message });
        }

        const endTime = performance.now();
        const executionTime = endTime - startTime;

        fs.unlinkSync(filePath);
        res.json({ result, executionTime });
    });
});

// Расшифрование файла
app.post('/decrypt-file', upload.single('file'), (req, res) => {
    const cipher = req.body.cipher;
    const filePath = req.file.path;

    fs.readFile(filePath, 'utf8', (err, data) => {
        if (err) {
            fs.unlinkSync(filePath);
            return res.status(500).json({ error: 'Ошибка при чтении файла' });
        }

        const startTime = performance.now();
        let result;

        try {
            if (cipher === 'caesar') {
                result = caesarCipher(data, false);
            } else if (cipher === 'trithemius') {
                result = trithemiusDecrypt('ключ', data);
            } else if (cipher === 'porta') {
                result = portaCipher(data, 'порты', false);
            } else {
                fs.unlinkSync(filePath);
                return res.status(400).json({ error: 'Неизвестный шифр' });
            }
        } catch (error) {
            fs.unlinkSync(filePath);
            return res.status(500).json({ error: error.message });
        }

        const endTime = performance.now();
        const executionTime = endTime - startTime;

        fs.unlinkSync(filePath);
        res.json({ result, executionTime });
    });
});

// Статистика частот символов
app.post('/frequency', (req, res) => {
    const { text } = req.body;
    const frequencies = {};
    const totalChars = text.length;

    for (let char of text.toLowerCase()) {
        if (fullAlphabet.includes(char)) {
            frequencies[char] = (frequencies[char] || 0) + 1;
        }
    }

    const percentages = {};
    for (let [char, count] of Object.entries(frequencies)) {
        percentages[char] = (count / totalChars * 100).toFixed(2);
    }

    res.json({ frequencies: percentages, totalChars });
});

// Запуск сервера
app.listen(port, () => {
    console.log(`Сервер запущен на http://localhost:${port}`);
    console.log('Доступные шифры: caesar, trithemius, porta');
    console.log('Ключ для шифра Порты: "порты"');
});