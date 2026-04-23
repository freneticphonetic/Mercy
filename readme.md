# Mercy (v0 Scaffold)

Mercy is a JavaScript-compiling language with a prose-shaped, humane syntax.
It is **not** natural-language programming: it accepts a small controlled instruction grammar.

## Repository layout

- `src/ast.ts` – AST types
- `src/parser.ts` – indentation-aware parser + phrase normalization
- `src/canonicalize.ts` – canonical house-style emitter
- `src/codegen.ts` – JavaScript emitter
- `src/index.ts` – compiler API
- `src/cli.ts` – CLI (`mercy`)
- `docs/v0-spec.md` – language/compiler v0 spec
- `docs/syntax-guide.md` – practical syntax guide
- `examples/*.mercy` – source programs
- `examples/*.compiled.js` – generated JavaScript output
- `tests/compiler.test.ts` – parse/canonicalize/compile tests

## Quick start

```bash
npm install
npm run build
npm test
node dist/cli.js examples/hello.mercy --out examples/hello.compiled.js --canonical examples/hello.canonical.mercy
```

## Mercy examples

```mercy
make x as 0
increase x by 1
if x > 0
  do console.log(x)
otherwise
  do console.log(0)
```

Canonicalized:

```mercy
make x as 0
change x to x + (1)
if x > 0
  do console.log(x)
otherwise
  do console.log(0)
```

Compiled JavaScript:

```js
let x = 0;
x = x + (1);
if (x > 0) {
  console.log(x);
} else {
  console.log(0);
}
```

## Tradeoffs in v0

- Expressions are passed through as raw JavaScript fragments (fast to scaffold, less safety).
- No explicit type system, modules, comments, or source maps yet.
- `stop here` always emits `break`.
- Parser supports only the defined sentence forms and a narrow set of variants.

## Next steps

- Add a real expression parser (instead of pass-through JS snippets)
- Better diagnostics (spans, hints, recovery)
- Scope analysis and semantic checks (`break` validity, unknown identifiers)
- Source maps and formatter
- Package as npm CLI

