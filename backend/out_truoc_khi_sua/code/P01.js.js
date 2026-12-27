const readline = require('readline');
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});
let inputLines = [];
rl.on('line', (line) => {
  inputLines.push(line.trim());
});
rl.on('close', () => {
  if (inputLines.length < 2) {
    process.exit(0);
  }
  let n = parseInt(inputLines[0]);
  let arr = inputLines[1].split(/\s+/).map(Number);
  let sum = 0;
  let max = arr[0];
  for (let i = 0; i < n; i++) {
    sum += arr[i];
    if (arr[i] > max) {
      max = arr[i];
    }
  }
  console.log(sum + " " + max);
});