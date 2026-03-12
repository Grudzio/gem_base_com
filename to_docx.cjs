// to_docx.cjs
const fs = require('fs');
const docx = require('docx');

const INPUT_FILE = 'wiedza_gema_czysta.txt';
const ARTICLES_PER_DOC = 50; // Ile artykułów zapiszemy do jednego pliku DOCX

async function convert() {
    console.log('Rozpoczynam czytanie pliku usuniętego ze śmieci...');
    const content = fs.readFileSync(INPUT_FILE, 'utf8');
    
    // Artykuły są oddzielone ciągiem 40 znaków '='
    const separator = '========================================';
    const articles = content.split(separator).filter(a => a.trim().length > 0);
    
    console.log(`Znaleziono całkowitych artykułów: ${articles.length}`);
    
    let docIndex = 1;
    for (let i = 0; i < articles.length; i += ARTICLES_PER_DOC) {
        const chunk = articles.slice(i, i + ARTICLES_PER_DOC);
        
        const children = [];
        
        for (const articleText of chunk) {
            const lines = articleText.split('\n');
            
            for (const line of lines) {
                const trimmed = line.trim();
                if (!trimmed) continue;
                
                // Jeśli to tytuł lub źródło, zrobimy specjalny format
                if (trimmed.startsWith('TYTUŁ:')) {
                    children.push(new docx.Paragraph({
                        text: trimmed,
                        heading: docx.HeadingLevel.HEADING_1,
                        spacing: { before: 400, after: 200 }
                    }));
                } else if (trimmed.startsWith('ŹRÓDŁO:')) {
                    children.push(new docx.Paragraph({
                        text: trimmed,
                        heading: docx.HeadingLevel.HEADING_2,
                        spacing: { after: 200 }
                    }));
                } else {
                    children.push(new docx.Paragraph({
                        children: [new docx.TextRun(trimmed)],
                        spacing: { after: 100 }
                    }));
                }
            }
            
            // Dodajemy odstęp i linię oddzielającą po każdym artykule
            children.push(new docx.Paragraph({
                text: "---",
                spacing: { before: 200, after: 200 }
            }));
        }
        
        const doc = new docx.Document({
            sections: [{
                properties: {},
                children: children
            }]
        });
        
        const buffer = await docx.Packer.toBuffer(doc);
        const fileName = `wiedza_gema_czysta_part${docIndex}.docx`;
        fs.writeFileSync(fileName, buffer);
        
        console.log(`Wygenerowano: ${fileName} (zawiera ${chunk.length} artykułów)`);
        docIndex++;
    }
    
    console.log('Konwersja zakończona sukcesem!');
}

convert().catch(console.error);
