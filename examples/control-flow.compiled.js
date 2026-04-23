let total = 0;
for (const value of [1, 2, 3]) {
  total = total + (value);
}
if (total > 3) {
  console.log("total is", total);
} else {
  console.log("small");
}
try {
  mightFail();
} catch (error) {
  console.error("failed", error);
}
