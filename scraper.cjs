// scraper.cjs
const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');

const BASE_URL = 'https://base.com/pl-PL/pomoc/';
const DOMAIN = 'https://base.com';

// Sets for tracking progress
const visitedUrls = new Set();
const urlsToVisit = [BASE_URL];
const OUTPUT_FILE = 'wiedza_gema.txt';

// Stats
let totalBytesCollected = 0;

// Initialize output file
fs.writeFileSync(OUTPUT_FILE, '');

/**
 * Main scraper function with progress tracking.
 */
async function scrape() {
    console.log('\x1b[36m%s\x1b[0m', '🚀 Rozpoczynam budowanie bazy wiedzy dla Gemini...');
    console.log('\x1b[90m%s\x1b[0m', '--------------------------------------------------');

    const startTime = Date.now();

    while (urlsToVisit.length > 0) {
        const currentUrl = urlsToVisit.shift();

        if (visitedUrls.has(currentUrl)) continue;
        visitedUrls.add(currentUrl);

        try {
            // Updated progress log
            const count = visitedUrls.size;
            const queue = urlsToVisit.length;
            const totalDiscovered = count + queue;
            const sizeMB = (totalBytesCollected / (1024 * 1024)).toFixed(2);

            process.stdout.write(`\r\x1b[32m[${count}/${totalDiscovered}]\x1b[0m Przetworzono: ${sizeMB} MB | Kolejka: ${queue} | Obecnie: ${currentUrl.replace(BASE_URL, '')}   `);

            const response = await axios.get(currentUrl, { timeout: 10000 });
            const $ = cheerio.load(response.data);

            // Clean up unnecessary elements
            $('script, style, nav, footer, header, noscript, .cookie-banner').remove();

            const title = $('title').text().trim() || 'Bez tytułu';
            const readableText = $('body').text().replace(/\s+/g, ' ').trim();

            if (readableText) {
                const contentToSave = `\n\n========================================\nTYTUŁ: ${title}\nŹRÓDŁO: ${currentUrl}\n========================================\n\n${readableText}\n`;
                const buffer = Buffer.from(contentToSave, 'utf8');
                fs.appendFileSync(OUTPUT_FILE, buffer);
                totalBytesCollected += buffer.length;
            }

            // Find links only within the support domain
            $('a').each((i, link) => {
                let href = $(link).attr('href');
                if (!href) return;

                if (href.startsWith('/')) {
                    href = DOMAIN + href;
                }

                const isHelpPage = href.startsWith(BASE_URL);
                const isNotHash = !href.includes('#');
                const isNew = !visitedUrls.has(href) && !urlsToVisit.includes(href);

                if (isHelpPage && isNotHash && isNew) {
                    urlsToVisit.push(href);
                }
            });

            // Polite delay to avoid IP throttling
            await new Promise(resolve => setTimeout(resolve, 600));

        } catch (error) {
            process.stdout.write(`\n\x1b[31m[BŁĄD]\x1b[0m Nie udało się pobrać ${currentUrl}: ${error.message}\n`);
        }
    }

    const duration = ((Date.now() - startTime) / 1000 / 60).toFixed(1);
    console.log('\n\x1b[90m%s\x1b[0m', '--------------------------------------------------');
    console.log('\x1b[32m%s\x1b[0m', `✅ Zakończono sukcesem!`);
    console.log(`- Pobrano artykułów: ${visitedUrls.size}`);
    console.log(`- Rozmiar bazy: ${(totalBytesCollected / (1024 * 1024)).toFixed(2)} MB`);
    console.log(`- Czas operacji: ${duration} min`);
    console.log(`- Plik: ${OUTPUT_FILE}`);
}

scrape();
