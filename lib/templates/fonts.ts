/**
 * Font registry for resume templates. Client-safe (no PDF/docx libraries), so
 * it can be imported by the picker UI and the HTML previews.
 *
 * Each option maps one logical font to the three render layers:
 *   - pdf:  @react-pdf family names (built-in, or registered in fonts-register.ts)
 *   - docx: the font name Word will use (substituted if not installed)
 *   - css:  the font-family stack for the HTML preview (see @font-face in globals.css)
 */

export interface PdfFontPair {
  regular: string;
  bold: string;
}

export interface FontOption {
  id: string;
  name: string;
  category: "serif" | "sans";
  /** true when bundled as a .ttf and registered with @react-pdf (vs. built-in). */
  bundled: boolean;
  pdf: PdfFontPair;
  docx: string;
  css: string;
}

export const FONT_OPTIONS: FontOption[] = [
  {
    id: "times",
    name: "Times New Roman",
    category: "serif",
    bundled: false,
    pdf: { regular: "Times-Roman", bold: "Times-Bold" },
    docx: "Times New Roman",
    css: '"Times New Roman", Times, serif',
  },
  {
    id: "garamond",
    name: "Garamond",
    category: "serif",
    bundled: true,
    pdf: { regular: "EBGaramond", bold: "EBGaramond-Bold" },
    docx: "EB Garamond",
    css: '"EB Garamond", Garamond, "Times New Roman", serif',
  },
  {
    id: "merriweather",
    name: "Merriweather",
    category: "serif",
    bundled: true,
    pdf: { regular: "Merriweather", bold: "Merriweather-Bold" },
    docx: "Merriweather",
    css: '"Merriweather", Georgia, serif',
  },
  {
    id: "helvetica",
    name: "Helvetica / Arial",
    category: "sans",
    bundled: false,
    pdf: { regular: "Helvetica", bold: "Helvetica-Bold" },
    docx: "Arial",
    css: 'Arial, Helvetica, "Helvetica Neue", sans-serif',
  },
  {
    id: "lato",
    name: "Lato",
    category: "sans",
    bundled: true,
    pdf: { regular: "Lato", bold: "Lato-Bold" },
    docx: "Lato",
    css: '"Lato", "Helvetica Neue", Arial, sans-serif',
  },
  {
    id: "sourcesans",
    name: "Source Sans",
    category: "sans",
    bundled: true,
    pdf: { regular: "SourceSans", bold: "SourceSans-Bold" },
    docx: "Source Sans Pro",
    css: '"Source Sans Pro", "Source Sans 3", Arial, sans-serif',
  },
];

export const DEFAULT_FONT_ID = "times";

export function getFont(id: string | undefined): FontOption {
  return FONT_OPTIONS.find((f) => f.id === id) ?? FONT_OPTIONS[0];
}
