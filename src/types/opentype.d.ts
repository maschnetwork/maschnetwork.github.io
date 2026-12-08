// Minimal types for the parts of opentype.js 2.x used by src/utils/og.ts
// (the package ships no type declarations).
declare module "opentype.js" {
  interface RenderOptions {
    letterSpacing?: number; // em units
    kerning?: boolean;
  }
  interface Path {
    toPathData(decimalPlaces?: number): string;
  }
  interface Font {
    getPath(text: string, x: number, y: number, fontSize: number, options?: RenderOptions): Path;
    getAdvanceWidth(text: string, fontSize: number, options?: RenderOptions): number;
  }
  function parse(buffer: ArrayBuffer): Font;
  const opentype: { parse: typeof parse };
  export default opentype;
  export type { Font, Path, RenderOptions };
}
