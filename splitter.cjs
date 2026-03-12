// splitter.cjs
const fs = require('fs');

const INPUT_FILE = 'wiedza_gema.txt';
const MAX_SIZE_MB = 20; // Bezpieczny rozmiar dla Gemini i NotebookLM
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;

if (!fs.existsSync(INPUT_FILE)) {
    console.error('Błąd: Nie znaleziono pliku wiedza_gema.txt');
    process.exit(1);
}

const content = fs.readFileSync(INPUT_FILE, 'utf8');
const totalSize = Buffer.byteLength(content, 'utf8');
const partCount = Math.ceil(totalSize / MAX_SIZE_BYTES);

console.log(`Rozmiar pliku: ${(totalSize / (1024 * 1024)).toFixed(2)} MB`);
console.log(`Dzielenie na ${partCount} części po ok. ${MAX_SIZE_MB} MB...`);

// Dzielimy na podstawie nagłówków dokumentacji (Separatorów), żeby nie przeciąć artykułu w połowie
const articles = content.split('========================================');
let currentPart = 1;
let currentContent = '';
let currentSize = 0;

for (let i = 0; i < articles.length; i++) {
    const article = (i === 0 ? '' : '========================================') + articles[i];
    const articleSize = Buffer.byteLength(article, 'utf8');

    if (currentSize + articleSize > MAX_SIZE_BYTES && currentContent !== '') {
        fs.writeFileSync(`wiedza_gema_part${currentPart}.txt`, currentContent);
        console.log(`Zapisano: wiedza_gema_part${currentPart}.txt`);
        currentPart++;
        currentContent = article;
        currentSize = articleSize;
    } else {
        currentContent += article;
        currentSize += articleSize;
    }
}

// Zapisujemy ostatnią część
if (currentContent !== '') {
    fs.writeFileSync(`wiedza_gema_part${currentPart}.txt`, currentContent);
    console.log(`Zapisano: wiedza_gema_part${currentPart}.txt`);
}

console.log('\nGotowe! Teraz możesz wgrać te pliki do Gemini/NotebookLM.');
