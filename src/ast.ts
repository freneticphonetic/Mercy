export type Program = {
  kind: "Program";
  body: Statement[];
};

export type Statement =
  | MakeStatement
  | ChangeStatement
  | IfStatement
  | ForEachStatement
  | WhileStatement
  | FunctionStatement
  | ReturnStatement
  | BreakStatement
  | TryStatement
  | ExpressionStatement;

export type MakeStatement = {
  kind: "Make";
  name: string;
  value: string;
};

export type ChangeStatement = {
  kind: "Change";
  name: string;
  value: string;
};

export type IfStatement = {
  kind: "If";
  condition: string;
  thenBody: Statement[];
  elseBody: Statement[];
};

export type ForEachStatement = {
  kind: "ForEach";
  item: string;
  items: string;
  body: Statement[];
};

export type WhileStatement = {
  kind: "While";
  condition: string;
  body: Statement[];
};

export type FunctionStatement = {
  kind: "Function";
  name: string;
  params: string[];
  body: Statement[];
};

export type ReturnStatement = {
  kind: "Return";
  value: string;
};

export type BreakStatement = {
  kind: "Break";
};

export type TryStatement = {
  kind: "Try";
  tryBody: Statement[];
  failBody: Statement[];
};

export type ExpressionStatement = {
  kind: "Expression";
  code: string;
};
