import { CanvasFactory } from "pdf-parse/worker";
import { PDFParse } from "pdf-parse";

/** Extract plain text from a PDF (best effort — layout is lost). */
export async function extractPdf(buffer: Buffer): Promise<string> {
  // Vercel's Node runtime has no DOMMatrix. pdf-parse's Node worker supplies
  // it through CanvasFactory before PDF.js starts reading the document.
  const parser = new PDFParse({ data: buffer, CanvasFactory });
  try {
    const result = await parser.getText();
    return result.text.trim();
  } finally {
    await parser.destroy();
  }
}
