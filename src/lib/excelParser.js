import * as XLSX from 'xlsx';

export const parseLibraryExcel = async (file, mappedHeaders) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const rawJson = XLSX.utils.sheet_to_json(firstSheet, { defval: "" });
        
        const uploadID = Date.now().toString();
        const assets = [];

        rawJson.forEach(row => {
          // Identify columns from mapping. Provide fallback empty string.
          const isbnVal = String(row[mappedHeaders.isbn] || '').trim();
          const titleVal = String(row[mappedHeaders.title] || '').trim();
          const authorVal = String(row[mappedHeaders.author] || '').trim();
          const categoryVal = String(row[mappedHeaders.category] || '').trim();

          // Phase 5: Skip rows that are completely empty or missing the mapped Primary ID.
          if (!isbnVal) return;

          // Phase 1: ID Sanitization replacing / or .
          const sanitizedIsbn = isbnVal.replace(/[\/\.]/g, '-');
          
          // Phase 1: Regex Year Extraction (e.g. BK-2024-99)
          const yearMatch = sanitizedIsbn.match(/\b(19|20)\d{2}\b/);
          const purchaseYear = yearMatch ? yearMatch[0] : null;

          assets.push({
            isbn: sanitizedIsbn,
            originalID: isbnVal,
            bookTitle: titleVal || 'Unknown Title',
            author: authorVal || 'Unknown Author',
            assignedCategories: categoryVal ? categoryVal.split(',').map(c => c.trim()) : [],
            purchaseYear: purchaseYear,
            status: 'Available',
            uploadID: uploadID,
            // Defaults for phase 3:
            issuedDate: null,
            dueDate: null,
            borrowerName: null,
            studentID: null
          });
        });

        resolve(assets);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsArrayBuffer(file);
  });
};
