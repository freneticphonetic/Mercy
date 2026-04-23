function greet(someone) {
  return `Hello, ${someone}`;
}
let names = ["Ari", "Bea"];
for (const person of names) {
  console.log(greet(person));
}
