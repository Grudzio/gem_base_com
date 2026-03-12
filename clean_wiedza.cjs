// clean_wiedza.cjs
const fs = require('fs');
const readline = require('readline');

const INPUT_FILE = 'wiedza_gema.txt';
const OUTPUT_FILE = 'wiedza_gema_czysta.txt';
const MAX_LINE_LENGTH = 10000; // usuwamy linie dłuższe niż 10k znaków (to prawie na pewno "śmieciowy" kod grafiki)

async function clean() {
    const fileStream = fs.createReadStream(INPUT_FILE, { encoding: 'utf8' });
    const outStream = fs.createWriteStream(OUTPUT_FILE, { encoding: 'utf8' });
    
    const rl = readline.createInterface({
        input: fileStream,
        crlfDelay: Infinity
    });

    let lineCount = 0;
    let removedCount = 0;
    
    for await (const line of rl) {
        lineCount++;
        
        // Pomijamy linie binarne (zbyt długie lub stricte zawierające ewidentny śmieciowy kod PNG, choć kryterium długości w zupełności wystarczy)
        if (line.length > MAX_LINE_LENGTH) {
            removedCount++;
            continue;
        }

        // Możemy opcjonalnie wyczyścić powtarzające się, niepotrzebne pytania z ankiet z końca każdego artykułu The Base.com
        const cleanedLine = line
            .replace(/Dziękujemy za informację\. Powiedz, dlaczego tak oceniasz ten artykuł\?.*Wyślij/g, '')
            .replace(/Testuj bezpłatnie przez 14 dni wszystkie integracje i funkcje systemu Wypróbuj za darmo/g, '');
        
        outStream.write(cleanedLine + '\n');
    }

    outStream.end();

    console.log(`Zakończono czyszczenie.`);
    console.log(`Przeanalizowano linii: ${lineCount}`);
    console.log(`Usunięto wadliwych/binarnych linii: ${removedCount}`);
    
    const stats = fs.statSync(OUTPUT_FILE);
    console.log(`Rozmiar zoptymalizowanego pliku: ${(stats.size / (1024 * 1024)).toFixed(2)} MB`);
}

clean().catch(console.error);
