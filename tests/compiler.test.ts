import { describe, expect, test } from "vitest";
import { parse, canonicalize, generateJavaScript, compileMercy } from "../src/index.js";

describe("parser", () => {
  test("parses indentation-based if/otherwise", () => {
    const ast = parse(`make x as 1\nif x > 0\n  do console.log(x)\notherwise\n  do console.log(0)`);
    expect(ast.body[1]).toMatchObject({ kind: "If", condition: "x > 0" });
  });

  test("accepts variants and normalizes increase", () => {
    const { canonical } = compileMercy("set x as 0\nincrement x by 2");
    expect(canonical).toContain("make x as 0");
    expect(canonical).toContain("change x to x + (2)");
  });
});

describe("canonicalizer", () => {
  test("renders house style", () => {
    const ast = parse("LET count as 0.\nUpdate count to count + 1");
    expect(canonicalize(ast)).toBe("make count as 0\nchange count to count + 1");
  });
});

describe("codegen", () => {
  test("compiles function and foreach", () => {
    const ast = parse("to greet someone\n  return `Hi ${someone}`\nfor each person in people\n  do greet(person)");
    const js = generateJavaScript(ast);
    expect(js).toContain("function greet(someone)");
    expect(js).toContain("for (const person of people)");
  });

  test("compiles try/fail block", () => {
    const js = compileMercy("try\n  do risky()\nif that fails\n  do console.error(error)").javascript;
    expect(js).toContain("catch (error)");
  });
});
