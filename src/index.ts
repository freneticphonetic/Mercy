import { parse } from "./parser.js";
import { canonicalize } from "./canonicalize.js";
import { generateJavaScript } from "./codegen.js";

export { parse, canonicalize, generateJavaScript };

export function compileMercy(source: string): { canonical: string; javascript: string } {
  const ast = parse(source);
  return {
    canonical: canonicalize(ast),
    javascript: generateJavaScript(ast),
  };
}
