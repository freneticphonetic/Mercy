import { Program, Statement } from "./ast.js";

export function canonicalize(program: Program): string {
  return program.body.map((s) => emitStatement(s, 0)).join("\n");
}

function emitStatement(statement: Statement, depth: number): string {
  const pad = "  ".repeat(depth);

  switch (statement.kind) {
    case "Make":
      return `${pad}make ${statement.name} as ${statement.value}`;
    case "Change":
      return `${pad}change ${statement.name} to ${statement.value}`;
    case "If": {
      const thenLines = statement.thenBody.map((s) => emitStatement(s, depth + 1)).join("\n");
      if (statement.elseBody.length === 0) {
        return `${pad}if ${statement.condition}\n${thenLines}`;
      }
      const elseLines = statement.elseBody.map((s) => emitStatement(s, depth + 1)).join("\n");
      return `${pad}if ${statement.condition}\n${thenLines}\n${pad}otherwise\n${elseLines}`;
    }
    case "ForEach":
      return `${pad}for each ${statement.item} in ${statement.items}\n${statement.body
        .map((s) => emitStatement(s, depth + 1))
        .join("\n")}`;
    case "While":
      return `${pad}while ${statement.condition}\n${statement.body
        .map((s) => emitStatement(s, depth + 1))
        .join("\n")}`;
    case "Function": {
      const params = statement.params.join(" ");
      const head = params ? `${pad}to ${statement.name} ${params}` : `${pad}to ${statement.name}`;
      return `${head}\n${statement.body.map((s) => emitStatement(s, depth + 1)).join("\n")}`;
    }
    case "Return":
      return `${pad}return ${statement.value}`;
    case "Break":
      return `${pad}stop here`;
    case "Try": {
      const tryLines = statement.tryBody.map((s) => emitStatement(s, depth + 1)).join("\n");
      if (statement.failBody.length === 0) {
        return `${pad}try\n${tryLines}`;
      }
      const failLines = statement.failBody.map((s) => emitStatement(s, depth + 1)).join("\n");
      return `${pad}try\n${tryLines}\n${pad}if that fails\n${failLines}`;
    }
    case "Expression":
      return `${pad}do ${statement.code}`;
  }
}
