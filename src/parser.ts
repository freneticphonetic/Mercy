import { Program, Statement, IfStatement, TryStatement } from "./ast.js";

export type ParsedLine = {
  raw: string;
  indent: number;
  text: string;
  line: number;
};

export function parse(source: string): Program {
  const lines = lex(source);
  const cursor = { index: 0 };
  const body = parseBlock(lines, cursor, 0);

  if (cursor.index < lines.length) {
    const next = lines[cursor.index];
    throw new Error(`Unexpected token '${next.text}' at line ${next.line}`);
  }

  return { kind: "Program", body };
}

function lex(source: string): ParsedLine[] {
  const out: ParsedLine[] = [];
  const rows = source.replace(/\r\n?/g, "\n").split("\n");

  rows.forEach((raw, i) => {
    if (!raw.trim()) return;
    const indentMatch = raw.match(/^\s*/);
    const indentRaw = indentMatch ? indentMatch[0] : "";
    if (/\t/.test(indentRaw)) {
      throw new Error(`Tabs are not allowed for indentation (line ${i + 1})`);
    }
    if (indentRaw.length % 2 !== 0) {
      throw new Error(`Indentation must be multiples of two spaces (line ${i + 1})`);
    }

    const text = raw.trim();
    out.push({ raw, indent: indentRaw.length / 2, text, line: i + 1 });
  });

  return out;
}

function parseBlock(lines: ParsedLine[], cursor: { index: number }, expectedIndent: number): Statement[] {
  const body: Statement[] = [];

  while (cursor.index < lines.length) {
    const line = lines[cursor.index];

    if (line.indent < expectedIndent) break;
    if (line.indent > expectedIndent) {
      throw new Error(`Unexpected indentation at line ${line.line}`);
    }

    const canonical = normalizeLine(line.text);

    if (canonical === "otherwise") break;
    if (canonical === "if that fails") break;

    body.push(parseStatement(lines, cursor, expectedIndent, canonical));
  }

  return body;
}

function parseStatement(
  lines: ParsedLine[],
  cursor: { index: number },
  indent: number,
  canonical: string
): Statement {
  const line = lines[cursor.index];

  const makeMatch = canonical.match(/^make\s+([A-Za-z_][\w]*)\s+as\s+(.+)$/);
  if (makeMatch) {
    cursor.index += 1;
    return { kind: "Make", name: makeMatch[1], value: makeMatch[2] };
  }

  const changeMatch = canonical.match(/^change\s+([A-Za-z_][\w]*)\s+to\s+(.+)$/);
  if (changeMatch) {
    cursor.index += 1;
    return { kind: "Change", name: changeMatch[1], value: changeMatch[2] };
  }

  const ifMatch = canonical.match(/^if\s+(.+)$/);
  if (ifMatch) {
    cursor.index += 1;
    const thenBody = parseBlock(lines, cursor, indent + 1);
    let elseBody: Statement[] = [];

    const next = lines[cursor.index];
    if (next && next.indent === indent && normalizeLine(next.text) === "otherwise") {
      cursor.index += 1;
      elseBody = parseBlock(lines, cursor, indent + 1);
    }

    const stmt: IfStatement = {
      kind: "If",
      condition: ifMatch[1],
      thenBody,
      elseBody,
    };
    return stmt;
  }

  const eachMatch = canonical.match(/^for each\s+([A-Za-z_][\w]*)\s+in\s+(.+)$/);
  if (eachMatch) {
    cursor.index += 1;
    const body = parseBlock(lines, cursor, indent + 1);
    return { kind: "ForEach", item: eachMatch[1], items: eachMatch[2], body };
  }

  const whileMatch = canonical.match(/^while\s+(.+)$/);
  if (whileMatch) {
    cursor.index += 1;
    const body = parseBlock(lines, cursor, indent + 1);
    return { kind: "While", condition: whileMatch[1], body };
  }

  const fnMatch = canonical.match(/^to\s+([A-Za-z_][\w]*)(?:\s+(.+))?$/);
  if (fnMatch) {
    cursor.index += 1;
    const paramsRaw = fnMatch[2]?.trim() ?? "";
    const params = paramsRaw ? paramsRaw.split(/\s+/) : [];
    const body = parseBlock(lines, cursor, indent + 1);
    return { kind: "Function", name: fnMatch[1], params, body };
  }

  const returnMatch = canonical.match(/^return\s+(.+)$/);
  if (returnMatch) {
    cursor.index += 1;
    return { kind: "Return", value: returnMatch[1] };
  }

  if (canonical === "stop here") {
    cursor.index += 1;
    return { kind: "Break" };
  }

  if (canonical === "try") {
    cursor.index += 1;
    const tryBody = parseBlock(lines, cursor, indent + 1);
    let failBody: Statement[] = [];
    const next = lines[cursor.index];
    if (next && next.indent === indent && normalizeLine(next.text) === "if that fails") {
      cursor.index += 1;
      failBody = parseBlock(lines, cursor, indent + 1);
    }

    const stmt: TryStatement = {
      kind: "Try",
      tryBody,
      failBody,
    };
    return stmt;
  }

  const doMatch = canonical.match(/^do\s+(.+)$/);
  if (doMatch) {
    cursor.index += 1;
    return { kind: "Expression", code: doMatch[1] };
  }

  throw new Error(`Could not parse line ${line.line}: '${line.text}'`);
}

export function normalizeLine(line: string): string {
  let text = line.trim();
  text = text.replace(/[.?!]+$/, "");
  text = text.replace(/\s+/g, " ");

  const mapHead = (pattern: RegExp, replacement: string): string | null => {
    const m = text.match(pattern);
    if (!m) return null;
    return replacement + m[1];
  };

  const makeFromSet = mapHead(/^set\s+(.+)$/i, "make ");
  if (makeFromSet) text = makeFromSet;
  const makeFromLet = mapHead(/^let\s+(.+)$/i, "make ");
  if (makeFromLet) text = makeFromLet;

  const changeFromUpdate = mapHead(/^update\s+(.+)$/i, "change ");
  if (changeFromUpdate) text = changeFromUpdate;

  const incrementMatch = text.match(/^increment\s+([A-Za-z_][\w]*)\s+by\s+(.+)$/i);
  if (incrementMatch) {
    text = `increase ${incrementMatch[1]} by ${incrementMatch[2]}`;
  }

  if (/^else$/i.test(text) || /^or else$/i.test(text)) {
    return "otherwise";
  }
  if (/^catch$/i.test(text) || /^when that fails$/i.test(text)) {
    return "if that fails";
  }

  const forEachOf = text.match(/^for each of\s+(.+)$/i);
  if (forEachOf) {
    text = `for each ${forEachOf[1]}`;
  }

  const increaseMatch = text.match(/^increase\s+([A-Za-z_][\w]*)\s+by\s+(.+)$/i);
  if (increaseMatch) {
    return `change ${increaseMatch[1]} to ${increaseMatch[1]} + (${increaseMatch[2]})`;
  }

  if (/^otherwise$/i.test(text)) return "otherwise";
  if (/^if that fails$/i.test(text)) return "if that fails";
  const lower = text.toLowerCase();

  const keyworded = [
    "make",
    "change",
    "if",
    "for each",
    "while",
    "to",
    "return",
    "stop here",
    "try",
    "do",
  ];

  for (const key of keyworded) {
    if (lower === key) return key;
    if (lower.startsWith(key + " ")) {
      return key + text.slice(key.length);
    }
  }

  return lower;
}
