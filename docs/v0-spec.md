# Mercy v0 Specification

Mercy is a JavaScript-compiling language with sentence-like instructions. v0 is intentionally constrained:

- indentation is structural (2 spaces per level)
- top-level syntax is line-based (no braces/semicolons)
- parser accepts a small instruction grammar
- parser can accept limited variants and normalizes them
- canonicalizer prints one house style
- compiler emits modern JavaScript (ES2022 target)

## Pipeline

1. **Parser** (`src/parser.ts`) reads line-oriented Mercy and emits AST.
2. **Canonicalizer** (`src/canonicalize.ts`) renders AST using canonical sentence forms.
3. **JS generator** (`src/codegen.ts`) renders AST as JavaScript.

## Canonical forms (v0)

- `make x as 0`
- `change x to x + 1`
- `if condition`
- `otherwise`
- `for each item in items`
- `while condition`
- `to greet someone`
- `return value`
- `stop here`
- `try`
- `if that fails`
- `do expression`

## Accepted variants normalized to canonical

- `set` / `let` → `make`
- `update` → `change`
- `increase x by y` / `increment x by y` → `change x to x + (y)`
- `else` / `or else` → `otherwise`
- `catch` / `when that fails` → `if that fails`
- trailing `.`, `?`, `!` are removed
- repeated whitespace is collapsed

## Current constraints

- Variable/function identifiers: `/[A-Za-z_][\w]*/`
- Function parameters are space-delimited words after `to <name>`
- Expressions are currently passed through as JavaScript fragments
- `stop here` maps directly to `break` (legal only inside loops at runtime)
- No imports/modules/types yet
- No comments syntax yet

