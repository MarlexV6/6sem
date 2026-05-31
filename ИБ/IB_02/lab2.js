const fs = require('fs');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(q) {
  return new Promise(resolve => rl.question(q, resolve));
}

function shannonEntropy(freq) {
  const total = Object.values(freq).reduce((a, b) => a + b, 0);
  let h = 0;
  for (const count of Object.values(freq)) {
    const p = count / total;
    if (p > 0) h -= p * Math.log2(p);
  }
  return h;
}

function textHistogram(freq, title) {
  const sorted = Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30);

  console.log(`\n=== ${title} ===`);
  const max = Math.max(...sorted.map(([, c]) => c));
  for (const [sym, count] of sorted) {
    const bar = '█'.repeat(Math.round((count / max) * 30));
    console.log(`  ${sym.padEnd(4)} | ${bar} ${count}`);
  }
  return sorted;
}

function saveCSV(freq, filename) {
  let csv = 'Символ,Частота\n';
  for (const [sym, count] of Object.entries(freq)) {
    csv += `"${sym}",${count}\n`;
  }
  fs.writeFileSync(filename, csv, 'utf8');
  console.log(`CSV для Excel сохранён: ${filename}`);
}

function binaryEntropy(filename) {
  const buffer = fs.readFileSync(filename);
  let count0 = 0;
  for (const byte of buffer) {
    for (let i = 0; i < 8; i++) {
      if ((byte & (1 << i)) === 0) count0++;
    }
  }
  const totalBits = buffer.length * 8;
  const count1 = totalBits - count0;
  const freq = { '0': count0, '1': count1 };
  const entropy = shannonEntropy(freq);
  return { entropy, totalBits, freq };
}

function countCyrillicLetters(str) {
  const matches = str.match(/[а-яёА-ЯЁ]/g);
  return matches ? matches.length : 0;
}

function countLatinLetters(str) {
  const matches = str.match(/[a-zA-Z]/g);
  return matches ? matches.length : 0;
}

(async () => {
  console.log('=== Лабораторная работа № 2 (JavaScript) ===\n');

  // Создаём тестовые файлы
  if (!fs.existsSync('latin_sample.txt')) {
    fs.writeFileSync('latin_sample.txt', 
      'The quick brown fox jumps over the lazy dog. Information theory is fascinating.', 'utf8');
  }
  if (!fs.existsSync('cyr_sample.txt')) {
    fs.writeFileSync('cyr_sample.txt', 
      'Теория информации — важная часть защиты данных. Энтропия показывает среднее количество информации в символе.', 'utf8');
  }

  // ===== ЗАДАНИЕ 1 (а): Энтропия обычных алфавитов =====
  const latinFile = await question('Путь к файлу на латинице (или Enter): ') || 'latin_sample.txt';
  const cyrFile   = await question('Путь к файлу на кириллице (или Enter): ') || 'cyr_sample.txt';

  const textLatin = fs.readFileSync(latinFile, 'utf8').toLowerCase();
  const freqLatin = {};
  for (const char of textLatin) {
    if (/[a-z\s]/.test(char)) freqLatin[char] = (freqLatin[char] || 0) + 1;
  }
  const hLatin = shannonEntropy(freqLatin);
  console.log(`\nЭнтропия латиницы (обычная): ${hLatin.toFixed(4)} бит/символ`);
  textHistogram(freqLatin, 'Частоты символов (латиница)');
  saveCSV(freqLatin, 'hist_latin.csv');

  const textCyr = fs.readFileSync(cyrFile, 'utf8').toLowerCase();
  const freqCyr = {};
  for (const char of textCyr) {
    if (/[а-яё\s]/.test(char)) freqCyr[char] = (freqCyr[char] || 0) + 1;
  }
  const hCyr = shannonEntropy(freqCyr);
  console.log(`\nЭнтропия кириллицы (обычная): ${hCyr.toFixed(4)} бит/символ`);
  textHistogram(freqCyr, 'Частоты символов (кириллица)');
  saveCSV(freqCyr, 'hist_cyr.csv');

  // ===== ЗАДАНИЕ 2 (б): Бинарная энтропия для двух файлов =====
  console.log('\n=== Бинарная энтропия (задание 2) ===');
  const { entropy: hBinLatin } = binaryEntropy(latinFile);
  const { entropy: hBinCyr } = binaryEntropy(cyrFile);
  
  console.log(`Бинарная энтропия (из файла латиницы): ${hBinLatin.toFixed(4)} бит/бит`);
  console.log(`Бинарная энтропия (из файла кириллицы): ${hBinCyr.toFixed(4)} бит/бит`);

  // ===== ЗАДАНИЕ 3: Количество информации в ФИО =====
  console.log('\n=== Количество информации в сообщении (ФИО) ===');
  
  let fioLatin = await question('\nВведите ФИО на латинице: ') || 'Ivanov Ivan Ivanovich';
  let fioCyrillic = await question('Введите ФИО на кириллице: ') || 'Иванов Иван Иванович';
  
  // ------------------------------------------------------------------
  // ФИО НА ЛАТИНИЦЕ
  // ------------------------------------------------------------------
  const latinLettersCount = countLatinLetters(fioLatin);
  // (а) на основе обычного алфавита (латиница)
  const iOrdinaryLatin = hLatin * latinLettersCount;
  
  const bytesLatin = Buffer.from(fioLatin, 'utf8');
  const bitsLatin = bytesLatin.length * 8;
  // (б) на основе бинарной энтропии (из файла латиницы)
  const iBinaryLatin = hBinLatin * bitsLatin;
  
  // ------------------------------------------------------------------
  // ФИО НА КИРИЛЛИЦЕ
  // ------------------------------------------------------------------
  const cyrillicLettersCount = countCyrillicLetters(fioCyrillic);
  // (а) на основе обычного алфавита (кириллица)
  const iOrdinaryCyr = hCyr * cyrillicLettersCount;
  
  const bytesCyr = Buffer.from(fioCyrillic, 'utf8');
  const bitsCyr = bytesCyr.length * 8;
  // (б) на основе бинарной энтропии (из файла кириллицы)
  const iBinaryCyr = hBinCyr * bitsCyr;
  
  // ===== ВЫВОД РЕЗУЛЬТАТОВ =====
  console.log('\n' + '='.repeat(70));
  console.log('РЕЗУЛЬТАТЫ РАСЧЁТА КОЛИЧЕСТВА ИНФОРМАЦИИ');
  console.log('='.repeat(70));
  
  console.log('\n┌────────────────────────────────────────────────────────────────────┐');
  console.log('│ 1. СООБЩЕНИЕ НА ЛАТИНИЦЕ                                           │');
  console.log('├────────────────────────────────────────────────────────────────────┤');
  console.log(`│ Текст: "${fioLatin}"`);
  console.log(`│ Количество букв: ${latinLettersCount}`);
  console.log(`│                                                                    │`);
  console.log(`│ (а) НА ОСНОВЕ ОБЫЧНОГО АЛФАВИТА (латиница):                        │`);
  console.log(`│     Энтропия латиницы H = ${hLatin.toFixed(4)} бит/символ              │`);
  console.log(`│     I = H × N = ${hLatin.toFixed(4)} × ${latinLettersCount} = ${iOrdinaryLatin.toFixed(2)} бит     │`);
  console.log(`│                                                                    │`);
  console.log(`│ (б) В КОДАХ ASCII (бинарный подход):                               │`);
  console.log(`│     Длина сообщения: ${bytesLatin.length} байт = ${bitsLatin} бит        │`);
  console.log(`│     Бинарная энтропия H_бинар = ${hBinLatin.toFixed(4)} бит/бит (из файла латиницы)   │`);
  console.log(`│     I = H_бинар × N_бит = ${hBinLatin.toFixed(4)} × ${bitsLatin} = ${iBinaryLatin.toFixed(2)} бит   │`);
  console.log('└────────────────────────────────────────────────────────────────────┘');
  
  console.log('\n┌────────────────────────────────────────────────────────────────────┐');
  console.log('│ 2. СООБЩЕНИЕ НА КИРИЛЛИЦЕ                                          │');
  console.log('├────────────────────────────────────────────────────────────────────┤');
  console.log(`│ Текст: "${fioCyrillic}"`);
  console.log(`│ Количество букв: ${cyrillicLettersCount}`);
  console.log(`│                                                                    │`);
  console.log(`│ (а) НА ОСНОВЕ ОБЫЧНОГО АЛФАВИТА (кириллица):                      │`);
  console.log(`│     Энтропия кириллицы H = ${hCyr.toFixed(4)} бит/символ               │`);
  console.log(`│     I = H × N = ${hCyr.toFixed(4)} × ${cyrillicLettersCount} = ${iOrdinaryCyr.toFixed(2)} бит    │`);
  console.log(`│                                                                    │`);
  console.log(`│ (б) В КОДАХ ASCII (бинарный подход):                               │`);
  console.log(`│     Длина сообщения: ${bytesCyr.length} байт = ${bitsCyr} бит         │`);
  console.log(`│     Бинарная энтропия H_бинар = ${hBinCyr.toFixed(4)} бит/бит (из файла кириллицы)  │`);
  console.log(`│     I = H_бинар × N_бит = ${hBinCyr.toFixed(4)} × ${bitsCyr} = ${iBinaryCyr.toFixed(2)} бит    │`);
  console.log('└────────────────────────────────────────────────────────────────────┘');

  // ===== ОБЪЯСНЕНИЕ =====
  console.log('\n' + '='.repeat(70));
  console.log('ОБЪЯСНЕНИЕ ПОЛУЧЕННЫХ РЕЗУЛЬТАТОВ');
  console.log('='.repeat(70));
  console.log(`
1. Для сообщения на ЛАТИНИЦЕ:
   - I(обычный алфавит) = ${iOrdinaryLatin.toFixed(2)} бит — это количество информации,
     которое несут только буквы сообщения с учётом их вероятностей
     в английском языке (энтропия Шеннона).
   - I(ASCII) = ${iBinaryLatin.toFixed(2)} бит — это количество информации,
     которое содержится в битовом представлении всего сообщения
     (включая пробелы, регистр и т.д.).

2. Для сообщения на КИРИЛЛИЦЕ:
   - I(обычный алфавит) = ${iOrdinaryCyr.toFixed(2)} бит — аналогично для русского языка.
   - I(ASCII) = ${iBinaryCyr.toFixed(2)} бит — битовое представление.

3. Сравнение:
   - Для латиницы: I(ASCII) / I(алфавит) = ${(iBinaryLatin / iOrdinaryLatin).toFixed(2)}.
   - Для кириллицы: I(ASCII) / I(алфавит) = ${(iBinaryCyr / iOrdinaryCyr).toFixed(2)}.
   
   Разница объясняется тем, что в ASCII каждый символ кодируется 8 битами,
   но реальная энтропия бинарного потока H_бинар ≠ 1 из-за неравномерности
   распределения 0 и 1 в конкретном файле-образце.
  `);

  // Сохранение отчёта
  let report = `Лабораторная работа № 2 (JavaScript)\n\n`;
  report += `=== Задание 1 (а) — Обычные алфавиты ===\n`;
  report += `Энтропия латиницы: ${hLatin.toFixed(4)} бит/символ\n`;
  report += `Энтропия кириллицы: ${hCyr.toFixed(4)} бит/символ\n\n`;
  report += `=== Задание 2 (б) — Бинарная энтропия ===\n`;
  report += `Бинарная энтропия (из латиницы): ${hBinLatin.toFixed(4)} бит/бит\n`;
  report += `Бинарная энтропия (из кириллицы): ${hBinCyr.toFixed(4)} бит/бит\n\n`;
  report += `=== Задание 3 — Количество информации ===\n`;
  report += `--- ФИО на латинице: ${fioLatin} ---\n`;
  report += `  Букв: ${latinLettersCount}\n`;
  report += `  I(обычный алфавит) = ${iOrdinaryLatin.toFixed(2)} бит\n`;
  report += `  I(ASCII, бинарный) = ${iBinaryLatin.toFixed(2)} бит\n\n`;
  report += `--- ФИО на кириллице: ${fioCyrillic} ---\n`;
  report += `  Букв: ${cyrillicLettersCount}\n`;
  report += `  I(обычный алфавит) = ${iOrdinaryCyr.toFixed(2)} бит\n`;
  report += `  I(ASCII, бинарный) = ${iBinaryCyr.toFixed(2)} бит\n`;
  
  fs.writeFileSync('report_lab2.txt', report, 'utf8');
  console.log('\nОтчёт сохранён в report_lab2.txt');
  console.log('CSV-файлы для гистограмм: hist_latin.csv и hist_cyr.csv');

  rl.close();
})();