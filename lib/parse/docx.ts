import mammoth from "mammoth";

/**
 * Extract plain text from a DOCX/X file.
 * mammoth converts to HTML so we can preserve paragraph breaks.
 */
export async function extractDocx(buffer: Buffer): Promise<string> {
  const result = await mammoth.extractRawText({ buffer });
  return result.value.trim();
}
