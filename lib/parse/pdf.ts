import { PDFParse } from "pdf-parse";

/** Extract plain text from a PDF (best effort — layout is lost). */
export async function extractPdf(buffer: Buffer): Promise<string> {
  const parser = new PDFParse({ data: buffer });
  const result = await parser.getText();
  return result.text.trim();
}
