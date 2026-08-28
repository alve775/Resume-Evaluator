import path from "node:path";
import { Font } from "@react-pdf/renderer";

/**
 * Registers the bundled TTF fonts with @react-pdf so the PDF export can use
 * them. Built-in families (Times, Helvetica, Courier) need no registration.
 *
 * Each weight is registered as its own family name (matching FontOption.pdf),
 * mirroring how the built-ins expose "Times-Roman" / "Times-Bold".
 */

const FONT_DIR = path.join(process.cwd(), "public", "fonts");

// [pdf family name, filename] — one entry per weight.
const BUNDLED: [string, string][] = [
  ["EBGaramond", "EBGaramond-Regular.ttf"],
  ["EBGaramond-Bold", "EBGaramond-Bold.ttf"],
  ["Merriweather", "Merriweather-Regular.ttf"],
  ["Merriweather-Bold", "Merriweather-Bold.ttf"],
  ["Lato", "Lato-Regular.ttf"],
  ["Lato-Bold", "Lato-Bold.ttf"],
  ["SourceSans", "SourceSans-Regular.ttf"],
  ["SourceSans-Bold", "SourceSans-Bold.ttf"],
];

let registered = false;

export function registerPdfFonts(): void {
  if (registered) return;
  for (const [family, file] of BUNDLED) {
    Font.register({ family, src: path.join(FONT_DIR, file) });
  }
  registered = true;
}
