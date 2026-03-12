// analyzer.cjs
const fs = require('fs');
const readline = require('readline');

const INPUT_FILE = 'wiedza_gema.txt';

async function analyze() {
    const fileStream = fs.createReadStream(INPUT_FILE, { encoding: 'utf8' });
    const rl = readline.createInterface({
        input: fileStream,
        crlfDelay: Infinity
    });

    let longestLines = [];
    let lineCount = 0;
    let base64ImageCount = 0;
    let possibleBinaryCount = 0;
    
    for await (const line of rl) {
        lineCount++;
        
        if (line.includes('data:image')) {
            base64ImageCount++;
        }
        if (line.includes('PNG') || line.includes('PK\u0003\u0004')) {
            possibleBinaryCount++;
        }

        if (line.length > 50000) {
            longestLines.push({ num: lineCount, len: line.length, snippet: line.substring(0, 50) + '...' });
        }
    }

    console.log(`Przeanalizowano linii: ${lineCount}`);
    console.log(`Znaleziono obrazków Base64: ${base64ImageCount}`);
    console.log(`Znaleziono surowych ciągów binarnych (np. złe kodowanie): ${possibleBinaryCount}`);
    console.log(`Linii o długości > 50k znaków: ${longestLines.length}`);
    if (longestLines.length > 0) {
        console.log('Przykładowe najdłuższe linie:');
        longestLines.slice(0, 5).forEach(log => console.log(`Linia ${log.num} (${log.len} znaków): ${log.snippet}`));
    }
}

analyze().catch(console.error);
