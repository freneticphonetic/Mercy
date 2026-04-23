# Mercy Syntax Guide (v0)

## Basic state

```mercy
make counter as 0
change counter to counter + 1
increase counter by 2
```

## Branching

```mercy
if counter > 2
  do console.log("big")
otherwise
  do console.log("small")
```

## Loops

```mercy
for each item in items
  do console.log(item)

while keepGoing()
  stop here
```

## Functions

```mercy
to greet someone
  return `Hello, ${someone}`
```

## Error handling

```mercy
try
  do riskyWork()
if that fails
  do console.error(error)
```

## Canonical house style

After parsing, Mercy can be re-rendered in canonical style. This means inputs like:

```mercy
Set counter as 0.
Increment counter by 1
Else
```

are normalized into lower-case, canonical instruction forms when valid in context.

