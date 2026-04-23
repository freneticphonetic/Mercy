import { Program, Statement } from "./ast.js";

export function generateJavaScript(program: Program): string {
  const body = program.body.map((s) => emitStatement(s, 0)).join("\n");
  return `${body}\n`;
}

function emitStatement(statement: Statement, depth: number): string {
  const pad = "  ".repeat(depth);

  switch (statement.kind) {
    case "Make":
      return `${pad}let ${statement.name} = ${statement.value};`;
    case "Change":
      return `${pad}${statement.name} = ${statement.value};`;
    case "If": {
      const thenBody = emitBlock(statement.thenBody, depth + 1);
      if (statement.elseBody.length === 0) {
        return `${pad}if (${statement.condition}) {\n${thenBody}\n${pad}}`;
      }
      const elseBody = emitBlock(statement.elseBody, depth + 1);
      return `${pad}if (${statement.condition}) {\n${thenBody}\n${pad}} else {\n${elseBody}\n${pad}}`;
    }
    case "ForEach":
      return `${pad}for (const ${statement.item} of ${statement.items}) {\n${emitBlock(statement.body, depth + 1)}\n${pad}}`;
    case "While":
      return `${pad}while (${statement.condition}) {\n${emitBlock(statement.body, depth + 1)}\n${pad}}`;
    case "Function": {
      const params = statement.params.join(", ");
      return `${pad}function ${statement.name}(${params}) {\n${emitBlock(statement.body, depth + 1)}\n${pad}}`;
    }
    case "Return":
      return `${pad}return ${statement.value};`;
    case "Break":
      return `${pad}break;`;
    case "Try": {
      const tryBody = emitBlock(statement.tryBody, depth + 1);
      if (statement.failBody.length === 0) {
        return `${pad}try {\n${tryBody}\n${pad}}`;
      }
      const failBody = emitBlock(statement.failBody, depth + 1);
      return `${pad}try {\n${tryBody}\n${pad}} catch (error) {\n${failBody}\n${pad}}`;
    }
    case "Expression":
      return `${pad}${statement.code};`;
  }
}

function emitBlock(statements: Statement[], depth: number): string {
  if (statements.length === 0) {
    return `${"  ".repeat(depth)}// empty`;
  }
  return statements.map((s) => emitStatement(s, depth)).join("\n");
}
