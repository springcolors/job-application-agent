import pdfParse from 'pdf-parse/lib/pdf-parse.js';

/**
 * Parses a PDF resume buffer and returns extracted text.
 */
export async function parseResumePdf(buffer) {
  console.log(`[ResumeParser] Parsing PDF (${(buffer.length / 1024).toFixed(1)} KB)`);

  const data = await pdfParse(buffer);

  const text = data.text
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]+/g, ' ')
    .trim();

  if (text.length < 50) {
    throw new Error('Could not extract text from PDF. The file may be image-based or corrupted.');
  }

  console.log(`[ResumeParser] Extracted ${text.length} chars, ${data.numpages} page(s)`);
  return {
    text,
    pages: data.numpages,
    info: data.info,
  };
}
